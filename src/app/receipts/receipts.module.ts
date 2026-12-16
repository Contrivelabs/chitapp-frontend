import { NgModule } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ReceiptsPageRoutingModule } from './receipts-routing.module';
import { ReceiptsListPage } from './receipts-list/receipts-list.page';
import { ReceiptDetailPage } from './receipt-detail/receipt-detail.page';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, ReceiptsPageRoutingModule, EmptyStateComponent],
	declarations: [ReceiptsListPage, ReceiptDetailPage],
	providers: [DatePipe, CurrencyPipe],
})
export class ReceiptsPageModule {}
