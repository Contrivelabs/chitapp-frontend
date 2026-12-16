import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

export interface ReportRangeValue {
	range: string;
	fromDate?: string;
	toDate?: string;
}

// The one date-range picker every report screen shares -- per the spec,
// reports never compute their own date math; this component only emits a
// range key (+ explicit from/to for "Custom range"), and the backend turns
// that into real Asia/Kolkata boundaries.
@Component({
	selector: 'app-report-date-filter',
	standalone: true,
	imports: [CommonModule, FormsModule, IonicModule],
	templateUrl: './report-date-filter.component.html',
	styleUrls: ['./report-date-filter.component.scss'],
})
export class ReportDateFilterComponent implements OnInit, OnDestroy {
	@Input() value: ReportRangeValue = { range: 'thisMonth' };
	@Output() valueChange = new EventEmitter<ReportRangeValue>();

	// Editing "From" then "To" fires two change events a few hundred ms
	// apart. Without this, each one emits immediately and the report page
	// reloads twice in quick succession -- with no request-ordering guard on
	// that side, the response to the FIRST (intermediate, half-updated)
	// reload can arrive after the second and silently overwrite it, showing
	// numbers for neither date the user actually intended. Debouncing here
	// coalesces both edits into a single emission carrying both final
	// values, so exactly one reload happens per intended custom range.
	private customChangeTimer: ReturnType<typeof setTimeout> | undefined;
	private static readonly CUSTOM_DEBOUNCE_MS = 500;

	readonly options: { value: string; label: string }[] = [
		{ value: 'today', label: 'Today' },
		{ value: 'yesterday', label: 'Yesterday' },
		{ value: 'thisWeek', label: 'This week' },
		{ value: 'lastWeek', label: 'Last week' },
		{ value: 'thisMonth', label: 'This month' },
		{ value: 'lastMonth', label: 'Last month' },
		{ value: 'thisQuarter', label: 'This quarter' },
		{ value: 'lastQuarter', label: 'Last quarter' },
		{ value: 'thisYear', label: 'This year' },
		{ value: 'lastYear', label: 'Last year' },
		{ value: 'last7', label: 'Last 7 days' },
		{ value: 'last30', label: 'Last 30 days' },
		{ value: 'custom', label: 'Custom range' },
	];

	customFrom: string = '';
	customTo: string = '';

	ngOnInit() {
		if (this.value?.fromDate) this.customFrom = this.value.fromDate;
		if (this.value?.toDate) this.customTo = this.value.toDate;
	}

	// Takes the raw ionChange event (rather than $event.detail.value in the
	// template) -- ion-select's ionChange is typed loosely enough that
	// Angular's strict template checker (ng build, not just tsc --noEmit)
	// flags a direct `$event.detail.value` access in the HTML as accessing
	// `.detail` on a plain Event. Matches the existing app convention
	// (pay-modal.page.html's `(ionChange)="changeMode($event)"`).
	onRangeChange(event: any) {
		const range: string = event?.detail?.value;
		if (range === 'custom') {
			// Emit immediately, even before From/To are chosen -- the report
			// shouldn't keep showing the previous range's numbers while the
			// user is still picking dates. The backend resolves an
			// incomplete custom range to a clean empty/zero result rather
			// than erroring, so this reads as an instant reset. The real
			// data load happens once both dates are set, debounced in
			// onCustomDateChange below.
			this.value = { range, fromDate: this.customFrom || undefined, toDate: this.customTo || undefined };
			this.valueChange.emit(this.value);
			return;
		}
		this.value = { range };
		this.valueChange.emit(this.value);
	}

	onCustomDateChange() {
		if (this.customChangeTimer) clearTimeout(this.customChangeTimer);
		this.customChangeTimer = setTimeout(() => {
			if (this.value.range === 'custom' && this.customFrom && this.customTo) {
				this.value = { range: 'custom', fromDate: this.customFrom, toDate: this.customTo };
				this.valueChange.emit(this.value);
			}
		}, ReportDateFilterComponent.CUSTOM_DEBOUNCE_MS);
	}

	ngOnDestroy() {
		if (this.customChangeTimer) clearTimeout(this.customChangeTimer);
	}
}
