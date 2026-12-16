import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
	selector: 'app-empty-state',
	standalone: true,
	imports: [CommonModule, IonicModule],
	templateUrl: './empty-state.component.html',
	styleUrls: ['./empty-state.component.scss'],
})
export class EmptyStateComponent {
	@Input() icon: string = 'file-tray-outline';
	@Input() title: string = '';
	@Input() message: string = '';
	@Input() actionLabel: string = '';
	@Output() action = new EventEmitter<void>();
}
