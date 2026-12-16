import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PricingPageRoutingModule } from './pricing-routing.module';

import { PricingPage } from './pricing.page';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PricingPageRoutingModule,
    EmptyStateComponent,
  ],
  declarations: [PricingPage]
})
export class PricingPageModule {}
