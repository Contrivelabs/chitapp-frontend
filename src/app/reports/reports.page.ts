import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, ToastController } from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService } from '../shared/services';

registerLocaleData(enIN);

@Component({
	selector: 'app-reports',
	templateUrl: './reports.page.html',
	styleUrls: ['./reports.page.scss'],
})
export class ReportsPage implements OnInit {
	currentUser: any;
	c_user: string = '';
	userlist: [] = [];
	subscriptionStatus: any;
	subscriptionDate: any;
	subscriptionOver: any;
	constructor(
		private router: Router,
		private modalController: ModalController,
		private authenticationService: AuthenticationService,
		public toastController: ToastController,
		private apiService: ApiService
	) {
		this.authenticationService.currentUser.subscribe(
			(x) => (this.currentUser = x)
		);
	}

	ngOnInit() {
		//this.c_user = this.authenticationService.getUserId() || '';
		//this.subscriptionStatus =
			//this.authenticationService.getSubscriptionStatus();
		//this.subscriptionDate = this.authenticationService.getSubscriptionDate();
		//this.subscriptionOver = this.authenticationService.getSubscriptionOver();
		//this.getUserFunc();
	}

	async presentToast(m:any, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}

	cb_getUserFunc = (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.userlist = res['data'];
		}
		console.log(res);
	};

	getUserFunc = () => {
		let _dic = { c_user: this.c_user }; //{'user_id': this.currentUser['user_id'] || ''};
		console.log('_dic', _dic);
		this.apiService.postmethod('user/getMyUsers', _dic, this.cb_getUserFunc);
	};

	logoutFunc = () => {
		this.authenticationService.logout();
	};

	async checkUserSubscription() {
		if (this.subscriptionStatus == 'N') {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		} else {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Chitz subscription needs renewal. Please contact support to renew for the amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		}
	}

	async userModal() {
		if (this.subscriptionStatus == 'N') {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		} else {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Chitz subscription needs renewal. Please contact support to renew for the amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		}
		let modal = await this.modalController.create({
			component: UserModalPage,
			cssClass: '',
			componentProps: {
				edit: false,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'];
			if (flg) {
				this.getUserFunc();
			}
		});
		return await modal.present();
	}

	async userEditModel(p: any) {
		if (this.subscriptionStatus == 'N') {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		} else {
			if (this.subscriptionOver == 'Y') {
				return this.presentToast(
					'Your Chitz subscription needs renewal. Please contact support to renew for the amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		}
		let modal = await this.modalController.create({
			component: UserModalPage,
			cssClass: '',
			componentProps: {
				edit: true,
				userData: p,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'];
			if (flg) {
				this.getUserFunc();
			}
		});
		return await modal.present();
	}
}
