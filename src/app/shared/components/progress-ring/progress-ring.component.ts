import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-progress-ring',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './progress-ring.component.html',
	styleUrls: ['./progress-ring.component.scss'],
})
export class ProgressRingComponent {
	@Input() percent: number = 0;
	@Input() label: string = '';
	@Input() status: 'paid' | 'partial' | 'due' = 'due';
	@Input() size: number = 44;
	@Input() strokeWidth: number = 4;
	@Input() onDark: boolean = false;

	get radius(): number {
		return this.size / 2 - this.strokeWidth;
	}
	get circumference(): number {
		return 2 * Math.PI * this.radius;
	}
	get offset(): number {
		const pct = Math.max(0, Math.min(100, this.percent || 0));
		return this.circumference - (pct / 100) * this.circumference;
	}
	get center(): number {
		return this.size / 2;
	}
}
