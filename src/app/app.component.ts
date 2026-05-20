import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ModalController, NavParams } from '@ionic/angular';
import { AuthenticationService, ApiService, StorageService} from './shared/services';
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
	constructor(
		private router: Router,
		private alertController: AlertController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		private storage: Storage,
		private storageService: StorageService,
		private modalController: ModalController,
	) {
		//this.storage.create();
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
}
