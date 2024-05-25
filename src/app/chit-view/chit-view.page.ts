import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import { ModalController } from '@ionic/angular';
import enIN from '@angular/common/locales/en-IN';
import { ToastController } from '@ionic/angular';
import { AuthenticationService, ApiService, StorageService } from '../shared/services';
import { ChitmonthModalPage } from '../chitmonth-modal/chitmonth-modal.page';
import { MyuserModalPage } from '../myuser-modal/myuser-modal.page';
import { PayuserPage } from '../payuser/payuser.page';
import { ChitModalPage } from '../chit-modal/chit-modal.page';
import { AlertController } from '@ionic/angular';
import { Chart } from "chart.js";


registerLocaleData(enIN);

@Component({
	selector: 'app-chit-view',
	templateUrl: './chit-view.page.html',
	styleUrls: ['./chit-view.page.scss'],
})
export class ChitViewPage implements OnInit {
	currentUser: any={};
	c_user: string = '';
	chitId: string = '';
	paramsObj: any = {};
	chitDataObj: any = {};
	payL: any[] = [];
	userList: any[] = [];
	userListMap:any = {};
	tabId: string = 'months';
	payD: any = {};
	payDCount:any={};
	constructor(
		private route: ActivatedRoute,
		public toastController: ToastController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		private modalController: ModalController,
		private alertController: AlertController,
		private storageService: StorageService,
		private router: Router
	) {
		this.authenticationService.currentUser.subscribe(
			(r) => (this.currentUser = r)
		);

		
	}

	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.tabId = 'months';
		this.route.queryParamMap.subscribe((params) => {
			console.log(params);
			this.paramsObj = { ...params.keys, ...params };
			console.log(this.paramsObj);
			this.chitId = this.paramsObj['params']['id'];
			this.tabId = 'months';
			this.get_chit_data();
		});
	}

	getPayData() {
		let _dic:any = {};
		this.payD = {};
		this.payDCount={};
		this.payL = [];
		_dic['chit_id'] = this.chitDataObj['_id'];
		this.apiService.postmethod('pay/getpays', _dic, this.cb_getPayData);
	}

	cb_getPayData = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.payL = res['data'];
			for (const f of this.payL) {
				this.payD[f['chit_taken_user']] = f;
				this.payDCount[f['chit_taken_user']] = this.payDCount[f['chit_taken_user']] + 1 || 1;
			}
		}
	};

	get_chit_data() {
		let _dic:any = {};
		_dic['user_id'] = this.c_user;
		_dic['chit_id'] = this.chitId;
		this.apiService.postmethod('chit/getone', _dic, this.cb_get_chit_data);
	}

	cb_get_chit_data = (res:any) => {
		this.chitDataObj = [];
		this.userList = [];
		this.userListMap = {};
		if ('message' in res && res['message'] == 'done') {
			this.chitDataObj = res['data'];
			for(const a of res['udata']){
				this.userListMap[a['_id']] = a;
			}
			this.userList = res['udata'];
			this.getPayData();
		}
	};

	segmentChanged(ev: any) {
		this.tabId = ev.currentTarget.value;
	}

	plusModal() {
		if (this.currentUser['subscriptionStatus'] == 'N') {
			if (this.currentUser['subscriptionOver'] == 'Y') {
				return this.presentToast(
					'Your Trial version of Chitz has expired. Please contact support to renew subscription for an amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		} else {
			if (this.currentUser['subscriptionOver']  == 'Y') {
				return this.presentToast(
					'Your Chitz subscription needs renewal. Please contact support to renew for the amazing Chitz experience!',
					5000,
					'warning'
				);
			}
		}
		if (this.tabId == 'months') {
			this.chitModal();
		} else {
			this.myUserModal();
		}
		return;
	}

	async chitModal() {
		var _nuserlist = [];
		for (const f of this.userList) {
			if (!(f['_id'] in this.payD) || this.chitDataObj['chit_users_dic'][f['_id']]!=this.payDCount[f['_id']]) {
				_nuserlist.push(f);
			}
		}
		console.log(this.chitDataObj, _nuserlist, this.payD, this.payDCount)
		let modal = await this.modalController.create({
			component: ChitmonthModalPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitDataObj,
				userList: _nuserlist,
				totalChit: this.payL.length,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'];
			if (flg) {
				this.get_chit_data();
			}
		});
		return await modal.present();
	}

	async myUserModal() {
		let modal = await this.modalController.create({
			component: MyuserModalPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitDataObj,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'] || '';
			this.get_chit_data();
			if (flg) {
				
			}
		});
		return await modal.present();
	}

	async payUserModal(p: any) {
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
		if (this.chitDataObj['c_user'] != this.c_user) {
			return;
		}
		console.log(p, 'p');
		let modal = await this.modalController.create({
			component: PayuserPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitDataObj,
				userList: this.userList,
				payMonthData: p,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'];
			//if (flg) {
				this.get_chit_data();
			//}
		});
		return await modal.present();
	}

	removeUserFromChit =async (id: any)=> {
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

		const alert = await this.alertController.create({
			header: 'Are you sure you want to remove member from this chit?',
			buttons: [
			  {
				text: 'Cancel',
				role: 'cancel',
				handler: () => {
				  
				},
			  },
			  {
				text: 'OK',
				role: 'confirm',
				handler: () => {
					console.log(id);
					let _dic:any = {};
					_dic['chit_user_id'] = id;
					_dic['chit_id'] = this.chitId;
					this.apiService.postmethod(
						'chit/removeUser',
						_dic,
						this.cb_removeUserFromChit
					);
					return;
				},
			  },
			],
		  }
		  );
	  
		  await alert.present();
	  
		  const { role } = await alert.onDidDismiss();

		
	}

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}

	cb_removeUserFromChit = (res: any) => {
		console.log(res);
		if ('message' in res && 'data' in res) {
			this.presentToast(
				'This member has taken a chit and cannot be deleted.',
				2000,
				'warning'
			);
		} else if ('message' in res && res['message'] == 'done') {
			this.presentToast(res['text'], 2000, 'success');
			this.get_chit_data();
		}
	};

	async chitPageModal() {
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
			component: ChitModalPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitDataObj,
				editFlg: true,
			},
		});
		modal.onDidDismiss().then((data) => {
			console.log('CLOSED CHIT POP', data);
			let flg = data['data'];
			if (flg) {
				this.get_chit_data();
			}
		});
		return await modal.present();
	}

	async chitEditModel(p: any) {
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

		var _nuserlist = [];
		for (const f of this.userList) {
			if (!(f['_id'] in this.payD) || p['chit_taken_user'] == f['_id'] || this.chitDataObj['chit_users_dic'][f['_id']]!=this.payDCount[f['_id']]) {
				_nuserlist.push(f);
			}
		}
		let modal = await this.modalController.create({
			component: ChitmonthModalPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitDataObj,
				userList: _nuserlist,
				totalChit: this.payL.length,
				edit: true,
				monthData: p,
			},
		});
		modal.onDidDismiss().then((data) => {
			let flg = data['data'];
			if (flg) {
				this.get_chit_data();
			}
		});
		return await modal.present();
	}

	sum = (items:any, prop:any)=>{
    return items.reduce( function(a:any, b:any){
        return Number(a) + Number(b[prop]);
    }, 0);
};


	parcentageCheck(p:any={}){
		var num:number=0;
		var amountPaid = 0;
		var className = '';
		for(const a of p['payment_list'] || []){
			if('amount_paid' in a && !isNaN(a['amount_paid'])){
				amountPaid = amountPaid + Number(a['amount_paid']);
			}
		}
		num=Number((amountPaid/Number(p['chit_taken_amount']))*100);
		if(this.chitDataObj['c_user']==this.c_user){
			if(num >= 100){
				className = 'm_grn';
			}else if(num>0){
				className = 'm_org';
			}
		}
		return [`${num} ${100-num}`, className];
	}

	totalUserCount(){
		let num:any=0;
		if('chit_users_dic' in this.chitDataObj && Object.keys(this.chitDataObj['chit_users_dic'])){
			num = Object.values(this.chitDataObj['chit_users_dic']).reduce((partialSum:any, a) => partialSum + a, 0);
		}
		return num;
	}

	addUserToChit(cid:any, uid:any){
		console.log(cid, uid, this.chitDataObj['chit_users_dic']);
		let _dic:any = {};
					_dic['add_user'] = uid;
					_dic['chit_id'] = this.chitId;
					_dic['add_user_count'] = this.chitDataObj['chit_users_dic'][uid] + 1 || 1;
					this.apiService.postmethod(
						'chit/updateSameUser',
						_dic,
						this.cb_addUserToChit
					);
	}

	removeUserFromChitCount(cid:any, uid:any){

		if(this.payDCount[uid]>=this.chitDataObj['chit_users_dic'][uid]){
			this.presentToast(
				'This member has taken a chit and cannot be removed.',
				2000,
				'warning'
			);
			return;
		}
		console.log(cid, uid, this.chitDataObj['chit_users_dic']);
		let _dic:any = {};
		_dic['add_user'] = uid;
		_dic['chit_id'] = this.chitId;
		_dic['add_user_count'] = this.chitDataObj['chit_users_dic'][uid] - 1 || 0;
		if(!_dic['add_user_count']){
			this.removeUserFromChit(uid);
			return;
		}
		this.apiService.postmethod(
			'chit/updateSameUser',
			_dic,
			this.cb_addUserToChit
		);
	}

	cb_addUserToChit = (res: any) => {
		console.log(res);
if ('message' in res && res['message'] == 'done') {
			this.presentToast(res['text'], 2000, 'success');
			this.get_chit_data();
		}
	};

	chitDelete(){
		this.alertController
		.create({
			header: 'Delete group',
			message: 'Are you sure you want to delete this group permanently?',
			buttons: [
				{
					text: 'Cancel',
					role: 'cancel',
					cssClass: 'secondary',
					handler: (blah) => {},
				},
				{
					text: 'Yes',
					handler: () => {
						console.log('CALLED DELETED');
						let _dic:any = {};
						_dic['chit_id'] = this.chitId;
						this.apiService.postmethod(
							'chit/deleteChit',
							_dic,
							this.cb_deleteChit
						);
					},
				},
			],
		})
		.then((res) => {
			res.present();
		});
	}


	cb_deleteChit = (res: any) => {
		console.log(res);
		if ('message' in res && res['message'] == 'done') {
				this.presentToast(res['text'], 2000, 'success');
				this.router.navigateByUrl('/home');
			}
		};
}
