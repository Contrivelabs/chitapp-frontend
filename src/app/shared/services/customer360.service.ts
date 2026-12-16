import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

export interface Customer360Data {
	customer: { id: string; name: string; mobile: string; customerSince: string; active: boolean };
	locked?: boolean;
	upgradeRequired?: boolean;
	text?: string;
	summary?: {
		activeChits: number;
		completedChits: number;
		totalChitValue: number;
		totalPaid: number;
		totalOutstanding: number;
		totalOverdue: number;
		paymentRate: number;
	};
	paymentHealth?: any;
	activeChits?: any[];
	completedChits?: any[];
	paymentBehaviour?: any;
	auctionSummary?: any[];
	upcomingEvents?: any[];
	communicationSummary?: { recent: any[]; totalCount: number };
	timeline?: any[];
}

// Thin wrapper around the new /customers/* endpoints, same calling
// convention as SubscriptionService (ApiService.getmethod/postmethod +
// Bearer token from storage) -- these are the first GET-based endpoints in
// the app, matching the REST-style path-param routes on the backend.
@Injectable({
	providedIn: 'root',
})
export class Customer360Service {
	constructor(private apiService: ApiService, private storageService: StorageService) {}

	private async authHeaders(): Promise<{ [key: string]: string }> {
		const currentUser: any = await this.storageService.get('currentUser');
		const token = currentUser && currentUser['token'];
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	async get360(memberId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/360`, {}, callback, headers);
	}

	async getPayments(
		memberId: string,
		filters: { page?: number; limit?: number; chitId?: string; status?: string; mode?: string; from?: string; to?: string },
		callback: any
	) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/payments`, filters, callback, headers);
	}

	async getAuctions(memberId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/auctions`, {}, callback, headers);
	}

	async getCommunication(memberId: string, page: number, limit: number, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/communication`, { page, limit }, callback, headers);
	}

	async getTimeline(memberId: string, limit: number, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/timeline`, { limit }, callback, headers);
	}

	async getNotes(memberId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/notes`, {}, callback, headers);
	}

	async addNote(memberId: string, note: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`customers/${memberId}/notes`, { note }, callback, headers);
	}

	async getFollowups(memberId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/followups`, {}, callback, headers);
	}

	async addFollowup(
		memberId: string,
		payload: { note: string; amount?: number; followupDate: string },
		callback: any
	) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`customers/${memberId}/followups`, payload, callback, headers);
	}

	async updateFollowupStatus(memberId: string, followupId: string, status: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(
			`customers/${memberId}/followups/${followupId}/status`,
			{ status },
			callback,
			headers
		);
	}

	async search(query: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/search`, { q: query }, callback, headers);
	}

	async listSummary(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/list-summary`, {}, callback, headers);
	}

	// Digital Ledger (spec items 15-22) -- chronological INSTALLMENT_DUE +
	// PAYMENT rows with a backend-computed running balance. showLoader is
	// threaded through (mirrors ReportsService.getOverdue) so a future
	// search/filter box on this view can reload silently, the same fix
	// already applied to Overdue Report's search.
	async getLedger(
		memberId: string,
		filters: { chitId?: string; slotNo?: number; transactionType?: string; paymentMode?: string; fromDate?: string; toDate?: string; search?: string; page?: number; limit?: number },
		callback: any,
		showLoader: boolean = true
	) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/ledger`, filters, callback, headers, showLoader);
	}

	// Customer Statement (spec item 24) -- opening/closing balance + the
	// transaction table for one date range, ready for the client-side
	// pdfmake statement PDF (report-export.service.ts's existing pattern).
	async getStatement(memberId: string, fromDate: string, toDate: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/statement`, { fromDate, toDate }, callback, headers);
	}

	// Customer 360's Receipts section (spec items 13/14).
	async getReceipts(memberId: string, filters: { chitId?: string; fromDate?: string; toDate?: string; page?: number; limit?: number }, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`customers/${memberId}/receipts`, filters, callback, headers);
	}
}
