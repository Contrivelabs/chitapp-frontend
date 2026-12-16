import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ReceiptVerifyPageRoutingModule } from './receipt-verify-routing.module';
import { ReceiptVerifyPage } from './receipt-verify.page';

@NgModule({
	imports: [CommonModule, IonicModule, ReceiptVerifyPageRoutingModule],
	declarations: [ReceiptVerifyPage],
})
export class ReceiptVerifyPageModule {}
