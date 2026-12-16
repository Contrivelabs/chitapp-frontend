import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CustomerViewPageRoutingModule } from './customer-view-routing.module';

import { CustomerViewPage } from './customer-view.page';
import { ProgressRingComponent } from '../shared/components/progress-ring/progress-ring.component';
import { AvatarComponent } from '../shared/components/avatar/avatar.component';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		IonicModule,
		CustomerViewPageRoutingModule,
		ProgressRingComponent,
		AvatarComponent,
	],
	declarations: [CustomerViewPage],
})
export class CustomerViewPageModule {}
