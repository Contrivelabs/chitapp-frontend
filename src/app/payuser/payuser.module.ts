import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PayuserPageRoutingModule } from './payuser-routing.module';

import { PayuserPage } from './payuser.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PayuserPageRoutingModule
  ],
  declarations: [PayuserPage]
})
export class PayuserPageModule {}
