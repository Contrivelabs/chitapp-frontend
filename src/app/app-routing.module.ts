import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';

const routes: Routes = [
	{
		path: '',
		redirectTo: 'splash',
		pathMatch: 'full',
	},
	{
		path: 'splash',
		loadChildren: () =>
			import('./splash/splash.module').then((m) => m.SplashPageModule),
	},
	{
		path: 'login',
		loadChildren: () =>
			import('./login/login.module').then((m) => m.LoginPageModule),
	},
	{
		path: 'home',
		loadChildren: () =>
			import('./home/home.module').then((m) => m.HomePageModule),
			canActivate:[AuthGuard]
	},
	{
		path: 'chit-modal',
		loadChildren: () =>
			import('./chit-modal/chit-modal.module').then(
				(m) => m.ChitModalPageModule
			),
	},
	{
		path: 'user-modal',
		loadChildren: () =>
			import('./user-modal/user-modal.module').then(
				(m) => m.UserModalPageModule
			),
	},
	{
		path: 'chit-view',
		loadChildren: () =>
			import('./chit-view/chit-view.module').then((m) => m.ChitViewPageModule),
	},
	{
		path: 'chitmonth-modal',
		loadChildren: () =>
			import('./chitmonth-modal/chitmonth-modal.module').then(
				(m) => m.ChitmonthModalPageModule
			),
	},
	{
		path: 'users',
		loadChildren: () =>
			import('./users/users.module').then((m) => m.UsersPageModule),
	},
	{
		path: 'myuser-modal',
		loadChildren: () =>
			import('./myuser-modal/myuser-modal.module').then(
				(m) => m.MyuserModalPageModule
			),
	},
  {
    path: 'payuser',
    loadChildren: () => import('./payuser/payuser.module').then( m => m.PayuserPageModule)
  },
  {
    path: 'message',
    loadChildren: () => import('./message/message.module').then( m => m.MessagePageModule)
  },
	{
		path: 'paymodal',
		loadChildren: ()=> import('./pay-modal/pay-modal.module').then(m=>m.PayModalPageModule)
	},{
		path: 'reports',
		loadChildren: () =>
			import('./reports/reports.module').then((m) => m.ReportsPageModule),
	},
	{
		path: 'settings',
		loadChildren: () =>
			import('./settings/settings.module').then((m) => m.SettingsPageModule),
		canActivate: [AuthGuard],
	},
	{
		path: 'onboarding-modal',
		loadChildren: () =>
			import('./onboarding-modal/onboarding-modal.module').then(
				(m) => m.OnboardingModalPageModule
			),
	},
	{
		path: 'pricing',
		loadChildren: () =>
			import('./pricing/pricing.module').then((m) => m.PricingPageModule),
		canActivate: [AuthGuard],
	},
	{
		path: 'subscription',
		loadChildren: () =>
			import('./subscription/subscription.module').then(
				(m) => m.SubscriptionPageModule
			),
		canActivate: [AuthGuard],
	},
	{
		path: 'customer-view',
		loadChildren: () =>
			import('./customer-view/customer-view.module').then(
				(m) => m.CustomerViewPageModule
			),
		canActivate: [AuthGuard],
	},
	{
		path: 'receipts',
		loadChildren: () =>
			import('./receipts/receipts.module').then((m) => m.ReceiptsPageModule),
		canActivate: [AuthGuard],
	},
	{
		path: 'calculator',
		loadChildren: () =>
			import('./calculator/calculator.module').then((m) => m.CalculatorPageModule),
		canActivate: [AuthGuard],
	},
	{
		// Public, unauthenticated verification target for a receipt's QR code
		// (spec item 10) -- deliberately NOT behind AuthGuard, unlike every
		// other route above: whoever scans the QR has no Chitz session.
		path: 'receipt/verify',
		loadChildren: () =>
			import('./receipts/receipt-verify/receipt-verify.module').then(
				(m) => m.ReceiptVerifyPageModule
			),
	},
];

@NgModule({
	imports: [
		RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
