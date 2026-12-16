import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { EffectivePlan, PlanUsage } from '../../services';

// Small "current plan" summary card for the Home dashboard. Presentational
// only (plan/usage passed in as @Input, same convention as the other shared
// components) so it never makes its own network call — the host page is
// already loading this data for its own purposes (or not, in which case the
// card just doesn't render).
@Component({
	selector: 'app-plan-widget',
	standalone: true,
	imports: [CommonModule, IonicModule],
	templateUrl: './plan-widget.component.html',
	styleUrls: ['./plan-widget.component.scss'],
})
export class PlanWidgetComponent {
	@Input() plan: EffectivePlan | null = null;
	@Input() usage: PlanUsage | null = null;

	constructor(private router: Router) {}

	get topLimitKey(): string | null {
		if (!this.plan || !this.usage) return null;
		const limits = this.plan.limits || {};
		const candidates: { key: string; label: string; used: number; limit: number }[] = [
			{ key: 'chitGroups', label: 'Chit Groups', used: this.usage.chitGroups || 0, limit: limits['chitGroups'] },
			{ key: 'members', label: 'Members', used: this.usage.members || 0, limit: limits['members'] },
			{ key: 'smsPerMonth', label: 'SMS', used: this.usage.smsPerMonth || 0, limit: limits['smsPerMonth'] },
		].filter((c) => c.limit !== undefined && c.limit !== null && c.limit !== -1);
		if (!candidates.length) return null;
		candidates.sort((a, b) => b.used / (b.limit || 1) - a.used / (a.limit || 1));
		return candidates[0].key;
	}

	get topLimit(): { label: string; used: number; limit: number; percent: number } | null {
		const key = this.topLimitKey;
		if (!key || !this.plan || !this.usage) return null;
		const labels: { [k: string]: string } = { chitGroups: 'Chit Groups', members: 'Members', smsPerMonth: 'SMS' };
		const limit = this.plan.limits[key];
		const usedMap: { [k: string]: number } = {
			chitGroups: this.usage.chitGroups,
			members: this.usage.members,
			smsPerMonth: this.usage.smsPerMonth,
		};
		const used = usedMap[key] || 0;
		return { label: labels[key], used, limit, percent: limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0 };
	}

	get statusLabel(): string {
		if (!this.plan) return '';
		if (this.plan.status === 'TRIAL') return 'Trial';
		if (this.plan.status === 'ACTIVE') return 'Active';
		return this.plan.status;
	}

	manage() {
		this.router.navigateByUrl('/subscription');
	}
}
