import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

// A single named date range plus, for range='custom', the explicit
// fromDate/toDate the user picked. The backend is always the one that turns
// this into real UTC instants (Asia/Kolkata) -- this page never computes or
// sends its own date math for a financial report.
export interface ReportDateRange {
	// Kept as a plain string (rather than a literal union) so it can be
	// assigned directly from ReportRangeValue (the date-filter component's
	// own type) without a cast -- the backend is the single source of truth
	// for which range keys are valid and falls back to 'thisMonth' for
	// anything else, so a wider frontend type costs nothing.
	range: string;
	fromDate?: string;
	toDate?: string;
}

export interface ReportKpi {
	value: number;
	previous: number;
	changePercent: number | null;
}

export interface CollectionTrendPoint {
	period: string;
	granularity: 'daily' | 'weekly' | 'monthly';
	expected: number;
	collected: number;
	outstanding: number;
}

export interface ChitBreakdownRow {
	chitId: string;
	chitName: string;
	chitValue: number;
	members: number;
	expected: number;
	collected: number;
	outstanding: number;
	collectionRate: number;
}

export interface OverviewData {
	success: boolean;
	text?: string;
	code?: string;
	upgradeRequired?: boolean;
	filters?: { range: string; fromDate: string; toDate: string };
	summary?: {
		expected: ReportKpi;
		collected: ReportKpi;
		outstanding: ReportKpi;
		collectionRate: ReportKpi;
		customersCount: ReportKpi;
		activeChitsCount: ReportKpi;
	};
	trend?: CollectionTrendPoint[];
	needsAttention?: {
		overdueAmount: number;
		overdueCount: number;
		chitsBelowThreshold: { chitId: string; chitName: string; collectionRate: number }[];
	};
}

export interface OutstandingData {
	success: boolean;
	text?: string;
	code?: string;
	upgradeRequired?: boolean;
	ageing?: {
		total: number;
		buckets: { current: number; d1_7: number; d8_30: number; d31_60: number; d60plus: number };
	};
}

export interface ChitPerformanceRow {
	chitId: string;
	chitName: string;
	chitValue: number;
	members: number;
	totalMonths: number;
	active: boolean;
	auctionsCompleted: number;
	expected: number;
	collected: number;
	outstanding: number;
	collectionRate: number;
}

export interface CustomerReportData {
	totalCustomers: number;
	activeCustomers: number;
	newCustomers: number;
	customersWithOutstanding: number;
	overdueCustomers: number;
	customersWithMultipleChits: number;
	avgPaymentPerCustomer: number;
}

export interface TopCustomerRow {
	memberId: string;
	memberName: string;
	chitRelationshipValue: number;
	paymentVolume: number;
	activeChits: number;
	consistencyPercent: number | null;
	resolvedInstallments: number;
}

export interface TopCustomersData {
	byChitValue: TopCustomerRow[];
	byPaymentVolume: TopCustomerRow[];
	byActiveChits: TopCustomerRow[];
	byConsistency: TopCustomerRow[];
}

export interface PaymentModeRow {
	mode: string;
	count: number;
	amount: number;
	avgAmount: number;
}

export interface PaymentAnalyticsData {
	byMode: PaymentModeRow[];
	totalCount: number;
	totalAmount: number;
	avgAmount: number;
}

export interface PaymentStatusData {
	paid: number;
	partial: number;
	due: number;
	overdue: number;
	totalSlots: number;
	paidPercent: number;
	partialPercent: number;
	duePercent: number;
	overduePercent: number;
}

export interface AuctionWinnerRow {
	memberId: string;
	memberName: string;
	wins: number;
	totalPayout: number;
	chits: string[];
}

export interface AuctionReportData {
	totalAuctions: number;
	completedAuctions: number;
	upcomingAuctions: number;
	totalPayout: number;
	totalKasar: number;
	avgDiscountPercent: number;
	winners: AuctionWinnerRow[];
}

export interface HeatmapBucket {
	day: string;
	amount: number;
	count: number;
}

export interface OverdueRow {
	customerId: string;
	customerName: string;
	customerMobile: string;
	chitId: string;
	chitName: string;
	payId: string;
	amount: number;
	dueDate: string;
	daysOverdue: number;
	collector: string;
	lastPaymentDate: string | null;
}

// Thin wrapper around the new /reports/* endpoints -- same calling
// convention as Customer360Service (ApiService.getmethod + Bearer token
// from storage). Every financial number here comes back already computed by
// the backend; this service never sums or re-derives anything itself.
@Injectable({
	providedIn: 'root',
})
export class ReportsService {
	constructor(private apiService: ApiService, private storageService: StorageService) {}

	private async authHeaders(): Promise<{ [key: string]: string }> {
		const currentUser: any = await this.storageService.get('currentUser');
		const token = currentUser && currentUser['token'];
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	async getOverview(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/overview', { ...dateRange }, callback, headers);
	}

	async getCollections(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/collections', { ...dateRange }, callback, headers);
	}

	async getCollectionTrend(dateRange: ReportDateRange, granularity: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/collection-trend', { ...dateRange, granularity }, callback, headers);
	}

	async getOutstanding(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/outstanding', { ...dateRange }, callback, headers);
	}

	async getOverdue(
		params: { page?: number; pageSize?: number; search?: string; sortBy?: string; sortDir?: string } & Partial<ReportDateRange>,
		callback: any,
		showLoader: boolean = true
	) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/overdue', { ...params }, callback, headers, showLoader);
	}

	async getChitPerformance(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/chits', { ...dateRange }, callback, headers);
	}

	async getCustomers(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/customers', { ...dateRange }, callback, headers);
	}

	async getTopCustomers(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/top-customers', { ...dateRange }, callback, headers);
	}

	async getPayments(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/payments', { ...dateRange }, callback, headers);
	}

	async getAuctions(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/auctions', { ...dateRange }, callback, headers);
	}

	async getHeatmap(dateRange: ReportDateRange, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('reports/heatmap', { ...dateRange }, callback, headers);
	}
}
