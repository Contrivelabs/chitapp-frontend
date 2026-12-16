import { Component, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';
import { NavParams } from '@ionic/angular';
import { MessagePage } from '../message/message.page';
import { PayModalPage } from '../pay-modal/pay-modal.page';
import { Router } from '@angular/router';
import { ReportsPage } from '../reports/reports.page';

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
	payment_list_dic:any={};
	constructor(
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		private navParams: NavParams,
		public toastController: ToastController,
		private storageService: StorageService,
		private router: Router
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
		this.payment_list_dic = {};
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
		let payment_list_dic:any = this.payMonthData['payment_list'] || [];
		payment_list_dic.forEach((k:any)=>{
			this.payment_list_dic[[k['paid_user'], k['no']].join('_')]=k;
		})
		for (var f of _olist) {
			var flist = this.chitData['chit_users_dic'][f['_id']];
			for(var a=1,a_l=flist;a<=a_l;a++){
				f['no'] = a;
				_list.push(Object.assign({}, f));
			}
		}
		this.userList = _list;
	}

	reportModal = async ()=>{
    let modal = await this.modalController.create({
			component: ReportsPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitData,
				payMonthData: this.payMonthData,
				from: 'popup'

				
			},
		});
		modal.onDidDismiss().then((data) => {
			this.cgiCalled = true;
		});
		return await modal.present();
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
			for (var f of _olist) {
				var flist = this.chitData['chit_users_dic'][f['_id']];
				for(var a=1,a_l=flist;a<=a_l;a++){
					f['no'] = a;
					_list.push(Object.assign({}, f));
				}
			}
			this.userList = _list;
		} else if (this.tabId == 'paid') {
			for (var f of _olist) {
				var flist = this.chitData['chit_users_dic'][f['_id']];
				for(var a=1,a_l=flist;a<=a_l;a++){
					f['no'] = a;
					if([f['_id'], f['no']].join('_') in this.payment_list_dic){
						var _dic:any = this.payment_list_dic[[f['_id'], f['no']].join('_')];
						if(_dic['amount_paid']>=this.payMonthData['chit_pay_amout']){
							_list.push(Object.assign({}, f));
						}
					}
				}
			}
			this.userList = _list;
		} else {
			for (var f of _olist) {
				var flist = this.chitData['chit_users_dic'][f['_id']];
				for(var a=1,a_l=flist;a<=a_l;a++){
					f['no'] = a;
					if([f['_id'], f['no']].join('_') in this.payment_list_dic){
						var _dic:any = this.payment_list_dic[[f['_id'], f['no']].join('_')];
						if(_dic['amount_paid']<this.payMonthData['chit_pay_amout']){
							_list.push(Object.assign({}, f));
						}
					}else{
						_list.push(Object.assign({}, f));
					}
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


	parcentageCheck(p:any={}){
		var num:number=0;
		var amountPaid = 0;
		var amountFullyRec=0;
		var className = '';
		var amountRecvble = p['chit_taken_amount'];
		for(let k in this.payment_list_dic){
			let a:any=this.payment_list_dic[k];
			if('amount_paid' in a && !isNaN(a['amount_paid'])){
				amountPaid = amountPaid + Number(a['amount_paid']);
				if(a['amount_paid']>=p['chit_pay_amout']){
					amountFullyRec = amountFullyRec+1;
				}
			}
		}
		num=Number((amountPaid/Number(p['chit_taken_amount']))*100);
		if(this.chitData['c_user']==this.c_user){
			if(num >= 100){
				className = 'm_grn';
			}else if(num>0){
				className = 'm_org';
			}
		}
		return [`${num} ${100-num}`, className, amountFullyRec, amountPaid, (amountRecvble-amountPaid)];
	}


	// PayuserPage is always presented as a modal, and can itself have a
	// Report modal stacked on top of it (see reportModal() below) -- Ionic's
	// overlay layer sits above the root router-outlet, so navigating to a
	// routed page while ANY modal in that stack is still open renders the
	// new page underneath. Dismiss every open modal (not just this one)
	// before navigating so /customer-view always ends up on top and "back"
	// lands on the real page underneath the whole modal stack.
	private async dismissAllModals() {
		let top = await this.modalController.getTop();
		while (top) {
			await this.modalController.dismiss();
			top = await this.modalController.getTop();
		}
	}

	async openCustomer360(p: any) {
		await this.dismissAllModals();
		this.router.navigate(['/customer-view'], { queryParams: { id: p['_id'] } });
	}

	async editTglFunc(p:any){
		var orgDic:any={};
		if([p['_id'], p['no']].join('_') in this.payment_list_dic){
			orgDic= this.payment_list_dic[[p['_id'], p['no']].join('_')];
		}

		let modal = await this.modalController.create({
			component: PayModalPage,
			cssClass: '',
			componentProps: {
				chitData: this.chitData,
				payMonthData: this.payMonthData,
				memberDetails: p,
				payment_list_dic: orgDic
			},
		});
		modal.onDidDismiss().then((data) => {
			if(typeof data['data']=='object'){
				this.payment_list_dic = Object.assign(this.payment_list_dic, data['data']);
			}
		});
		return await modal.present();
	}

	payUserBar(k:any={}){
		var parc:any=0;
		//this.payment_list_dic[[k['paid_user'], k['no']].join('_')]=k;
		var ap=0;
		var clr:any='';
		if([k['_id'], k['no']].join('_') in this.payment_list_dic){
			var _dic:any = this.payment_list_dic[[k['_id'], k['no']].join('_')];
			ap = _dic['amount_paid'] || 0;
			parc=Number((ap/Number(this.payMonthData['chit_pay_amout']))*100);
			if(parc>=100){
				clr = '#4CAF50';
			}else if(parc>0){
				clr='#FF9800';
			}
		}
		return [[parc, '%'].join(''), clr, ap];
	}

	// --- Pure display helpers for the redesigned template below (derive from the
	// existing parcentageCheck() / payUserBar() outputs above — no logic changes). ---
	headerPercent(p: any = {}): number {
		const raw = this.parcentageCheck(p)[0] || '0 0';
		return Number(String(raw).split(' ')[0]) || 0;
	}
	headerStatus(p: any = {}): 'paid' | 'partial' | 'due' {
		const cls = this.parcentageCheck(p)[1];
		if (cls === 'm_grn') return 'paid';
		if (cls === 'm_org') return 'partial';
		return 'due';
	}
	payUserPercentNum(p: any = {}): number {
		const raw = this.payUserBar(p)[0] || '0%';
		return Number(String(raw).replace('%', '')) || 0;
	}
	payUserStatus(p: any = {}): 'paid' | 'partial' | 'due' {
		const pct = this.payUserPercentNum(p);
		if (pct >= 100) return 'paid';
		if (pct > 0) return 'partial';
		return 'due';
	}
}
