import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { ChitModalPageRoutingModule } from './chit-modal-routing.module';
import { ChitModalPage } from './chit-modal.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ChitModalPageRoutingModule
  ],
  declarations: [ChitModalPage]
})
export class ChitModalPageModule {}
