import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ChitmonthModalPageRoutingModule } from './chitmonth-modal-routing.module';

import { ChitmonthModalPage } from './chitmonth-modal.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ChitmonthModalPageRoutingModule
  ],
  declarations: [ChitmonthModalPage]
})
export class ChitmonthModalPageModule {}
