import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { EffectivePlan } from '../../services';

type BannerVariant = 'trial-ending' | 'past-due' | 'payment-failed' | 'expired' | 'cancelled';

// Reusable, presentational banner for subscription states that need the
// person's attention (trial ending soon, payment problem, expired,
// cancellation scheduled). Takes the already-loaded plan as an @Input
// (same pattern as StatusBadgeComponent/ProgressRingComponent) rather than
// fetching it itself, so any page that already calls
// SubscriptionService.getUsage()/getSubscription() can drop this in without
// a second network call. Renders nothing when there's nothing to say.
@Component({
	selector: 'app-subscription-banner',
	standalone: true,
	imports: [CommonModule, IonicModule],
	templateUrl: './subscription-banner.component.html',
	styleUrls: ['./subscription-banner.component.scss'],
})
export class SubscriptionBannerComponent {
	@Input() plan: EffectivePlan | null = null;
	dismissed = false;

	constructor(private router: Router) {}

	private trialDaysRemaining(): number {
		if (!this.plan || !this.plan.trialEndAt) return 99;
		const ms = new Date(this.plan.trialEndAt).getTime() - Date.now();
		return Math.ceil(ms / 86400000);
	}

	get variant(): BannerVariant | null {
		if (!this.plan || this.dismissed) return null;
		switch (this.plan.status) {
			case 'TRIAL': {
				const d = this.trialDaysRemaining();
				return d <= 3 && d >= 0 ? 'trial-ending' : null;
			}
			case 'PAST_DUE':
				return 'past-due';
			case 'PAYMENT_FAILED':
				return 'payment-failed';
			case 'EXPIRED':
				return 'expired';
			case 'CANCELLED':
				return this.plan.cancelAt ? 'cancelled' : null;
			default:
				return null;
		}
	}

	get icon(): string {
		const v = this.variant;
		if (v === 'trial-ending') return 'time-outline';
		if (v === 'expired' || v === 'cancelled') return 'alert-circle-outline';
		return 'warning-outline';
	}

	get title(): string {
		switch (this.variant) {
			case 'trial-ending': {
				const d = Math.max(0, this.trialDaysRemaining());
				return d === 0 ? 'Your trial ends today' : `Your trial ends in ${d} day${d === 1 ? '' : 's'}`;
			}
			case 'past-due':
				return 'Payment overdue';
			case 'payment-failed':
				return 'Payment failed';
			case 'expired':
				return 'Your subscription has expired';
			case 'cancelled':
				return 'Your plan is ending';
			default:
				return '';
		}
	}

	get message(): string {
		switch (this.variant) {
			case 'trial-ending':
				return 'Upgrade now to keep using premium features without interruption.';
			case 'past-due':
				return "We couldn't process your last payment. Update your billing to avoid losing access.";
			case 'payment-failed':
				return 'Your last payment attempt failed. Please try again to keep your premium features.';
			case 'expired':
				return 'Upgrade to restore full access to your chits and premium features.';
			case 'cancelled':
				return this.plan && this.plan.cancelAt
					? `You'll keep access until ${new Date(this.plan.cancelAt).toDateString()}.`
					: '';
			default:
				return '';
		}
	}

	get ctaLabel(): string {
		return this.variant === 'cancelled' ? 'Manage Plan' : 'Upgrade Plan';
	}

	get variantClass(): string {
		return this.variant ? 'app-sub-banner--' + this.variant : '';
	}

	act() {
		if (this.variant === 'trial-ending' || this.variant === 'expired') {
			this.router.navigateByUrl('/pricing');
		} else {
			this.router.navigateByUrl('/subscription');
		}
	}

	dismiss() {
		this.dismissed = true;
	}
}
