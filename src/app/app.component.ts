import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthenticationService, ApiService, StorageService} from './shared/services';
import { Storage } from '@ionic/storage-angular';

@Component({
	selector: 'app-root',
	templateUrl: 'app.component.html',
	styleUrls: ['app.component.scss'],
})
export class AppComponent {
	currentUser:any={};
	constructor(
		private router: Router,
		private alertController: AlertController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		private storage: Storage,
		private storageService: StorageService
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
