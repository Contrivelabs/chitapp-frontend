import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';

const routes: Routes = [
	{
		path: '',
		redirectTo: 'login',
		pathMatch: 'full',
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
];

@NgModule({
	imports: [
		RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
