import { Component, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { IonSearchbar, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ReportsService, ReportExportService, ReportsRefreshService, OverdueRow } from '../../shared/services';
import { formatCompactINR } from '../../shared/utils/report-format';

type SortKey = 'daysOverdue' | 'amount' | 'customerName';

// Overdue Report -- row-level, actionable list: who owes what, for how
// long, and who last collected from them. Every row drills into Customer
// 360 (per "Report -> Customer 360" in the spec). Server-side paginated so
// the device never has to hold more than one page of rows at a time.
@Component({
	selector: 'app-overdue-report',
	templateUrl: './overdue-report.page.html',
	styleUrls: ['./overdue-report.page.scss'],
})
export class OverdueReportPage implements OnDestroy {
	loading: boolean = true;
	locked: boolean = false;
	errorText: string = '';
	upgradeText: string = '';

	rows: OverdueRow[] = [];
	total: number = 0;
	page: number = 1;
	pageSize: number = 20;
	search: string = '';
	sortKey: SortKey = 'daysOverdue';
	sortDir: 'asc' | 'desc' = 'desc';

	// Restores focus/cursor to the searchbar after a search-triggered reload
	// re-renders the results below it -- on some Android WebViews, replacing
	// that much DOM while an input is focused blurs it, which read as "the
	// cursor disappears every time I type."
	@ViewChild('overdueSearchbar') searchbarRef?: IonSearchbar;
	searchFocused: boolean = false;
	// Small, local "Searching..." indicator for search-triggered reloads --
	// unlike the old global overlay this can't steal focus (it's just text
	// near the searchbar), but it gives real, visible proof a request went
	// out and came back, which the fully-silent version this had before did
	// not.
	searching: boolean = false;

	private searchDebounce: any;
	private lastSearchTerm: string = '';
	// Bumped on every load() call; a response is only applied if it's still
	// the most recent one requested. Without this, an earlier (slower)
	// keystroke's response could land after a later one and overwrite fresher
	// results with stale ones -- the same race the custom-date-range picker
	// had.
	private loadSeq: number = 0;
	private refreshSub?: Subscription;

	constructor(
		private reportsService: ReportsService,
		private exportService: ReportExportService,
		private reportsRefreshService: ReportsRefreshService,
		private router: Router,
		private datePipe: DatePipe,
		public toastController: ToastController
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

	get totalPages(): number {
		return Math.max(1, Math.ceil(this.total / this.pageSize));
	}

	// silent is true only for search-triggered reloads. It suppresses two
	// things that are fine for a one-off action (initial load, pull-to-
	// refresh, sort, pagination) but wrong for something firing every time
	// the user pauses mid-word: the local loading skeleton (swapping the
	// whole results area out is a much bigger DOM change than necessary --
	// the old rows are still perfectly fine to show for another moment), and
	// -- the actual main culprit -- ApiService's shared full-screen
	// "Loading..." overlay, which EVERY getmethod() call shows by default.
	// That overlay is a real Ionic modal covering the whole screen, and
	// showing/hiding it on every keystroke's debounced call was what was
	// actually stealing focus from the searchbar (and made it look like
	// search "wasn't doing anything" beyond a Loading flash).
	load(event?: any, opts: { silent?: boolean } = {}) {
		const silent = opts.silent === true;
		const seq = ++this.loadSeq;
		const shouldRestoreFocus = this.searchFocused;
		if (!silent) this.loading = true;
		// Assigned unconditionally (not gated behind `if (silent)`) so a new
		// non-silent load (sort, pagination, refresh) starting while a search
		// was still in flight correctly clears this rather than leaving it
		// stuck true forever waiting for a response that will never touch it.
		this.searching = silent;
		this.errorText = '';
		this.locked = false;

		this.reportsService.getOverdue(
			{ page: this.page, pageSize: this.pageSize, search: this.search, sortBy: this.sortKey, sortDir: this.sortDir },
			(res: any) => {
				// A newer load has already started (e.g. the user kept typing
				// after this request went out) -- ignore this now-stale
				// response rather than let it overwrite fresher results.
				if (seq !== this.loadSeq) return;

				if (!silent) this.loading = false;
				if (silent) this.searching = false;
				event?.target?.complete();

				if (res && res.code === 'FEATURE_LOCKED') {
					this.locked = true;
					this.upgradeText = res.text || 'Advanced reports are available on the Professional plan and above.';
				} else if (!res || !res.success) {
					this.errorText = (res && res.text) || 'Unable to load the overdue report right now.';
				} else {
					this.rows = res.rows || [];
					this.total = res.total || 0;
				}

				// Put the cursor back if the user was still typing when this
				// response landed and the re-render above blurred the input.
				if (shouldRestoreFocus) {
					setTimeout(() => this.searchbarRef?.setFocus(), 0);
				}
			},
			!silent
		);
	}

	// Takes the raw ionInput event rather than $event.detail.value in the
	// template -- see the matching comment on ReportDateFilterComponent's
	// onRangeChange for why (Angular's strict template checker vs. Ionic's
	// loosely-typed custom events).
	onSearchChange(event: any) {
		this.search = event?.detail?.value || '';
		clearTimeout(this.searchDebounce);
		this.searchDebounce = setTimeout(() => {
			// Typing then quickly backspacing to a term already dispatched
			// (or the searchbar re-emitting on blur/compose events with an
			// unchanged value) would otherwise fire a redundant reload.
			if (this.search === this.lastSearchTerm) return;
			this.lastSearchTerm = this.search;
			this.page = 1;
			this.load(undefined, { silent: true });
		}, 300);
	}

	setSort(key: SortKey) {
		if (this.sortKey === key) {
			this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			this.sortKey = key;
			this.sortDir = key === 'customerName' ? 'asc' : 'desc';
		}
		this.page = 1;
		this.load();
	}

	prevPage() {
		if (this.page > 1) {
			this.page--;
			this.load();
		}
	}

	nextPage() {
		if (this.page < this.totalPages) {
			this.page++;
			this.load();
		}
	}

	fmt(n: number): string {
		return formatCompactINR(n || 0);
	}

	trackByCustomer(_index: number, row: OverdueRow): string {
		return row.customerId;
	}

	openCustomer(customerId: string) {
		this.router.navigate(['/customer-view'], { queryParams: { id: customerId } });
	}

	async sendReminder(row: OverdueRow, ev: Event) {
		ev.stopPropagation();
		const toast = await this.toastController.create({
			message: `Reminder sending isn't connected yet -- open ${row.customerName}'s Customer 360 to message them directly.`,
			duration: 3000,
			color: 'dark',
		});
		toast.present();
	}

	goUpgrade() {
		this.router.navigateByUrl('/pricing');
	}

	exportCsv() {
		this.reportsService.getOverdue({ page: 1, pageSize: 1000, search: this.search, sortBy: this.sortKey, sortDir: this.sortDir }, (res: any) => {
			if (!res || !res.success) return;
			const rows: (string | number)[][] = [
				['Customer', 'Mobile', 'Chit', 'Amount', 'Days Overdue', 'Collector', 'Last Payment'],
				...(res.rows || []).map((r: OverdueRow) => [
					r.customerName,
					r.customerMobile,
					r.chitName,
					r.amount,
					r.daysOverdue,
					r.collector,
					r.lastPaymentDate ? this.datePipe.transform(r.lastPaymentDate, 'MMM d, y') || '' : 'Never',
				]),
			];
			this.exportService.exportCsv(rows, 'Overdue_Report.csv');
		});
	}
}
