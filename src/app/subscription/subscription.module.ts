import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SubscriptionPageRoutingModule } from './subscription-routing.module';

import { SubscriptionPage } from './subscription.page';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SubscriptionPageRoutingModule,
    EmptyStateComponent,
  ],
  declarations: [SubscriptionPage]
})
export class SubscriptionPageModule {}
