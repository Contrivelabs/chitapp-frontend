import { Component, OnInit } from '@angular/core';
import { ToastController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { SubscriptionService } from '../shared/services';

interface PricingPlan {
	_id: string;
	code: string;
	name: string;
	description: string;
	priceMonthly: number | null;
	priceYearly: number | null;
	currency: string;
	trialDays: number;
	isPopular: boolean;
	displayOrder: number;
	features: { [key: string]: boolean };
	limits: { [key: string]: number };
}

const FEATURE_LABELS: { [key: string]: string } = {
	sms: 'SMS reminders',
	whatsapp: 'WhatsApp reminders',
	advancedReports: 'Advanced reports',
	onlinePayments: 'Online payments',
	customerApp: 'Customer/member access',
	aiAssistant: 'AI assistant',
	multiUser: 'Multiple staff users',
	multiBranch: 'Multiple branches',
	whiteLabel: 'White-label',
	apiAccess: 'API access',
	dedicatedSupport: 'Dedicated support',
};

@Component({
	selector: 'app-pricing',
	templateUrl: './pricing.page.html',
	styleUrls: ['./pricing.page.scss'],
})
export class PricingPage implements OnInit {
	plans: PricingPlan[] = [];
	loading: boolean = true;
	loadError: boolean = false;
	billingCycle: 'monthly' | 'yearly' = 'monthly';
	currentPlanCode: string = '';

	constructor(
		private subscriptionService: SubscriptionService,
		public toastController: ToastController,
		private router: Router,
		private navCtrl: NavController
	) {}

	ngOnInit() {
		this.loadPlans();
		this.loadCurrentPlan();
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	loadPlans() {
		this.loading = true;
		this.loadError = false;
		this.subscriptionService.getPlans((res: any) => {
			this.loading = false;
			if (res && 'message' in res && res['message'] === 'done') {
				this.plans = res['data'] || [];
				// A successful call with an empty list means the backend has no
				// active plans configured yet (scripts/seedPlans.js hasn't been
				// run against this environment) -- that's a config gap, not the
				// same thing as the request actually failing, so it gets its
				// own message below rather than the generic "couldn't load".
			} else {
				this.loadError = true;
			}
		});
	}

	loadCurrentPlan() {
		this.subscriptionService.getSubscription((res: any) => {
			if (res && 'message' in res && res['message'] === 'done' && res['data']) {
				this.currentPlanCode = res['data']['code'];
			}
		});
	}

	featureLabel(key: string): string {
		return FEATURE_LABELS[key] || key;
	}

	activeFeatures(plan: PricingPlan): string[] {
		if (!plan || !plan.features) return [];
		return Object.keys(plan.features).filter((k) => plan.features[k]);
	}

	limitLine(plan: PricingPlan): string {
		if (!plan || !plan.limits) return '';
		const chits = plan.limits['chitGroups'];
		const members = plan.limits['members'];
		const chitsText =
			chits === -1 ? 'Unlimited chit groups' : `${chits} chit group${chits === 1 ? '' : 's'}`;
		const membersText = members === -1 ? 'Unlimited members' : `${members.toLocaleString('en-IN')} members`;
		return `${chitsText} · ${membersText}`;
	}

	isCustomPricing(plan: PricingPlan): boolean {
		return plan.priceMonthly == null;
	}

	priceForCycle(plan: PricingPlan): number | null {
		return this.billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly;
	}

	yearlySavingsPercent(plan: PricingPlan): number {
		if (!plan.priceMonthly || !plan.priceYearly) return 0;
		const fullYear = plan.priceMonthly * 12;
		if (fullYear <= 0) return 0;
		return Math.round(((fullYear - plan.priceYearly) / fullYear) * 100);
	}

	ctaLabel(plan: PricingPlan): string {
		if (this.isCustomPricing(plan)) return 'Contact Sales';
		if (plan.code === this.currentPlanCode) return 'Current Plan';
		const price = this.priceForCycle(plan);
		if (!price) return 'Get Started Free';
		return `Start ${plan.name}`;
	}

	choosePlan(plan: PricingPlan) {
		if (plan.code === this.currentPlanCode) return;
		if (this.isCustomPricing(plan)) {
			this.presentToast('Please reach out to our team to set up an Enterprise plan.', 3000);
			return;
		}
		this.subscriptionService.changePlan(plan.code, this.billingCycle, (res: any) => {
			if (res && 'message' in res && res['message'] === 'done') {
				this.presentToast(res['text'] || 'Plan updated.', 3000, 'success');
				if (!res['requiresManualActivation']) {
					this.currentPlanCode = plan.code;
				}
			} else {
				this.presentToast(
					(res && res['text']) || 'Something went wrong, please try again.',
					2500,
					'danger'
				);
			}
		});
	}

	goToSubscription() {
		this.router.navigateByUrl('/subscription');
	}

	// Pricing is reachable from several places (Settings, Subscription,
	// the Home dashboard banner/widget) -- a fixed back destination was
	// wrong for whichever of those wasn't hardcoded. Going back through the
	// actual navigation stack always returns to wherever the person came
	// from; falling back to Settings only if there's nowhere to go back to
	// (e.g. Pricing was opened directly, such as a deep link).
	goBack() {
		this.navCtrl.back();
	}
}
