import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';
import { NavParams } from '@ionic/angular';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { IonLoaderService } from '../shared/services';
import { Storage } from '@ionic/storage-angular';
@Component({
	selector: 'app-message',
	templateUrl: './message.page.html',
	styleUrls: ['./message.page.scss'],
})
export class MessagePage implements OnInit {
	currentUser: any;
	c_user: string = '';
	cgiCalled: boolean = false;
	tabId: string = 'all';
	messageContent: string='';
	datePipeString: string='';
	userList:any=[];
	userListDic:any={};
	public chitData = this.navParams.get('chitData');
	public userListOrg = this.navParams.get('userList');
	payMonthData: any = this.navParams.get('payMonthData');
	constructor(
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		private navParams: NavParams,
		public toastController: ToastController,
		private datePipe: DatePipe,
		private currencyPipe: CurrencyPipe,
		private ionLoaderService: IonLoaderService,
		private storageService: StorageService,
		private storage: Storage
	) {
		this.authenticationService.currentUser.subscribe(
			(r) => (this.currentUser = r)
		);
	}

	@ViewChild('myInput')
	myInput!: ElementRef;

	resize() {
		this.myInput.nativeElement.style.height =
			this.myInput.nativeElement.scrollHeight + 'px';
	}

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}
	dismissModal() {
		this.modalController.dismiss();
	}

	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.userList = [];
		this.userListDic={};
		for(const a of this.payMonthData['payment_list'] || []){
			if(a['paid_user'] in this.userListDic){
				let pdic:any= this.userListDic[a['paid_user']];
				let ba = (this.payMonthData['chit_pay_amout']*(pdic['no']+1)) - (pdic['paid']+ a['amount_paid']);
				this.userListDic[a['paid_user']] = {paid: pdic['paid']+ a['amount_paid'], no: pdic['no']+1, balanceAmount: ba<0?0:ba};
			}else{
				let ba = this.payMonthData['chit_pay_amout'] - a['amount_paid'];
				this.userListDic[a['paid_user']] = {paid: a['amount_paid'], no: 1, balanceAmount: ba<0?0:ba};
			}
		}

		for(const a of this.userListOrg){
			console.log(a);
			if(a['_id'] in this.userListDic){
				if(this.userListDic[a['_id']]['no']<a['no']){
					let pdic:any = this.userListDic[a['_id']];
					this.userListDic[a['_id']]['no'] = pdic['no']+1;
					this.userListDic[a['_id']]['balanceAmount'] = pdic['balanceAmount']+this.payMonthData['chit_pay_amout'];
				}
			}else{
				this.userListDic[a['_id']] = {paid: 0, no: 1, balanceAmount: this.payMonthData['chit_pay_amout']};
			}
			this.userListDic[a['_id']]['mobile'] = a['mobile'];
			this.userListDic[a['_id']]['name'] = a['name'];
		}

		this.userList = Object.values(this.userListDic).filter((a:any)=> {return a['balanceAmount']>0;});
		console.log('userList', this.userList, this.userListDic, this.payMonthData);
		this.datePipeString = this.datePipe.transform(
			this.payMonthData['auction_time'] || this.payMonthData['c_time'],
			'dd-MM-yyyy'
		) || '';
		/*var dueDate = Number(this.datePipeString) + 5;
		var dueMonth = this.datePipe.transform(Date.now(), 'MM');
		var dueYear = new Date().getFullYear();
		console.log(dueDate, dueMonth, dueYear);*/
		this.messageContent = `Your chit amount of [Amount due] is due from ${this.datePipeString}. Please make the payment. Thank you!
		
Group: ${this.chitData['name']}
Chit Value: ${this.currencyPipe.transform(
			this.chitData['chit_amount'],
			'INR ',
			'code',
			'.0',
			'en-IN'
		)}`;

		
		//Auction Date: ${this.datePipeString} of every month

		//Your chit amount of INR {#var#} is due from {#var#}. Please make the payment. Thank you! Group: {#var#} Chit Value: {#var#}
	}

	removeUser(id: any) {
		console.log(id);
		this.userList.splice(id, 1);
	}

	sendMessage() {
		console.log(this.messageContent);
		if (this.messageContent == '') {
			return this.presentToast('Message cannot be empty.', 2000, 'warning');
		}
		if (!this.userList.length) {
			return this.presentToast('Please select users.', 2000, 'warning');
		}
		var _dic:any = {};
		var mobileList = [];
		for (const a of this.userList) {
			mobileList.push({mobile: Number(a['mobile']), messageContent:[this.currencyPipe.transform(
				a['balanceAmount'],
				'INR ',
				'code',
				'.0',
				'en-IN'
			), this.datePipeString, this.chitData['name'], this.currencyPipe.transform(
						this.chitData['chit_amount'],
						'INR ',
						'code',
						'.0',
						'en-IN'
					)].join('|')});
		}
		_dic['mobileList'] = mobileList;
		_dic['messageContent'] = [this.currencyPipe.transform(
			this.payMonthData['chit_pay_amout'],
			'INR ',
			'code',
			'.0',
			'en-IN'
		), this.datePipeString, this.chitData['name'], this.currencyPipe.transform(
					this.chitData['chit_amount'],
					'INR ',
					'code',
					'.0',
					'en-IN'
				)].join('|');
				_dic['plan'] = this.currentUser['plan'] || 'trail';
				if(_dic['plan']=='trail'){
					_dic['smsCount'] = this.currentUser['smsCount'] || 20;
					_dic['smsSentCount'] = this.currentUser['smsSentCount'] || 0;
				}else{
					_dic['smsSentCount'] = this.payMonthData['smsSentCount'] || 0;
				}
				_dic['user_id'] = this.currentUser['user_id'];
				_dic['chit_month_id'] = this.payMonthData['_id'];
				
		console.log(_dic);
		//return;
		this.apiService.postmethod('pay/sendmessage', _dic, this.cb_sendMessage);
		return;
	}

	cb_sendMessage = async (res:any) => {
		this.ionLoaderService.dismissLoader();
		if ('message' in res) {
			if(res['message']=='done'){
			this.presentToast(res['text'], 2000, 'success');
			if(this.currentUser['plan']=='trail'){
				this.currentUser['smsSentCount'] = res['smsSentCount'];
				await this.storage?.set('currentUser', this.currentUser);
			}else{
				this.payMonthData['smsSentCount'] = res['smsSentCount'];
			}
			this.dismissModal();
			}else{
				this.presentToast(res['text'], 8000, 'warning');
			}
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};
}
