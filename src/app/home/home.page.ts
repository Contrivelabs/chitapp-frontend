import { Component, OnInit,Optional } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalController, ToastController, NavController, MenuController, IonRouterOutlet, Platform} from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
//import { Observable, Subject, Subscription } from 'rxjs';
import { ChitModalPage } from '../chit-modal/chit-modal.page';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService, StorageService } from '../shared/services';
import { App } from '@capacitor/app';
import { AlertController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';

registerLocaleData(enIN);

@Component({
	selector: 'app-home',
	templateUrl: './home.page.html',
	styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
	
	currentUser: any={};
	chitlist: [] = [];
	c_user: string = '';
	constructor(
		private router: Router,
		private route: ActivatedRoute,
		public navCtrl: NavController,
		private modalController: ModalController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		public toastController: ToastController,
		public menuCtrl: MenuController,
		private storageService: StorageService,
		private platform: Platform,
		private alertController:AlertController,
		  private ionRouterOutlet: IonRouterOutlet,
			private storage: Storage

	) {
		this.authenticationService.currentUser.subscribe(
			(r) => (this.currentUser = r)
		);

		this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});

		route.params.subscribe((val) => {
			console.log('ROUTER CHANGE HOME', val);
			//this.getChitFunc();
		});

		this.platform.backButton.subscribeWithPriority(0, () => {
			if (this.router.url === '/home') {
			this.alertController
			.create({
				header: 'Exit confirmation',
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
							App.exitApp();
						},
					},
				],
			})
			.then((res) => {
				res.present();
			});
		} else if(this.router.url === '/login' || this.router.url === '/'){
			App.exitApp();
		}else if (this.ionRouterOutlet && this.ionRouterOutlet.canGoBack()) {
			this.ionRouterOutlet.pop();
		}
		});
	}

	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});

		//this.getChitFunc();
	}

	ionViewWillEnter() {
		this.menuCtrl.enable(true);
		console.log('ionViewWillEnter');
	}
	ionViewDidLoad() {
		console.log('ionViewDidLoad');
	}
	ionViewWillLeave() {
		console.log('ionViewWillLeave');
	}
	ionViewDidLeave() {
		console.log('ionViewDidLeave');
	}
	ionViewWillUnload() {
		console.log('ionViewWillUnload');
	}
	async ionViewDidEnter() {
		console.log('ionViewDidEnter');
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
			this.getChitFunc();
		});
	}

	onPageWillEnter() {
		this.getChitFunc();
	}

	cb_getChitFunc = async (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.chitlist = res['data'];
			await this.storage?.set('currentUser', res['currentUser']);
		}
		console.log(res);
	};

	getChitFunc = () => {
		let _dic = { c_user: this.c_user }; //"612b0c83ea542a8cc12a90c2" }; //{'user_id': this.currentUser['user_id'] || ''};
		console.log('_dic', _dic);
		this.apiService.postmethod('chit/all', _dic, this.cb_getChitFunc);
	};

	logoutFunc = () => {
		this.authenticationService.logout();
		/*this.router
			.navigateByUrl('/', { skipLocationChange: true, replaceUrl: true })
			.then(() => {
				this.router.navigate(['/login']);
			});*/
	};

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}

	async chitModal() {
		var mychitcount = 0;
		for (const a of this.chitlist) {
			if (a['c_user'] == this.c_user) {
				mychitcount = mychitcount + 1;
			}
		}
		var today = new Date();
		if (this.currentUser['subscriptionStatus'] == 'N') {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
			if (this.currentUser['chitCount'] <= mychitcount) {
				return this.presentToast(
					'You are using Trial version of Chitz. Group limit has reached. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		} else {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Chitz subscription needs renewal. Please contact support to renew for the amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		}
		let modal = await this.modalController.create({
			component: ChitModalPage,
			cssClass: '',
		});
		modal.onDidDismiss().then((data) => {
			console.log('CLOSED CHIT POP', data);
			let flg = data['data'];
			if (flg) {
				this.getChitFunc();
			}
		});
		return await modal.present();
	}

	async userModal() {
		let modal = await this.modalController.create({
			component: UserModalPage,
			cssClass: '',
		});
		return await modal.present();
	}
}
