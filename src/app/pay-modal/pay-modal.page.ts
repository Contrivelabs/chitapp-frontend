import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, NavParams, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Platform } from '@ionic/angular';
import {
	FormBuilder,
	FormGroup,
	FormControl,
	Validators,
} from '@angular/forms';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';

@Component({
	selector: 'app-pay-modal',
	templateUrl: './pay-modal.page.html',
	styleUrls: ['./pay-modal.page.scss'],
})
export class PayModalPage implements OnInit {
	currentUser: any={};
	c_user: string = '';
	paymentUser: FormGroup = new FormGroup({});
	chitData: any = this.navParams.get('chitData') || {};
	payMonthData: any = this.navParams.get('payMonthData') || {};
	memberDetails:any=this.navParams.get('memberDetails') || {};
	payment_list_dic:any= this.navParams.get('payment_list_dic') || {};
	paymentDate:any='';
	PaymentType:any='full';
	amount_paid:any=0;
	lastPaymentAmount:any={};
	constructor(
		private modalController: ModalController,
		private fb: FormBuilder,
		private alertController: AlertController,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		public toastController: ToastController,
		private router: Router,
		private navParams: NavParams,
		private storageService: StorageService,
		private platform: Platform
	) {

		this.platform.backButton.subscribeWithPriority(10, () => {
			console.log('Handler was called!');
			var _dic:any={};
			_dic[[this.memberDetails['_id'], this.memberDetails['no']].join('_')] = this.payment_list_dic;
			this.modalController.dismiss(_dic);
		});

		this.paymentUser = fb.group({
			paymentAmount: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{1,10}$/)],
			],
			paymentMode:['Cash', [Validators.required]],
			collectedBy: [
				'',
				[],
			]
		});
		this.authenticationService.currentUser.subscribe(
			(r) => (this.currentUser = r)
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
	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.paymentUser.controls['paymentAmount'].setValue(this.payMonthData['chit_pay_amout']);
		console.log('currentUser', this.currentUser, this.c_user);
		console.log('chitData', this.chitData);
		console.log('payMonthData', this.payMonthData);
		console.log('memberDetails', this.memberDetails);
		if('amount_paid' in this.payment_list_dic){
			this.PaymentType = 'part';
			this.amount_paid = this.payment_list_dic['amount_paid'];
			this.paymentUser.controls['paymentAmount'].setValue((this.payMonthData['chit_pay_amout'] - this.payment_list_dic['amount_paid']));
		}
		if('name' in this.currentUser && this.currentUser['name']!=''){
			this.paymentUser.controls['collectedBy'].setValue(this.currentUser['name']);
		}
		this.paymentDate = new Date().toISOString();
		this.lastPaymentAmountFunc();
	}

	lastPaymentAmountFunc(){
		if(this.payment_list_dic['amount_list'] && this.payment_list_dic['amount_list'].length)
			this.lastPaymentAmount = Object.assign({}, this.payment_list_dic['amount_list'][this.payment_list_dic['amount_list'].length - 1]);
		console.log(this.lastPaymentAmount);
	}

	get f() {
		return this.paymentUser.controls;
	}
	dismissModal(flg = false) {
		var _dic:any={};
		_dic[[this.memberDetails['_id'], this.memberDetails['no']].join('_')] = this.payment_list_dic;
		this.modalController.dismiss(_dic);
	}

	paymentSubmit = () => {
		let _dic = this.paymentUser.value;
		_dic['paymentDate'] = new Date(this.paymentDate).toISOString();
		_dic['c_user'] = this.c_user;
		_dic['chit_id'] = this.payMonthData['chit_id'];
		_dic['chit_month_id'] = this.payMonthData['_id'];
		_dic['paid_user'] = this.memberDetails['_id'];
		_dic['paid_user_no'] = this.memberDetails['no'] || 1;
		_dic['PaymentType'] = this.PaymentType;
		var ap:any=0;
		if(Object.keys(this.payment_list_dic).length){
			var orgDic:any = this.payment_list_dic;
			ap = orgDic['amount_paid'] || 0;
		}
		_dic['total_paid_amount'] = Number(ap)+Number(_dic['paymentAmount']);

		if (_dic['total_paid_amount'] > Number(this.payMonthData['chit_pay_amout'])) {
			this.presentToast(
				`Amount cannot be more than chit due amount`,
				2000,
				'danger'
			);
			return;
		}
		console.log(_dic);
		this.apiService.postmethod('pay/userpayUpdate', _dic, this.cb_formChitSubmit);
	};

	cb_formChitSubmit = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			//this.dismissModal(true);
			let _dic:any = this.paymentUser.value;
			let adic :any = {amount: Number(_dic['paymentAmount']), payment_date: this.paymentDate, mode:_dic['paymentMode'], collected_by: _dic['collectedBy']}
			if(this.amount_paid){
				this.payment_list_dic['amount_list'].push(adic);
				this.payment_list_dic['amount_paid'] = Number(this.amount_paid) + Number(_dic['paymentAmount']);
				this.amount_paid = this.payment_list_dic['amount_paid'];
			}else{
				this.payment_list_dic = {amount_paid:  Number(this.amount_paid) + Number(_dic['paymentAmount']), no: this.memberDetails['no'], paid_user: this.memberDetails['_id'], amount_list: [adic]}
				this.amount_paid = this.payment_list_dic['amount_paid'];
			}
			this.paymentUser.controls['paymentAmount'].setValue((this.payMonthData['chit_pay_amout'] - this.payment_list_dic['amount_paid']));
			this.paymentDate = new Date().toISOString();
			if('name' in this.currentUser && this.currentUser['name']!=''){
				this.paymentUser.controls['collectedBy'].setValue(this.currentUser['name']);
			}
			this.lastPaymentAmountFunc();
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	}

	changeUser() {
		console.log(this.paymentUser.value, 'this.selectedUser');
	}

	radioChangeFunc(type:any){
		console.log('TYPE', type, this.PaymentType);
	}

	changeMode(ev:any={}){
		//console.log(ev);
		if(ev.detail.value=='Online'){
			this.paymentUser.controls['collectedBy'].setValue('Online');
		}else{
			if('name' in this.currentUser && this.currentUser['name']!=''){
				this.paymentUser.controls['collectedBy'].setValue(this.currentUser['name']);
			}else
			this.paymentUser.controls['collectedBy'].setValue('');
		}
	}

	resetAmount(){
		this.paymentUser.controls['paymentAmount'].setValue('');
	}

	resetName(){
		this.paymentUser.controls['collectedBy'].setValue('');
	}

	editFlag:any=false;
	editTglFunc(c:any){
		console.log('C', c);
		this.editFlag = true;
	}


	resetFunc(){
		this.editFlag = false;
	}

	deleteFunc(c:any){
		this.editFlag = false;
		let _rdic = this.paymentUser.value;
		_rdic['c_user'] = this.c_user;
		_rdic['chit_id'] = this.payMonthData['chit_id'];
		_rdic['chit_month_id'] = this.payMonthData['_id'];
		_rdic['paid_user'] = this.memberDetails['_id'];
		_rdic['paid_user_no'] = this.memberDetails['no'] || 1;
		var _dic:any = this.payment_list_dic['amount_list'].pop();
			console.log(_dic)
			this.payment_list_dic['amount_paid'] = Number(this.amount_paid) - Number(_dic['amount']);
			this.amount_paid = this.payment_list_dic['amount_paid'];
			this.paymentUser.controls['paymentAmount'].setValue((this.payMonthData['chit_pay_amout'] - this.amount_paid));
			_rdic['amount_paid'] = this.amount_paid;
			this.lastPaymentAmountFunc();
		this.apiService.postmethod('pay/userpayRemove', _rdic, this.cb_formChitRemove);
	};


	cb_formChitRemove = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			//this.dismissModal(true);
			this.lastPaymentAmountFunc();
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	}

	deleteConfirmFunc = (c:any) => {
		this.alertController
			.create({
				header: 'Delete confirmation',
				message: 'Do you want to delete the entry?',
				buttons: [
					{
						text: 'Cancel',
						role: 'cancel',
						cssClass: 'secondary',
						handler: (blah) => {},
					},
					{
						text: 'Confirm',
						handler: () => {
							this.deleteFunc(c);
						},
					},
				],
			})
			.then((res) => {
				res.present();
			});
	};

	saveConfirmFunc = (c:any) => {
		console.log('c', c);
		console.log(this.lastPaymentAmount);
		if(!c['amount'] || c['amount']=='' || c['amount']==null){
			return this.presentToast('Amount is required.', 2000, 'danger');
		}
		var ptn = /^[0-9]{1,10}$/;
		if(ptn.test(c['amount'])){
			var ap:any=0;
			if(Object.keys(this.payment_list_dic).length){
				var orgDic:any = this.payment_list_dic;
				ap = orgDic['amount_paid'] || 0;
			}
			let _dic = this.paymentUser.value;
			var total_paid_amount = (Number(ap)+Number(c['amount']))-this.lastPaymentAmount['amount'];
	
			if (total_paid_amount > Number(this.payMonthData['chit_pay_amout'])) {
				this.presentToast(
					`Amount cannot be more than chit due amount`,
					2000,
					'danger'
				);
				return;
			}

		this.editFlag = false;
		let _rdic = this.paymentUser.value;
		_rdic['c_user'] = this.c_user;
		_rdic['chit_id'] = this.payMonthData['chit_id'];
		_rdic['chit_month_id'] = this.payMonthData['_id'];
		_rdic['paid_user'] = this.memberDetails['_id'];
		_rdic['paid_user_no'] = this.memberDetails['no'] || 1;
		var _ndic:any = this.payment_list_dic['amount_list'];
		console.log(_ndic)
		this.payment_list_dic['amount_paid'] = Number(total_paid_amount);
		this.amount_paid = this.payment_list_dic['amount_paid'];
		_rdic['paymentAmount'] = (this.payMonthData['chit_pay_amout'] - this.amount_paid);
		this.paymentUser.controls['paymentAmount'].setValue(_rdic['paymentAmount']);
		_rdic['amount_paid'] = this.amount_paid;
		_rdic['chit_pay_amount'] = Number(c['amount']);
		this.lastPaymentAmountFunc();
		console.log(_rdic);
		this.apiService.postmethod('pay/userpayReUpdate', _rdic, this.cb_formChitRemove);
		}else{
			return this.presentToast('Please enter valid amount.', 2000, 'danger');
		}
		return;
	}
}
