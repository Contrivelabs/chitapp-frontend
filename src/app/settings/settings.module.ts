import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { SettingsPageRoutingModule } from './settings-routing.module';

import { SettingsPage } from './settings.page';
import { StatusBadgeComponent } from '../shared/components/status-badge/status-badge.component';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		SettingsPageRoutingModule,
		StatusBadgeComponent,
	],
	declarations: [SettingsPage],
})
export class SettingsPageModule {}
