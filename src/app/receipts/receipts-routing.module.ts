import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReceiptsListPage } from './receipts-list/receipts-list.page';
import { ReceiptDetailPage } from './receipt-detail/receipt-detail.page';

const routes: Routes = [
	{ path: '', component: ReceiptsListPage },
	{ path: ':id', component: ReceiptDetailPage },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ReceiptsPageRoutingModule {}
