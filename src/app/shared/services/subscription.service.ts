import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

export interface PlanUsage {
	chitGroups: number;
	members: number;
	smsPerMonth: number;
}

export interface EffectivePlan {
	isLegacy: boolean;
	code: string;
	name: string;
	status: string;
	billingCycle?: string;
	trialStartAt?: string | null;
	trialEndAt?: string | null;
	currentPeriodStart?: string | null;
	currentPeriodEnd?: string | null;
	cancelAt?: string | null;
	autoRenew?: boolean;
	limits: { [key: string]: number };
	features: { [key: string]: boolean };
}

// Thin wrapper around the /plans and /subscription/* endpoints. Reuses the
// existing ApiService.postmethod (same calling convention as every other
// service in the app) rather than introducing a second HTTP calling style —
// the only difference is these calls attach the Bearer token issued at
// login, since they're the first endpoints in the app that need one.
@Injectable({
	providedIn: 'root',
})
export class SubscriptionService {
	constructor(private apiService: ApiService, private storageService: StorageService) {}

	private async authHeaders(): Promise<{ [key: string]: string }> {
		const currentUser: any = await this.storageService.get('currentUser');
		const token = currentUser && currentUser['token'];
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	getPlans(callback: any) {
		this.apiService.postmethod('plans', {}, callback);
	}

	async getSubscription(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('subscription', {}, callback, headers);
	}

	async getUsage(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('subscription/usage', {}, callback, headers);
	}

	async changePlan(planCode: string, billingCycle: 'monthly' | 'yearly', callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(
			'subscription/change-plan',
			{ planCode, billingCycle },
			callback,
			headers
		);
	}

	async cancel(reason: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('subscription/cancel', { reason }, callback, headers);
	}

	async reactivate(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('subscription/reactivate', {}, callback, headers);
	}

	async getBillingHistory(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('subscription/billing-history', {}, callback, headers);
	}
}
