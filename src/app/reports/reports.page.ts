import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, ToastController } from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService, StorageService } from '../shared/services';

registerLocaleData(enIN);

@Component({
	selector: 'app-reports',
	templateUrl: './reports.page.html',
	styleUrls: ['./reports.page.scss'],
})
export class ReportsPage implements OnInit {
	currentUser: any;
	c_user: string = '';
	reportsData: [] = [];
	subscriptionStatus: any;
	subscriptionDate: any;
	subscriptionOver: any;
	selectedDate:any;
	gridData:any=[];
	totalCollections:number = 0;
	userDic:any={};
	chitCollectionData:any =[];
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
		await this.storageService.get(('currentUser')).then((val:any)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.selectedDate = new Date().toISOString();
		this.getReportFunc();
	}

	async presentToast(m:any, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}
	
	cb_getReportFunc = (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.reportsData = res['data'];
			for(const a of res['udata']){
				this.userDic[a['_id']] = a;
			}
			this.dateChangeFunc();
		}
		console.log(res);
	};

	getReportFunc = () => {
		let _dic = { c_user: this.c_user }; //{'user_id': this.currentUser['user_id'] || ''};
		console.log('_dic', _dic);
		this.apiService.postmethod('chit/report', _dic, this.cb_getReportFunc);
	};

	logoutFunc = () => {
		this.authenticationService.logout();
	};

	async dateChangeFunc(){
	console.log('selectedDate', this.selectedDate, this.reportsData);
	this.gridData = [];
	this.totalCollections = 0;
	var temDic: any ={};
	 for(const chit of this.reportsData){
		 for(const month of [...chit['pay_mgmt']]){
			if('payment_list' in month && month['payment_list']){
				for(const user of [...month['payment_list']]){
					if('amount_list' in user && user['amount_list']){
					for(let pay of [...user['amount_list']]){
						let npay:any={};
						npay = pay;
						var fullpaymentDate:any = pay['payment_date'];
						var paymentDate:any = new Date(fullpaymentDate).setHours(0,0,0,0);
						var selectedDate:any = new Date(this.selectedDate).setHours(0,0,0,0);
						if(paymentDate==selectedDate){
							npay['chit_name'] = chit['name'];
							npay['chit_no'] = month['chit_no'];
							npay['pay_user'] = user['paid_user'];
							npay['pay_user_name'] =  '';
							npay['pay_user_no'] = user['no'];
							npay['auction_time'] = month['auction_time'];
							if(user['paid_user'] in this.userDic){
								if('name' in this.userDic[user['paid_user']] && this.userDic[user['paid_user']]['name']!='')
									npay['pay_user_name'] = this.userDic[user['paid_user']]['name'];
								else
								npay['pay_user_name'] = this.userDic[user['paid_user']]['mobile'];
							}
							if(!(chit['_id'] in temDic)){
								temDic[chit['_id']] = {total : 0, _id: chit['_id']};
								temDic[chit['_id']]['chit_name'] = chit['name'];
								temDic[chit['_id']]['months'] = [];
							}
							temDic[chit['_id']]['months'].push(npay);
							temDic[chit['_id']]['total'] = npay['amount'] + temDic[chit['_id']]['total'];
							this.gridData.push(npay);
							this.totalCollections = this.totalCollections + npay['amount'];
						}
					}
				}
				}
			}
			}
		}
		console.log(this.gridData, temDic);
		this.chitCollectionData = Object.values(temDic);
	}

}
