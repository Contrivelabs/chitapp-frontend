import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { MyuserModalPageRoutingModule } from './myuser-modal-routing.module';

import { MyuserModalPage } from './myuser-modal.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MyuserModalPageRoutingModule,
    ScrollingModule
  ],
  declarations: [MyuserModalPage]
})
export class MyuserModalPageModule {}
