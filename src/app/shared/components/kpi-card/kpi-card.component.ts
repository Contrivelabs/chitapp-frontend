import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

// One KPI tile: current value, an optional "vs previous period" trend, and
// an optional click-through into the report that explains the number (per
// the spec's "every dashboard KPI should be clickable" rule) -- the parent
// page supplies the click handler via (tileClick), this component only
// renders.
@Component({
	selector: 'app-kpi-card',
	standalone: true,
	imports: [CommonModule, IonicModule],
	templateUrl: './kpi-card.component.html',
	styleUrls: ['./kpi-card.component.scss'],
})
export class KpiCardComponent {
	@Input() label: string = '';
	@Input() value: string = '';
	@Input() icon: string = '';
	// null = no comparison available (e.g. previous period was zero) --
	// rendered as no trend line at all rather than a misleading "0%".
	@Input() changePercent: number | null = null;
	@Input() previousLabel: string = 'vs last period';
	// Some KPIs are "good when up" (Collection, Rate, Customers) and some
	// are "good when down" (Outstanding, Overdue) -- invert flips which
	// direction renders as positive (green) vs negative (red).
	@Input() invert: boolean = false;
	@Input() clickable: boolean = false;

	// A near-zero previous-period baseline (common right after the
	// payment-date/running-total redesign, e.g. a short recent window
	// compared against a prior window with almost no activity) produces
	// mathematically correct but visually absurd deltas like +3632.37% --
	// technically true, but it reads as broken and blows out the KPI row's
	// layout. Anything past this magnitude is capped for DISPLAY only; the
	// underlying changePercent value (and isPositive/trendIcon, which only
	// care about sign) are untouched.
	private static readonly DISPLAY_CAP = 999;

	get isPositive(): boolean | null {
		if (this.changePercent === null || this.changePercent === undefined) return null;
		const up = this.changePercent > 0;
		if (this.changePercent === 0) return null;
		return this.invert ? !up : up;
	}

	get trendIcon(): string {
		if (this.changePercent === null || this.changePercent === undefined || this.changePercent === 0) return 'remove-outline';
		return this.changePercent > 0 ? 'arrow-up-outline' : 'arrow-down-outline';
	}

	get displayPercent(): string {
		if (this.changePercent === null || this.changePercent === undefined) return '';
		const sign = this.changePercent > 0 ? '+' : this.changePercent < 0 ? '-' : '';
		const abs = Math.abs(this.changePercent);
		if (abs > KpiCardComponent.DISPLAY_CAP) {
			return `${sign}${KpiCardComponent.DISPLAY_CAP}%+`;
		}
		// At most one decimal place, and drop a trailing ".0".
		const rounded = Math.round(abs * 10) / 10;
		return `${sign}${rounded}%`;
	}
}
