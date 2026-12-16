import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { ReportsService, ReportsRefreshService, ReportExportService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR, formatPercent } from '../../shared/utils/report-format';

Chart.register(...registerables);

// Payments -- Payment Analytics (by the app's real modes, Cash/Online) and
// Payment Status breakdown (Paid/Partial/Due/Overdue) as two sections of
// one page, matching how the spec groups these two closely related reports.
@Component({
	selector: 'app-payments-report',
	templateUrl: './payments-report.page.html',
	styleUrls: ['./payments-report.page.scss'],
})
export class PaymentsReportPage implements OnDestroy {
	@ViewChild('modeCanvas') modeCanvas?: ElementRef<HTMLCanvasElement>;

	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	analytics: any = null;
	status: any = null;
	private chart: Chart | null = null;
	private refreshSub?: Subscription;

	readonly statusRows = [
		{ key: 'paid', label: 'Paid', color: '#0f9d63' },
		{ key: 'partial', label: 'Partial', color: '#b7791f' },
		{ key: 'due', label: 'Due', color: '#9aa1c4' },
		{ key: 'overdue', label: 'Overdue', color: '#d1453b' },
	];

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
		this.chart?.destroy();
		this.refreshSub?.unsubscribe();
	}

	doRefresh(event: any) {
		this.load(event);
	}

	load(event?: any) {
		this.loading = true;
		this.errorText = '';
		this.locked = false;

		this.reportsService.getPayments(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the payments report right now.';
				return;
			}
			this.analytics = res.analytics;
			this.status = res.statusBreakdown;
			setTimeout(() => this.renderChart(), 0);
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	statusPercent(key: string): number {
		return (this.status && this.status[`${key}Percent`]) || 0;
	}

	statusCount(key: string): number {
		return (this.status && this.status[key]) || 0;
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

	exportCsv() {
		const rows: (string | number)[][] = [
			['Mode', 'Transactions', 'Amount', 'Avg Amount'],
			...(this.analytics?.byMode || []).map((m: any) => [m.mode, m.count, m.amount, m.avgAmount]),
			[],
			['Status', 'Slots', 'Percent'],
			...this.statusRows.map((s) => [s.label, this.statusCount(s.key), this.statusPercent(s.key)]),
		];
		this.exportService.exportCsv(rows, 'Payments_Report.csv');
	}

	exportPdf() {
		const docDefinition: any = {
			content: [
				{ text: 'Payments Report', style: 'header', alignment: 'center' },
				{ text: 'By Mode', style: 'subheader' },
				{
					table: {
						headerRows: 1,
						widths: ['*', 'auto', 'auto', 'auto'],
						body: [
							[
								{ text: 'Mode', bold: true },
								{ text: 'Transactions', bold: true },
								{ text: 'Amount', bold: true },
								{ text: 'Avg', bold: true },
							],
							...(this.analytics?.byMode || []).map((m: any) => [m.mode, m.count, this.fmt(m.amount), this.fmt(m.avgAmount)]),
						],
					},
					layout: 'lightHorizontalLines',
					margin: [0, 0, 0, 16],
				},
				{ text: 'Payment Status', style: 'subheader' },
				{
					table: {
						headerRows: 1,
						widths: ['*', 'auto', 'auto'],
						body: [
							[{ text: 'Status', bold: true }, { text: 'Slots', bold: true }, { text: 'Percent', bold: true }],
							...this.statusRows.map((s) => [s.label, this.statusCount(s.key), this.pct(this.statusPercent(s.key))]),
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
		this.exportService.exportPdf(docDefinition, 'Payments_Report.pdf');
	}

	private renderChart() {
		if (!this.modeCanvas || !this.analytics?.byMode?.length) return;
		this.chart?.destroy();
		this.chart = new Chart(this.modeCanvas.nativeElement, {
			type: 'bar',
			data: {
				labels: this.analytics.byMode.map((m: any) => m.mode),
				datasets: [
					{
						data: this.analytics.byMode.map((m: any) => m.amount),
						backgroundColor: ['#3e4685', '#0f9d63', '#b7791f', '#d1453b'],
						borderRadius: 6,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					y: { ticks: { callback: (v) => formatCompactINR(Number(v)), font: { size: 10 } } },
					x: { ticks: { font: { size: 10 } } },
				},
			},
		});
	}
}
