import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { ReportsService, ReportsRefreshService, ReportExportService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR, formatPercent } from '../../shared/utils/report-format';

// Auction Report -- period totals (completed/upcoming auctions, total
// payout, total kasar/discount, avg discount%) plus a winner-level
// breakdown (Auction Member Analysis): who won, how many times, and how
// much they were paid out, across which chits.
@Component({
	selector: 'app-auction-report',
	templateUrl: './auction-report.page.html',
	styleUrls: ['./auction-report.page.scss'],
})
export class AuctionReportPage implements OnDestroy {
	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	data: any = null;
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

		this.reportsService.getAuctions(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the auction report right now.';
				return;
			}
			this.data = res.auctions;
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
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

	exportCsv() {
		const rows: (string | number)[][] = [
			['Member', 'Wins', 'Total Payout', 'Chits'],
			...(this.data?.winners || []).map((w: any) => [w.memberName, w.wins, w.totalPayout, w.chits.join('; ')]),
		];
		this.exportService.exportCsv(rows, 'Auction_Report.csv');
	}

	exportPdf() {
		if (!this.data) return;
		const docDefinition: any = {
			content: [
				{ text: 'Auction Report', style: 'header', alignment: 'center' },
				{
					table: {
						widths: ['*', '*', '*'],
						body: [
							['Auctions', 'Completed', 'Upcoming'],
							[this.data.totalAuctions, this.data.completedAuctions, this.data.upcomingAuctions],
						],
					},
					layout: 'lightHorizontalLines',
					margin: [0, 0, 0, 16],
				},
				{ text: 'Auction Member Analysis', style: 'subheader' },
				{
					table: {
						headerRows: 1,
						widths: ['*', 'auto', 'auto'],
						body: [
							[{ text: 'Member', bold: true }, { text: 'Wins', bold: true }, { text: 'Total Payout', bold: true }],
							...(this.data.winners || []).map((w: any) => [w.memberName, w.wins, this.fmt(w.totalPayout)]),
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
		this.exportService.exportPdf(docDefinition, 'Auction_Report.pdf');
	}
}
