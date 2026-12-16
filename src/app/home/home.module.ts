import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { HomePageRoutingModule } from './home-routing.module';

import { HomePage } from './home.page';
import { StatusBadgeComponent } from '../shared/components/status-badge/status-badge.component';
import { ProgressRingComponent } from '../shared/components/progress-ring/progress-ring.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';
import { SubscriptionBannerComponent } from '../shared/components/subscription-banner/subscription-banner.component';
import { PlanWidgetComponent } from '../shared/components/plan-widget/plan-widget.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    HomePageRoutingModule,
    StatusBadgeComponent,
    ProgressRingComponent,
    EmptyStateComponent,
    SubscriptionBannerComponent,
    PlanWidgetComponent
  ],
  declarations: [HomePage]
})
export class HomePageModule {}
