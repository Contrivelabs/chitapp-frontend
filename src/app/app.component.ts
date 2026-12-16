import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ActionSheetController, AlertController, ModalController, NavParams } from '@ionic/angular';
import { AuthenticationService, ApiService, StorageService, AppPreferencesService } from './shared/services';
import { Storage } from '@ionic/storage-angular';
import { ReportsPage } from './reports/reports.page';

@Component({
	selector: 'app-root',
	templateUrl: 'app.component.html',
	styleUrls: ['app.component.scss'],
	providers: [NavParams]
})
export class AppComponent {
	currentUser:any={};
	showNav: boolean = false;
	showTabbar: boolean = false;
	constructor(
		private router: Router,
		private alertController: AlertController,
		private actionSheetController: ActionSheetController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		private storage: Storage,
		private storageService: StorageService,
		private modalController: ModalController,
		private appPreferencesService: AppPreferencesService,
	) {
		//this.storage.create();
		// Apply the last-picked theme color (Settings > Theme Color) as early as
		// possible so the whole app boots in it, not just pages visited after.
		this.appPreferencesService.applyStoredTheme();
		// Drives the responsive nav shell (bottom tabs / sidebar): hidden on the login/root screens,
		// same screens where the old ion-menu was disabled via menuCtrl.enable(false).
		this.router.events.subscribe((event) => {
			if (event instanceof NavigationEnd) {
				const url = event.urlAfterRedirects || event.url;
				this.showNav = !(url === '/' || url.indexOf('/login') === 0);
				this.showTabbar = this.showNav && url.indexOf('/chit-view') !== 0;
			}
		});
	}

	async ngOnInit() {
		this.authenticationService.currentUser.subscribe(
			(r) => (this.currentUser = r)
		);
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
		});

		if(this.currentUser && Object.keys(this.currentUser).length){
			this.router.navigateByUrl('home');
		}
	}


	reportModal = async ()=>{
    let modal = await this.modalController.create({
			component: ReportsPage,
			cssClass: '',
			componentProps: {
				chitData: {},
				payMonthData: {},
				from: ''
			},
		});
		modal.onDidDismiss().then(() => {
		});
		return await modal.present();
	}

	dismissModal() {
		this.modalController.dismiss();
	}


	logoutFunc = () => {
		this.alertController
			.create({
				cssClass: 'chz-alert',
				header: 'Logout confirmation',
				message: 'Do you want to exit the app?',
				buttons: [
					{
						text: 'Cancel',
						role: 'cancel',
						cssClass: 'secondary',
						handler: (blah) => {},
					},
					{
						text: 'Exit',
						handler: () => {
							this.authenticationService.logout();
						},
					},
				],
			})
			.then((res) => {
				res.present();
			});
	};

	// Relocates the old menu's "License Type / Valid Till" footer + Logout item behind the
	// account entry point in the new nav shell. Still calls the same logoutFunc() above.
	async accountSheet() {
		const isPro = this.currentUser?.subscriptionStatus == 'Y';
		const validTill = this.currentUser?.['edate'];
		const sheet = await this.actionSheetController.create({
			cssClass: 'chz-action-sheet',
			header: isPro ? 'Pro plan' : 'Trial plan',
			subHeader: validTill ? ('Valid till ' + new Date(validTill).toLocaleDateString()) : '',
			buttons: [
				{
					text: 'Logout',
					role: 'destructive',
					handler: () => this.logoutFunc(),
				},
				{
					text: 'Cancel',
					role: 'cancel',
				},
			],
		});
		await sheet.present();
	}
}
