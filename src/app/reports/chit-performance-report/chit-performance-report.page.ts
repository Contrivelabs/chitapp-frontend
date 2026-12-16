import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { ReportsService, ReportsRefreshService, ReportExportService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR, formatPercent } from '../../shared/utils/report-format';

type SortKey = 'chitValue' | 'collectionRate' | 'outstanding' | 'members';

// Chit Performance -- per-chit cards (value, members, current-period
// expected/collected/rate, auctions completed, outstanding). Reuses the
// same getChitBreakdown-backed numbers as the Collection Report's "By Chit"
// table (via getChitPerformance on the backend) so the two screens can
// never disagree; this page adds chit-level static facts (total months,
// active/closed, auctions completed) the Collection table doesn't show.
@Component({
	selector: 'app-chit-performance-report',
	templateUrl: './chit-performance-report.page.html',
	styleUrls: ['./chit-performance-report.page.scss'],
})
export class ChitPerformanceReportPage implements OnDestroy {
	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	chits: any[] = [];
	sortKey: SortKey = 'chitValue';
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

		this.reportsService.getChitPerformance(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the chit performance report right now.';
				return;
			}
			this.chits = res.chits || [];
			this.applySort();
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	setSort(key: SortKey) {
		this.sortKey = key;
		this.applySort();
	}

	private applySort() {
		this.chits = [...this.chits].sort((a, b) => (b[this.sortKey] || 0) - (a[this.sortKey] || 0));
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

	openChit(chitId: string) {
		this.router.navigate(['/chit-view'], { queryParams: { id: chitId } });
	}

	exportCsv() {
		const rows: (string | number)[][] = [
			['Chit', 'Value', 'Members', 'Total Months', 'Active', 'Auctions Completed', 'Expected', 'Collected', 'Outstanding', 'Collection Rate %'],
			...this.chits.map((c) => [
				c.chitName,
				c.chitValue,
				c.members,
				c.totalMonths,
				c.active ? 'Yes' : 'No',
				c.auctionsCompleted,
				c.expected,
				c.collected,
				c.outstanding,
				c.collectionRate,
			]),
		];
		this.exportService.exportCsv(rows, 'Chit_Performance_Report.csv');
	}

	exportPdf() {
		const docDefinition: any = {
			content: [
				{ text: 'Chit Performance Report', style: 'header', alignment: 'center' },
				{
					table: {
						headerRows: 1,
						widths: ['*', 'auto', 'auto', 'auto', 'auto'],
						body: [
							[
								{ text: 'Chit', bold: true },
								{ text: 'Expected', bold: true },
								{ text: 'Collected', bold: true },
								{ text: 'Outstanding', bold: true },
								{ text: 'Rate', bold: true },
							],
							...this.chits.map((c) => [c.chitName, this.fmt(c.expected), this.fmt(c.collected), this.fmt(c.outstanding), this.pct(c.collectionRate)]),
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
			styles: { header: { fontSize: 16, bold: true, margin: [0, 0, 0, 10] } },
		};
		this.exportService.exportPdf(docDefinition, 'Chit_Performance_Report.pdf');
	}
}
