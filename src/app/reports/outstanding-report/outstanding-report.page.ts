import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { ReportsService, ReportExportService, ReportsRefreshService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR } from '../../shared/utils/report-format';

Chart.register(...registerables);

// Outstanding Report -- total unpaid, broken into ageing buckets (Current,
// 1-7, 8-30, 31-60, 60+ days past the grace period). Per the spec this is
// "one of the most important management reports", so it gets both the
// numeric breakdown and a bar chart, and its own dedicated screen rather
// than being buried inside Collections.
@Component({
	selector: 'app-outstanding-report',
	templateUrl: './outstanding-report.page.html',
	styleUrls: ['./outstanding-report.page.scss'],
})
export class OutstandingReportPage implements OnDestroy {
	@ViewChild('ageingCanvas') ageingCanvas?: ElementRef<HTMLCanvasElement>;

	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	total: number = 0;
	buckets: { label: string; key: string; amount: number }[] = [];
	private chart: Chart | null = null;
	private refreshSub?: Subscription;

	constructor(
		private reportsService: ReportsService,
		private exportService: ReportExportService,
		private reportsRefreshService: ReportsRefreshService,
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

		this.reportsService.getOutstanding(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the outstanding report right now.';
				return;
			}
			const ageing = res.ageing || { total: 0, buckets: {} };
			this.total = ageing.total || 0;
			this.buckets = [
				{ label: 'Current', key: 'current', amount: ageing.buckets?.current || 0 },
				{ label: '1–7 Days', key: 'd1_7', amount: ageing.buckets?.d1_7 || 0 },
				{ label: '8–30 Days', key: 'd8_30', amount: ageing.buckets?.d8_30 || 0 },
				{ label: '31–60 Days', key: 'd31_60', amount: ageing.buckets?.d31_60 || 0 },
				{ label: '60+ Days', key: 'd60plus', amount: ageing.buckets?.d60plus || 0 },
			];
			setTimeout(() => this.renderChart(), 0);
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	fmt(n: number): string {
		return formatCompactINR(n || 0);
	}

	goUpgrade() {
		this.router.navigateByUrl('/pricing');
	}

	goOverdue() {
		this.router.navigateByUrl('/reports/overdue');
	}

	private rangeLabel(): string {
		return this.dateRange.range === 'custom' && this.dateRange.fromDate && this.dateRange.toDate
			? `${this.dateRange.fromDate} to ${this.dateRange.toDate}`
			: this.dateRange.range;
	}

	exportCsv() {
		const rows: (string | number)[][] = [
			['Bucket', 'Amount'],
			...this.buckets.map((b) => [b.label, b.amount]),
			['Total', this.total],
		];
		this.exportService.exportCsv(rows, `Outstanding_Report_${this.rangeLabel()}.csv`);
	}

	exportPdf() {
		const docDefinition: any = {
			content: [
				{ text: 'Outstanding Report', style: 'header', alignment: 'center' },
				{ text: `Period: ${this.rangeLabel()}`, alignment: 'center', margin: [0, 0, 0, 10] },
				{ text: `Total Outstanding: ${this.fmt(this.total)}`, style: 'subheader' },
				{
					table: {
						headerRows: 1,
						widths: ['*', '*'],
						body: [
							[{ text: 'Ageing', bold: true }, { text: 'Amount', bold: true }],
							...this.buckets.map((b) => [b.label, this.fmt(b.amount)]),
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
				subheader: { fontSize: 13, bold: true, margin: [0, 4, 0, 10] },
			},
		};
		this.exportService.exportPdf(docDefinition, `Outstanding_Report_${this.rangeLabel()}.pdf`);
	}

	private renderChart() {
		if (!this.ageingCanvas) return;
		this.chart?.destroy();
		this.chart = new Chart(this.ageingCanvas.nativeElement, {
			type: 'bar',
			data: {
				labels: this.buckets.map((b) => b.label),
				datasets: [
					{
						data: this.buckets.map((b) => b.amount),
						backgroundColor: ['#0f9d63', '#3e4685', '#b7791f', '#e08a3c', '#d1453b'],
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
