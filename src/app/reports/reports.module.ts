import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ReportsPageRoutingModule } from './reports-routing.module';
import { ReportsPage } from './reports.page';
import { ReportsHomePage } from './reports-home/reports-home.page';
import { CollectionReportPage } from './collection-report/collection-report.page';
import { OutstandingReportPage } from './outstanding-report/outstanding-report.page';
import { OverdueReportPage } from './overdue-report/overdue-report.page';
import { ChitPerformanceReportPage } from './chit-performance-report/chit-performance-report.page';
import { CustomerReportPage } from './customer-report/customer-report.page';
import { PaymentsReportPage } from './payments-report/payments-report.page';
import { AuctionReportPage } from './auction-report/auction-report.page';
import { AvatarComponent } from '../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';
import { KpiCardComponent } from '../shared/components/kpi-card/kpi-card.component';
import { ReportDateFilterComponent } from '../shared/components/report-date-filter/report-date-filter.component';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		ReportsPageRoutingModule,
		ReactiveFormsModule,
		AvatarComponent,
		EmptyStateComponent,
		KpiCardComponent,
		ReportDateFilterComponent,
	],
	declarations: [
		ReportsPage,
		ReportsHomePage,
		CollectionReportPage,
		OutstandingReportPage,
		OverdueReportPage,
		ChitPerformanceReportPage,
		CustomerReportPage,
		PaymentsReportPage,
		AuctionReportPage,
	],
})
export class ReportsPageModule {}
