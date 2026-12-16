import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-avatar',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './avatar.component.html',
	styleUrls: ['./avatar.component.scss'],
})
export class AvatarComponent {
	@Input() name: string = '';
	@Input() size: 'sm' | 'md' | 'lg' = 'md';
	@Input() highlight: boolean = false;

	get initial(): string {
		const n = (this.name || '').trim();
		return n ? n.charAt(0).toUpperCase() : '#';
	}
}
