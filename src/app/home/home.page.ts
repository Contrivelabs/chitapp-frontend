import { Component, OnInit,Optional } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalController, ToastController, NavController, MenuController, IonRouterOutlet, Platform} from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
//import { Observable, Subject, Subscription } from 'rxjs';
import { ChitModalPage } from '../chit-modal/chit-modal.page';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService, StorageService, SubscriptionService, EffectivePlan, PlanUsage } from '../shared/services';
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
	subPlan: EffectivePlan | null = null;
	subUsage: PlanUsage | null = null;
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
		private subscriptionService: SubscriptionService,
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
			//console.log('ROUTER CHANGE HOME', val);
			//this.getChitFunc();
		});

		this.platform.backButton.subscribeWithPriority(0, () => {
			if (this.router.url === '/home') {
			this.alertController
			.create({
				cssClass: 'chz-alert',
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
		this.loadSubscriptionSummary();
	}

	ionViewWillEnter() {
		this.menuCtrl.enable(true);
		//console.log('ionViewWillEnter');
	}
	ionViewDidLoad() {
		//console.log('ionViewDidLoad');
	}
	ionViewWillLeave() {
		//console.log('ionViewWillLeave');
	}
	ionViewDidLeave() {
		//console.log('ionViewDidLeave');
	}
	ionViewWillUnload() {
		//console.log('ionViewWillUnload');
	}
	async ionViewDidEnter() {
		//console.log('ionViewDidEnter');
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
			this.getChitFunc();
		});
		this.loadSubscriptionSummary();
	}

	onPageWillEnter() {
		this.getChitFunc();
	}

	cb_getChitFunc = async (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.chitlist = res['data'];
			// Merge onto the existing stored user rather than overwriting it --
			// this endpoint's currentUser payload predates fields like `token`
			// (added at login for the new subscription APIs) and doesn't include
			// them, so a plain overwrite here was silently deleting the token
			// moments after every login, breaking any authenticated call made
			// after the first screen load (and on every reload thereafter).
			await this.authenticationService.updateCurrentUser(res['currentUser']);
		}
	};

	getChitFunc = () => {
		let _dic = { c_user: this.c_user }; //"612b0c83ea542a8cc12a90c2" }; //{'user_id': this.currentUser['user_id'] || ''};
		this.apiService.postmethod('chit/all', _dic, this.cb_getChitFunc);
	};

	// Best-effort: silently leaves subPlan/subUsage null (banner/widget just
	// don't render) if there's no token yet (legacy session that hasn't
	// logged in since this feature shipped) or the call fails for any reason.
	loadSubscriptionSummary = () => {
		this.subscriptionService.getUsage((res: any) => {
			if (res && 'message' in res && res['message'] === 'done' && res['data']) {
				this.subPlan = res['data']['plan'];
				this.subUsage = res['data']['usage'];
			} else {
				this.subPlan = null;
				this.subUsage = null;
			}
		});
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

	// --- Added for dashboard redesign: read-only, derived from data already on this page ---
	get myChitsCount(): number {
		return (this.chitlist || []).filter((c: any) => c['c_user'] == this.c_user).length;
	}

	get totalMembersAcrossChits(): number {
		return (this.chitlist || []).reduce((sum: number, c: any) => sum + (Number(c['total_users']) || 0), 0);
	}

	chitStatus(c: any): 'paid' | 'partial' | 'due' {
		const done = Number(c['done_chit']) || 0;
		const total = Number(c['total_month']) || 0;
		if (total > 0 && done >= total) return 'paid';
		if (done > 0) return 'partial';
		return 'due';
	}

	get greeting(): string {
		const h = new Date().getHours();
		if (h < 12) return 'morning';
		if (h < 17) return 'afternoon';
		return 'evening';
	}
}
