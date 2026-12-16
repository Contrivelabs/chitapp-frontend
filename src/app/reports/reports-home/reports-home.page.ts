import { Component, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { ReportsService, ReportsRefreshService, OverviewData } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR } from '../../shared/utils/report-format';

Chart.register(...registerables);

interface ReportCategory {
	key: string;
	label: string;
	icon: string;
	route: string;
	description: string;
}

// The new landing screen for Reports -- "Chitz Business Intelligence" per
// the spec: a Business Overview (KPIs + trend + needs-attention) followed by
// a category grid into the detailed reports. The OLD single-day collection
// report (reports.page.ts) is preserved unchanged and unremoved -- it's
// simply relabelled "Daily Collection" and reachable from the grid below
// (and, unchanged, still usable as a modal from Payment Status).
@Component({
	selector: 'app-reports-home',
	templateUrl: './reports-home.page.html',
	styleUrls: ['./reports-home.page.scss'],
})
export class ReportsHomePage implements OnDestroy {
	@ViewChild('trendCanvas') trendCanvas?: ElementRef<HTMLCanvasElement>;

	loading: boolean = true;
	errorText: string = '';
	data: OverviewData | null = null;
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	private chart: Chart | null = null;
	private refreshSub?: Subscription;

	readonly categories: ReportCategory[] = [
		{
			key: 'collections',
			label: 'Collections',
			icon: 'cash-outline',
			route: '/reports/collections',
			description: 'Expected vs collected, trend, and per-chit breakdown',
		},
		{
			key: 'outstanding',
			label: 'Outstanding',
			icon: 'alert-circle-outline',
			route: '/reports/outstanding',
			description: 'How much is unpaid, by how overdue it is',
		},
		{
			key: 'overdue',
			label: 'Overdue',
			icon: 'time-outline',
			route: '/reports/overdue',
			description: 'Every overdue customer, with drill-down',
		},
		{
			key: 'daily',
			label: 'Daily Collection',
			icon: 'today-outline',
			route: '/reports/daily',
			description: "A single day's collection, with PDF export",
		},
		{
			key: 'chits',
			label: 'Chit Performance',
			icon: 'albums-outline',
			route: '/reports/chits',
			description: 'Per-chit cards: value, members, rate, auctions',
		},
		{
			key: 'customers',
			label: 'Customers',
			icon: 'people-outline',
			route: '/reports/customers',
			description: 'Contact-book stats and top customer leaderboards',
		},
		{
			key: 'payments',
			label: 'Payments',
			icon: 'card-outline',
			route: '/reports/payments',
			description: 'By payment mode, and Paid/Partial/Due/Overdue status',
		},
		{
			key: 'auctions',
			label: 'Auctions',
			icon: 'hammer-outline',
			route: '/reports/auctions',
			description: 'Auction totals, payouts, and winner analysis',
		},
		{
			key: 'receipts',
			label: 'Receipts',
			icon: 'receipt-outline',
			route: '/receipts',
			description: 'Every digital receipt: search, reprint, verify',
		},
		{
			key: 'calculator',
			label: 'Chit Calculator',
			icon: 'calculator-outline',
			route: '/calculator',
			description: 'Quick payout/dividend calculator, chit planner, and historical auction data',
		},
	];

	constructor(private reportsService: ReportsService, private reportsRefreshService: ReportsRefreshService, private router: Router) {
		this.refreshSub = this.reportsRefreshService.paymentRecorded$.subscribe(() => this.load());
	}

	ionViewWillEnter() {
		this.load();
	}

	ngOnDestroy() {
		this.chart?.destroy();
		this.refreshSub?.unsubscribe();
	}

	doRefresh(event: any) {
		this.load(event);
	}

	load(event?: any) {
		this.loading = true;
		this.errorText = '';
		this.reportsService.getOverview(this.dateRange, (res: OverviewData) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.success) {
				this.data = res;
				setTimeout(() => this.renderChart(), 0);
			} else {
				this.data = null;
				this.errorText = (res && res.text) || "Unable to load the business overview right now.";
			}
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	fmt(n: number | undefined): string {
		return formatCompactINR(n || 0);
	}

	openCategory(route: string) {
		this.router.navigateByUrl(route);
	}

	openOverdue() {
		this.router.navigateByUrl('/reports/overdue');
	}

	openOutstanding() {
		this.router.navigateByUrl('/reports/outstanding');
	}

	openChit(chitId: string) {
		this.router.navigate(['/chit-view'], { queryParams: { id: chitId } });
	}

	private renderChart() {
		if (!this.trendCanvas || !this.data?.trend) return;
		this.chart?.destroy();
		const labels = this.data.trend.map((t) => t.period);
		const expected = this.data.trend.map((t) => t.expected);
		const collected = this.data.trend.map((t) => t.collected);

		this.chart = new Chart(this.trendCanvas.nativeElement, {
			type: 'line',
			data: {
				labels,
				datasets: [
					{
						label: 'Expected',
						data: expected,
						borderColor: '#9aa1c4',
						backgroundColor: 'transparent',
						borderDash: [4, 4],
						tension: 0.3,
						pointRadius: 2,
					},
					{
						label: 'Collected',
						data: collected,
						borderColor: '#3e4685',
						backgroundColor: 'rgba(62,70,133,0.08)',
						fill: true,
						tension: 0.3,
						pointRadius: 2,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
				scales: {
					y: {
						ticks: {
							callback: (v) => formatCompactINR(Number(v)),
							font: { size: 10 },
						},
					},
					x: { ticks: { font: { size: 10 } } },
				},
			},
		});
	}
}
