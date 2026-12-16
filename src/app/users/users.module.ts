import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { UsersPageRoutingModule } from './users-routing.module';
import { UsersPage } from './users.page';
import { AvatarComponent } from '../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		UsersPageRoutingModule,
		ReactiveFormsModule,
		AvatarComponent,
		EmptyStateComponent,
	],
	declarations: [UsersPage],
})
export class UsersPageModule {}
