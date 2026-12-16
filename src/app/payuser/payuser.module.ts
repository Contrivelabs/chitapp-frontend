import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PayuserPageRoutingModule } from './payuser-routing.module';

import { PayuserPage } from './payuser.page';
import { ProgressRingComponent } from '../shared/components/progress-ring/progress-ring.component';
import { AvatarComponent } from '../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PayuserPageRoutingModule,
    ProgressRingComponent,
    AvatarComponent,
    EmptyStateComponent
  ],
  declarations: [PayuserPage]
})
export class PayuserPageModule {}
