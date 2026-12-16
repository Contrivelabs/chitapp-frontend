import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReceiptVerifyPage } from './receipt-verify.page';

const routes: Routes = [{ path: ':token', component: ReceiptVerifyPage }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ReceiptVerifyPageRoutingModule {}
