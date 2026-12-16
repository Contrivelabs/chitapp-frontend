import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ChzStatus = 'paid' | 'partial' | 'due' | 'overdue' | 'neutral' | 'accent';

@Component({
	selector: 'app-status-badge',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './status-badge.component.html',
	styleUrls: ['./status-badge.component.scss'],
})
export class StatusBadgeComponent {
	@Input() status: ChzStatus = 'neutral';
	@Input() label: string = '';

	get text(): string {
		if (this.label) return this.label;
		const map: Record<ChzStatus, string> = {
			paid: 'Paid',
			partial: 'Partial',
			due: 'Due',
			overdue: 'Overdue',
			neutral: '—',
			accent: '',
		};
		return map[this.status];
	}
}
