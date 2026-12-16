import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { SubscriptionService } from '../shared/services';

interface UsageBar {
	key: string;
	label: string;
	used: number;
	limit: number; // -1 means unlimited
}

const STATUS_COPY: { [key: string]: { title: string; message: string } } = {
	TRIAL: { title: 'Trial', message: 'Your free trial is active.' },
	ACTIVE: { title: 'Active', message: 'Your subscription is active.' },
	PAST_DUE: {
		title: 'Payment overdue',
		message: 'Your payment is overdue. Update your payment method to continue using premium features.',
	},
	PAYMENT_FAILED: {
		title: 'Payment failed',
		message: 'Your last payment attempt failed. Please try again to keep your premium features.',
	},
	CANCELLED: {
		title: 'Cancelled',
		message: 'Your subscription will remain active until the date below.',
	},
	EXPIRED: {
		title: 'Expired',
		message: 'Your subscription has expired. Upgrade to restore premium features.',
	},
	PAUSED: { title: 'Paused', message: 'Your subscription is currently paused.' },
	PENDING: { title: 'Pending', message: 'Your subscription is being set up.' },
};

const CANCEL_REASONS = ['Too expensive', 'Missing features', 'Not using enough', 'Technical issue', 'Other'];

@Component({
	selector: 'app-subscription',
	templateUrl: './subscription.page.html',
	styleUrls: ['./subscription.page.scss'],
})
export class SubscriptionPage implements OnInit {
	loading: boolean = true;
	plan: any = null;
	usage: any = null;
	billingHistory: any[] = [];
	cancelReasons = CANCEL_REASONS;

	constructor(
		private subscriptionService: SubscriptionService,
		private alertController: AlertController,
		public toastController: ToastController,
		private router: Router,
		private navCtrl: NavController
	) {}

	ngOnInit() {
		this.load();
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	load() {
		this.loading = true;
		this.subscriptionService.getUsage((res: any) => {
			this.loading = false;
			if (res && 'message' in res && res['message'] === 'done' && res['data']) {
				this.plan = res['data']['plan'];
				this.usage = res['data']['usage'];
			} else {
				this.presentToast(
					(res && res['text']) || "Couldn't load your subscription right now.",
					2500,
					'danger'
				);
			}
		});
		this.subscriptionService.getBillingHistory((res: any) => {
			if (res && 'message' in res && res['message'] === 'done') {
				this.billingHistory = res['data'] || [];
			}
		});
	}

	statusCopy() {
		if (!this.plan) return { title: '', message: '' };
		return STATUS_COPY[this.plan.status] || { title: this.plan.status, message: '' };
	}

	trialDaysRemaining(): number {
		if (!this.plan || !this.plan.trialEndAt) return 0;
		const ms = new Date(this.plan.trialEndAt).getTime() - Date.now();
		return Math.max(0, Math.ceil(ms / 86400000));
	}

	usageBars(): UsageBar[] {
		if (!this.plan || !this.usage) return [];
		const limits = this.plan.limits || {};
		return [
			{ key: 'chitGroups', label: 'Chit Groups', used: this.usage.chitGroups || 0, limit: limits.chitGroups },
			{ key: 'members', label: 'Members', used: this.usage.members || 0, limit: limits.members },
			{ key: 'smsPerMonth', label: 'SMS', used: this.usage.smsPerMonth || 0, limit: limits.smsPerMonth },
		].filter((b) => b.limit !== undefined && b.limit !== null);
	}

	usagePercent(bar: UsageBar): number {
		if (bar.limit === -1 || !bar.limit) return 0;
		return Math.min(100, Math.round((bar.used / bar.limit) * 100));
	}

	usageLabel(bar: UsageBar): string {
		if (bar.limit === -1) return `${bar.used.toLocaleString('en-IN')} / Unlimited`;
		return `${bar.used.toLocaleString('en-IN')} / ${bar.limit.toLocaleString('en-IN')}`;
	}

	isNearLimit(bar: UsageBar): boolean {
		const p = this.usagePercent(bar);
		return bar.limit !== -1 && p >= 80 && p < 100;
	}
	isAtLimit(bar: UsageBar): boolean {
		return bar.limit !== -1 && this.usagePercent(bar) >= 100;
	}

	canCancel(): boolean {
		return !!this.plan && !this.plan.isLegacy && ['TRIAL', 'ACTIVE', 'PAST_DUE'].includes(this.plan.status);
	}
	canReactivate(): boolean {
		return !!this.plan && this.plan.status === 'CANCELLED';
	}

	goToPricing() {
		this.router.navigateByUrl('/pricing');
	}

	// Subscription is reachable from Settings, Pricing, and the Home
	// dashboard -- see the same reasoning on Pricing's goBack().
	goBack() {
		this.navCtrl.back();
	}

	async confirmCancel() {
		const periodEndText =
			this.plan && this.plan.currentPeriodEnd
				? `You'll keep access until ${new Date(this.plan.currentPeriodEnd).toDateString()}.`
				: 'You can keep using premium features until your current period ends.';

		const alert = await this.alertController.create({
			cssClass: 'chz-alert',
			header: 'Cancel subscription?',
			message: periodEndText,
			inputs: this.cancelReasons.map((r, i) => ({
				type: 'radio',
				label: r,
				value: r,
				checked: i === 0,
			})),
			buttons: [
				{ text: 'Keep Subscription', role: 'cancel' },
				{
					text: 'Cancel Subscription',
					role: 'confirm',
					handler: (reason: string) => {
						this.subscriptionService.cancel(reason, (res: any) => {
							if (res && 'message' in res && res['message'] === 'done') {
								this.presentToast(res['text'], 3500, 'success');
								this.load();
							} else {
								this.presentToast((res && res['text']) || 'Something went wrong.', 2500, 'danger');
							}
						});
					},
				},
			],
		});
		await alert.present();
	}

	restoreSubscription() {
		this.subscriptionService.reactivate((res: any) => {
			if (res && 'message' in res && res['message'] === 'done') {
				this.presentToast(res['text'], 3000, 'success');
				this.load();
			} else {
				this.presentToast((res && res['text']) || 'Something went wrong.', 2500, 'danger');
			}
		});
	}
}
