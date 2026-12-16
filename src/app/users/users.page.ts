import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, ToastController } from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService, StorageService } from '../shared/services';
import { Contacts } from '@capacitor-community/contacts';

registerLocaleData(enIN);

@Component({
	selector: 'app-users',
	templateUrl: './users.page.html',
	styleUrls: ['./users.page.scss'],
})
export class UsersPage implements OnInit {
	currentUser: any = {};
	c_user: string = '';
	userlist: any = [];
	memberSearchQuery: string = '';
	constructor(
		private router: Router,
		private modalController: ModalController,
		private authenticationService: AuthenticationService,
		public toastController: ToastController,
		private apiService: ApiService,
		private storageService: StorageService
	) {
		this.authenticationService.currentUser.subscribe(
			(x) => (this.currentUser = x)
		);


	}

	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.getUserFunc();
	}

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}

	printContactsData = async () => {
		const result = await Contacts.getContacts({
		  projection: {
			// Specify which fields should be retrieved.
			name: true,
			phones: true,
			postalAddresses: true,
		  },
		});

		for (const contact of result.contacts) {
		  let number = this.removeSpecialCharsExceptNumbers(contact.phones?.[0]?.number || '');
		  //const street = contact.postalAddresses?.[0]?.street;
		  this.userlist.push({mobile: number, name: contact?.['name']?.['display'] });
		}
	  };

	   removeSpecialCharsExceptNumbers=(str:any='')=> {
		return str.replace(/[^0-9]/g, '');
	  }

	cb_getUserFunc = (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.userlist = res['data'];
		}
		//this.printContactsData();
	};

	getUserFunc = () => {
		let _dic = { c_user: this.c_user }; //{'user_id': this.currentUser['user_id'] || ''};
		this.apiService.postmethod('user/getMyUsers', _dic, this.cb_getUserFunc);
	};

	logoutFunc = () => {
		this.authenticationService.logout();
	};

	async checkUserSubscription() {
		if (this.currentUser['subscriptionStatus'] == 'N') {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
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
	}

	async userModal() {
		if (this.currentUser['subscriptionStatus'] == 'N') {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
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

	get filteredUserlist(): any[] {
		const q = (this.memberSearchQuery || '').trim().toLowerCase();
		if (!q) return this.userlist;
		return this.userlist.filter(
			(u: any) => (u['name'] || '').toLowerCase().includes(q) || (u['mobile'] || '').includes(q)
		);
	}

	openCustomer360(p: any) {
		this.router.navigate(['/customer-view'], { queryParams: { id: p['_id'] } });
	}

	async userEditModel(p: any) {
		if (this.currentUser['subscriptionStatus'] == 'N') {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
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
