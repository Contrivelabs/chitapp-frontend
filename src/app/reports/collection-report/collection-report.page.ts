import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { ReportsService, ReportExportService, ReportsRefreshService } from '../../shared/services';
import { ReportRangeValue } from '../../shared/components/report-date-filter/report-date-filter.component';
import { formatCompactINR, formatPercent } from '../../shared/utils/report-format';

Chart.register(...registerables);

type SortKey = 'collectionRate' | 'outstanding' | 'chitValue' | 'members' | 'expected';

// Detailed Collection Report -- Expected/Collected/Outstanding/Rate for the
// selected period, the same trend chart as the Executive Dashboard (same
// backend function, so the two screens can never disagree), and a per-chit
// breakdown table that doubles as the "Chit Comparison" view (sortable by
// rate/outstanding/value/members, per the spec).
@Component({
	selector: 'app-collection-report',
	templateUrl: './collection-report.page.html',
	styleUrls: ['./collection-report.page.scss'],
})
export class CollectionReportPage implements OnDestroy {
	@ViewChild('trendCanvas') trendCanvas?: ElementRef<HTMLCanvasElement>;
	@ViewChild('heatmapCanvas') heatmapCanvas?: ElementRef<HTMLCanvasElement>;

	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';
	dateRange: ReportRangeValue = { range: 'thisMonth' };
	summary: any = null;
	breakdown: any[] = [];
	trend: any[] = [];
	heatmap: any[] = [];
	sortKey: SortKey = 'expected';
	sortDir: 'asc' | 'desc' = 'desc';
	private chart: Chart | null = null;
	private heatmapChart: Chart | null = null;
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
		this.heatmapChart?.destroy();
		this.refreshSub?.unsubscribe();
	}

	doRefresh(event: any) {
		this.load(event);
	}

	load(event?: any) {
		this.loading = true;
		this.errorText = '';
		this.locked = false;

		this.reportsService.getCollections(this.dateRange, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				return;
			}
			if (!res || !res.success) {
				this.errorText = (res && res.text) || 'Unable to load the collection report right now.';
				return;
			}
			this.summary = res.summary;
			this.breakdown = res.breakdown || [];
			this.applySort();
		});

		this.reportsService.getCollectionTrend(this.dateRange, '', (res: any) => {
			if (res && res.success) {
				this.trend = res.trend || [];
				setTimeout(() => this.renderChart(), 0);
			}
		});

		this.reportsService.getHeatmap(this.dateRange, (res: any) => {
			if (res && res.success) {
				this.heatmap = res.heatmap || [];
				setTimeout(() => this.renderHeatmapChart(), 0);
			}
		});
	}

	onRangeChange(v: ReportRangeValue) {
		this.dateRange = v;
		this.load();
	}

	setSort(key: SortKey) {
		if (this.sortKey === key) {
			this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			this.sortKey = key;
			this.sortDir = 'desc';
		}
		this.applySort();
	}

	private applySort() {
		const dir = this.sortDir === 'asc' ? 1 : -1;
		this.breakdown = [...this.breakdown].sort((a, b) => (a[this.sortKey] - b[this.sortKey]) * dir);
	}

	fmt(n: number): string {
		return formatCompactINR(n || 0);
	}

	pct(n: number | null | undefined): string {
		return formatPercent(n);
	}

	openChit(chitId: string) {
		this.router.navigate(['/chit-view'], { queryParams: { id: chitId } });
	}

	goUpgrade() {
		this.router.navigateByUrl('/pricing');
	}

	private rangeLabel(): string {
		return this.dateRange.range === 'custom' && this.dateRange.fromDate && this.dateRange.toDate
			? `${this.dateRange.fromDate} to ${this.dateRange.toDate}`
			: this.dateRange.range;
	}

	exportPdf() {
		if (!this.summary) return;
		const docDefinition: any = {
			content: [
				{ text: 'Collection Report', style: 'header', alignment: 'center' },
				{ text: `Period: ${this.rangeLabel()}`, alignment: 'center', margin: [0, 0, 0, 10] },
				{
					table: {
						widths: ['*', '*', '*', '*'],
						body: [
							['Expected', 'Collected', 'Outstanding', 'Rate'],
							[
								this.fmt(this.summary.expected),
								this.fmt(this.summary.collected),
								this.fmt(this.summary.outstanding),
								this.pct(this.summary.collectionRate),
							],
						],
					},
					layout: 'lightHorizontalLines',
					margin: [0, 0, 0, 16],
				},
				{ text: 'By Chit', style: 'subheader' },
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
							...this.breakdown.map((c) => [
								c.chitName,
								this.fmt(c.expected),
								this.fmt(c.collected),
								this.fmt(c.outstanding),
								this.pct(c.collectionRate),
							]),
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
		this.exportService.exportPdf(docDefinition, `Collection_Report_${this.rangeLabel()}.pdf`);
	}

	exportCsv() {
		const rows: (string | number)[][] = [
			['Chit', 'Chit Value', 'Members', 'Expected', 'Collected', 'Outstanding', 'Collection Rate %'],
			...this.breakdown.map((c) => [c.chitName, c.chitValue, c.members, c.expected, c.collected, c.outstanding, c.collectionRate]),
		];
		this.exportService.exportCsv(rows, `Collection_Report_${this.rangeLabel()}.csv`);
	}

	private renderChart() {
		if (!this.trendCanvas || !this.trend.length) return;
		this.chart?.destroy();
		const labels = this.trend.map((t) => t.period);
		const expected = this.trend.map((t) => t.expected);
		const collected = this.trend.map((t) => t.collected);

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
					y: { ticks: { callback: (v) => formatCompactINR(Number(v)), font: { size: 10 } } },
					x: { ticks: { font: { size: 10 } } },
				},
			},
		});
	}

	private renderHeatmapChart() {
		if (!this.heatmapCanvas || !this.heatmap.length) return;
		this.heatmapChart?.destroy();
		this.heatmapChart = new Chart(this.heatmapCanvas.nativeElement, {
			type: 'bar',
			data: {
				labels: this.heatmap.map((h) => h.day),
				datasets: [
					{
						data: this.heatmap.map((h) => h.amount),
						backgroundColor: '#3e4685',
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
