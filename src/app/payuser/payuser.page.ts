import { Component, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';
import { NavParams } from '@ionic/angular';
import { MessagePage } from '../message/message.page';

@Component({
	selector: 'app-payuser',
	templateUrl: './payuser.page.html',
	styleUrls: ['./payuser.page.scss'],
})
export class PayuserPage implements OnInit {
	currentUser: any;
	c_user: string = '';
	cgiCalled: boolean = false;
	tabId: string = 'all';
	public chitData = this.navParams.get('chitData');
	public userList = this.navParams.get('userList');
	payMonthData: any = this.navParams.get('payMonthData');
	fulluserlist: any = this.navParams.get('userList');
	constructor(
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		private navParams: NavParams,
		public toastController: ToastController,
		private storageService: StorageService
	) {
		this.authenticationService.currentUser.subscribe(
			(x) => (this.currentUser = x)
		);
	}

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}
	paid_users_dic:any = {};
	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		var _list:any = [];
		var _olist:any = [...this.fulluserlist];
		let paid_users: any = this.payMonthData['paid_users'] || [];
		paid_users.forEach((k:any)=>{
			this.paid_users_dic[k]=1;
		})
		for (const f of _olist) {
			_list.push(f);
		}
		this.userList = _list;
	}

	dismissModal() {
		this.modalController.dismiss(this.cgiCalled);
	}
	segmentChanged(ev: any) {
		this.userList = [];
		this.tabId = ev.currentTarget.value;
		var _list = [];
		var _olist = [...this.fulluserlist];
		if (this.tabId == 'all') {
			for (const f of _olist) {
				_list.push(f);
			}
			this.userList = _list;
		} else if (this.tabId == 'paid') {
			let paid_users = this.payMonthData['paid_users'];
			for (const f of _olist) {
				if (f['_id'] in this.paid_users_dic) {
					_list.push(f);
				}
			}
			this.userList = _list;
		} else {
			let paid_users = this.payMonthData['paid_users'];
			for (const f of _olist) {
				if (!(f['_id'] in this.paid_users_dic)) {
					_list.push(f);
				}
			}
			this.userList = _list;
		}
	}

	userTglFunc(f:any) {
		var _dic:any = {};
		_dic['user_id'] = this.c_user;
		_dic['chit_id'] = this.payMonthData['chit_id'];
		_dic['chit_month_id'] = this.payMonthData['_id'];
		_dic['paid'] = 'N';
		_dic['paid_user'] = f['_id'];
		if(!(f['_id'] in this.paid_users_dic)){
			_dic['paid'] = 'Y';
		}
		this.apiService.postmethod('pay/userpay', _dic, (res:any) => {
			if ('message' in res && res['message'] == 'done') {
				this.cgiCalled = true;
				if(!(f['_id'] in this.paid_users_dic)){
					this.paid_users_dic[f['_id']] = 1;
				}else{
					delete this.paid_users_dic[f['_id']];
				}
				console.log(this.payMonthData, this.paid_users_dic)
			} else {
			}
		});
	}

	async messageModal() {
		let modal = await this.modalController.create({
			component: MessagePage,
			cssClass: '',
			componentProps: {
				chitData: this.chitData,
				payMonthData: this.payMonthData,
				userList: [...this.userList],
			},
		});
		modal.onDidDismiss().then((data) => {
			this.cgiCalled = true;
		});
		return await modal.present();
	}
}
