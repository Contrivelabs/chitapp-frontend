import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ReportsPage } from './reports.page';
import { ReportsHomePage } from './reports-home/reports-home.page';
import { CollectionReportPage } from './collection-report/collection-report.page';
import { OutstandingReportPage } from './outstanding-report/outstanding-report.page';
import { OverdueReportPage } from './overdue-report/overdue-report.page';
import { ChitPerformanceReportPage } from './chit-performance-report/chit-performance-report.page';
import { CustomerReportPage } from './customer-report/customer-report.page';
import { PaymentsReportPage } from './payments-report/payments-report.page';
import { AuctionReportPage } from './auction-report/auction-report.page';

// '' is now the new Business Intelligence hub (ReportsHomePage) -- the
// screen reached from the sidebar/tab bar link. The ORIGINAL single-day
// collection report component (ReportsPage) is unchanged and still used
// two ways: as a modal (payuser.page.ts / reports.page.ts's own
// dismissAllModals flow construct it directly via ModalController, which
// never goes through this router at all), and now also as a real named
// route at 'daily' so it has a stable link from the new hub's report grid.
const routes: Routes = [
	{ path: '', component: ReportsHomePage },
	{ path: 'daily', component: ReportsPage },
	{ path: 'collections', component: CollectionReportPage },
	{ path: 'outstanding', component: OutstandingReportPage },
	{ path: 'overdue', component: OverdueReportPage },
	{ path: 'chits', component: ChitPerformanceReportPage },
	{ path: 'customers', component: CustomerReportPage },
	{ path: 'payments', component: PaymentsReportPage },
	{ path: 'auctions', component: AuctionReportPage },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ReportsPageRoutingModule {}
