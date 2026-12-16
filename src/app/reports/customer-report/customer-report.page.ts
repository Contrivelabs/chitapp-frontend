import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { ReportsService, ReportsRefreshService, ReportExportService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR, formatPercent } from '../../shared/utils/report-format';

type LeaderboardKey = 'byChitValue' | 'byPaymentVolume' | 'byActiveChits' | 'byConsistency';

// Customer Report -- aggregate stats about the organizer's whole contact
// book (active/new/with-outstanding/overdue/multi-chit) plus Top Customers
// leaderboards. Deliberately uses precise metric labels throughout ("highest
// chit relationship value", "most consistent payer") rather than "best
// customer", per the spec.
@Component({
	selector: 'app-customer-report',
	templateUrl: './customer-report.page.html',
	styleUrls: ['./customer-report.page.scss'],
})
export class CustomerReportPage implements OnDestroy {
	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	summary: any = null;
	topCustomers: any = null;
	activeLeaderboard: LeaderboardKey = 'byChitValue';

	readonly leaderboards: { key: LeaderboardKey; label: string; metricLabel: string }[] = [
		{ key: 'byChitValue', label: 'Chit Value', metricLabel: 'Chit relationship value' },
		{ key: 'byPaymentVolume', label: 'Payment Volume', metricLabel: 'Total paid this period' },
		{ key: 'byActiveChits', label: 'Active Chits', metricLabel: 'Active chits' },
		{ key: 'byConsistency', label: 'Consistency', metricLabel: 'On-time consistency' },
	];

	private refreshSub?: Subscription;

	constructor(
		private reportsService: ReportsService,
		private reportsRefreshService: ReportsRefreshService,
		private exportService: ReportExportService,
		private router: Router,
		private datePipe: DatePipe
	) {
		this.refreshSub = this.reportsRefreshService.paymentRecorded$.subscribe(() => this.load());
	}

	ionViewWillEnter() {
		this.load();
	}

	ngOnDestroy() {
		this.refreshSub?.unsubscribe();
	}

	doRefresh(event: any) {
		this.load(event);
	}

	load(event?: any) {
		this.loading = true;
		this.errorText = '';
		this.locked = false;

		this.reportsService.getCustomers(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the customer report right now.';
				return;
			}
			this.summary = res.customers;
		});

		this.reportsService.getTopCustomers(this.dateRange, (res: any) => {
			if (res && res.success) {
				this.topCustomers = res.topCustomers;
			}
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	setLeaderboard(key: LeaderboardKey) {
		this.activeLeaderboard = key;
	}

	get activeRows(): any[] {
		return (this.topCustomers && this.topCustomers[this.activeLeaderboard]) || [];
	}

	metricValue(row: any): string {
		switch (this.activeLeaderboard) {
			case 'byChitValue':
				return this.fmt(row.chitRelationshipValue);
			case 'byPaymentVolume':
				return this.fmt(row.paymentVolume);
			case 'byActiveChits':
				return `${row.activeChits} chits`;
			case 'byConsistency':
				return this.pct(row.consistencyPercent);
			default:
				return '';
		}
	}

	fmt(n: number): string {
		return formatCompactINR(n || 0);
	}

	pct(n: number | null | undefined): string {
		return formatPercent(n);
	}

	goUpgrade() {
		this.router.navigateByUrl('/pricing');
	}

	openCustomer(memberId: string) {
		this.router.navigate(['/customer-view'], { queryParams: { id: memberId } });
	}

	private activeLeaderboardLabel(): string {
		return this.leaderboards.find((l) => l.key === this.activeLeaderboard)?.label || '';
	}

	exportCsv() {
		const rows: (string | number)[][] = [
			['Rank', 'Customer', this.activeLeaderboardLabel()],
			...this.activeRows.map((row, i) => [i + 1, row.memberName, this.metricValue(row)]),
		];
		this.exportService.exportCsv(rows, `Top_Customers_${this.activeLeaderboardLabel()}.csv`);
	}

	exportPdf() {
		const docDefinition: any = {
			content: [
				{ text: 'Customer Report', style: 'header', alignment: 'center' },
				...(this.summary
					? [
							{
								table: {
									widths: ['*', '*', '*'],
									body: [
										['Total Customers', 'Active This Period', 'Avg Payment / Customer'],
										[this.summary.totalCustomers, this.summary.activeCustomers, this.fmt(this.summary.avgPaymentPerCustomer)],
									],
								},
								layout: 'lightHorizontalLines',
								margin: [0, 0, 0, 16],
							},
					  ]
					: []),
				{ text: `Top Customers -- ${this.activeLeaderboardLabel()}`, style: 'subheader' },
				{
					table: {
						headerRows: 1,
						widths: ['auto', '*', 'auto'],
						body: [
							[{ text: '#', bold: true }, { text: 'Customer', bold: true }, { text: this.activeLeaderboardLabel(), bold: true }],
							...this.activeRows.map((row, i) => [i + 1, row.memberName, this.metricValue(row)]),
						],
					},
					layout: 'lightHorizontalLines',
				},
				{
					text: `Generated ${this.datePipe.transform(new Date(), 'MMM d, y, h:mm a')}`,
					fontSize: 9,
					color: '#888',
					margin: [0, 16, 0, 0],
				},
			],
			styles: {
				header: { fontSize: 16, bold: true, margin: [0, 0, 0, 4] },
				subheader: { fontSize: 13, bold: true, margin: [0, 4, 0, 8] },
			},
		};
		this.exportService.exportPdf(docDefinition, `Customer_Report_${this.activeLeaderboardLabel()}.pdf`);
	}
}
