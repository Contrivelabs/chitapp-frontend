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
import { ApiService, AuthenticationService, StorageService, ReportsRefreshService } from '../shared/services';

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
	// Set from the userpayUpdate response right after a successful payment --
	// backs the "Payment Successful / View Receipt" confirmation (spec item
	// 51).
	lastReceipt: { id: string; receiptNumber: string } | null = null;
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
		private platform: Platform,
		private reportsRefreshService: ReportsRefreshService
	) {

		this.platform.backButton.subscribeWithPriority(10, () => {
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
	}

	get f() {
		return this.paymentUser.controls;
	}
	dismissModal(flg = false) {
		var _dic:any={};
		_dic[[this.memberDetails['_id'], this.memberDetails['no']].join('_')] = this.payment_list_dic;
		this.modalController.dismiss(_dic);
	}

	// "View Receipt" on the post-payment confirmation (spec item 51) --
	// closes this modal (same payload dismissModal() already sends back so
	// the calling page's local state stays in sync) and deep-links straight
	// into the receipt detail page.
	viewLastReceipt() {
		if (!this.lastReceipt) return;
		const receiptId = this.lastReceipt.id;
		this.dismissModal(true);
		this.router.navigateByUrl(`/receipts/${receiptId}`);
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
		this.apiService.postmethod('pay/userpayUpdate', _dic, this.cb_formChitSubmit);
	};

	cb_formChitSubmit = (res:any) => {
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.lastReceipt = res['receipt'] || null;
			// A payment was just recorded -- every report reading this
			// organizer's numbers is now stale. Reports pages reload fresh
			// from the backend on their own whenever the user navigates back
			// to them (ionViewWillEnter); this additionally covers a report
			// screen still open right now in the background.
			this.reportsRefreshService.notifyPaymentRecorded();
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
	}

	radioChangeFunc(type:any){
	}

	changeMode(ev:any={}){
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
			this.payment_list_dic['amount_paid'] = Number(this.amount_paid) - Number(_dic['amount']);
			this.amount_paid = this.payment_list_dic['amount_paid'];
			this.paymentUser.controls['paymentAmount'].setValue((this.payMonthData['chit_pay_amout'] - this.amount_paid));
			_rdic['amount_paid'] = this.amount_paid;
			this.lastPaymentAmountFunc();
		this.apiService.postmethod('pay/userpayRemove', _rdic, this.cb_formChitRemove);
	};


	cb_formChitRemove = (res:any) => {
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			// Covers both payment removal and re-update -- either one changes
			// this organizer's collected/outstanding numbers, same as above.
			this.reportsRefreshService.notifyPaymentRecorded();
			//this.dismissModal(true);
			this.lastPaymentAmountFunc();
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	}

	deleteConfirmFunc = (c:any) => {
		this.alertController
			.create({
				cssClass: 'chz-alert',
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
		this.payment_list_dic['amount_paid'] = Number(total_paid_amount);
		this.amount_paid = this.payment_list_dic['amount_paid'];
		_rdic['paymentAmount'] = (this.payMonthData['chit_pay_amout'] - this.amount_paid);
		this.paymentUser.controls['paymentAmount'].setValue(_rdic['paymentAmount']);
		_rdic['amount_paid'] = this.amount_paid;
		_rdic['chit_pay_amount'] = Number(c['amount']);
		this.lastPaymentAmountFunc();
		this.apiService.postmethod('pay/userpayReUpdate', _rdic, this.cb_formChitRemove);
		}else{
			return this.presentToast('Please enter valid amount.', 2000, 'danger');
		}
		return;
	}
}
