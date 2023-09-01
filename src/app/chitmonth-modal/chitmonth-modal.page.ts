import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import {
	FormBuilder,
	FormGroup,
	FormControl,
	Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
import { NavParams } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';

registerLocaleData(enIN);

@Component({
	selector: 'app-chitmonth-modal',
	templateUrl: './chitmonth-modal.page.html',
	styleUrls: ['./chitmonth-modal.page.scss'],
})
export class ChitmonthModalPage implements OnInit {
	currentUser: any={};
	c_user: string = '';

	chitAmount: number = 0;
	selectedUser: string = '';
	formChit: FormGroup = new FormGroup({});
	chitData: any = this.navParams.get('chitData') || {};
	userListOrg:any=this.navParams.get('userList') || [];
	userList: any = this.navParams.get('userList') || [];
	userListMap:any={};
	monthNo: number = this.navParams.get('totalChit') + 1;
	monthEdit: boolean = this.navParams.get('edit') || false;
	monthData: any = this.navParams.get('monthData') || {};
	auctionDate:any = '';
	/*if(this.userList.length){
		this.selectedUser = this.userList[0]['_id'];
	}*/
	constructor(
		private modalController: ModalController,
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		private navParams: NavParams,
		public toastController: ToastController,
		private router: Router,
		private storageService: StorageService
	) {
		this.formChit = fb.group({
			takenAmount: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{3,10}$/)],
			],
			payAmount: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{1,10}$/)],
			],
			kaserAmount: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{1,10}$/)],
			],
			chit_taken_user: ['', [Validators.required]],
			//auctionDate: ['', [Validators.required]],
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
		console.log('from view page', this.chitData);
		this.chitAmount = this.chitData['chit_amount'];
		console.log(this.monthData);
		this.userListMap={};
		//this.userList = [];
		for(const a of this.userListOrg){
			this.userListMap[a['_id']] = a;
		}
		/*for(const u in this.chitData['chit_users_dic']){
			if(this.chitData['chit_users_dic'][u]){
				for(let a=1;a<=this.chitData['chit_users_dic'][u];a++){
					this.userList.push(this.userListMap[u]);
				}
			}
		}*/
		if (this.monthEdit) {
			this.monthNo = this.monthData.chit_no;
			this.formChit.controls['chit_taken_user'].setValue(
				this.monthData.chit_taken_user
			);
			this.formChit.controls['takenAmount'].setValue(
				this.monthData.chit_taken_amount
			);
			this.formChit.controls['payAmount'].setValue(
				this.monthData.chit_pay_amout
			);
			this.formChit.controls['kaserAmount'].setValue(
				this.monthData.kasar_amount
			);
			this.auctionDate = this.monthData.auction_time;
			/*this.formChit.controls['auctionDate'].setValue(
				this.monthData.auction_time
			);*/
		} else {
			this.auctionDate = new Date().toISOString();
			/*this.formChit.controls['auctionDate'].setValue(cDate);*/
		}
	}

	get f() {
		return this.formChit.controls;
	}

	dismissModal(flg = false) {
		this.modalController.dismiss(flg);
	}

	changeUser() {
		console.log(this.selectedUser, 'this.selectedUser');
	}

	formChitSubmit = () => {
		console.log(this.formChit.value, this.currentUser);
		let _dic = this.formChit.value;
		_dic['user_id'] = this.c_user;
		_dic['auctionDate'] = new Date(this.auctionDate).toUTCString();
		console.log(_dic, this.chitData);
		if (this.chitData['chit_amount'] < Number(_dic['takenAmount'])) {
			this.presentToast(
				'Taken amount cannot be more than chit amount.',
				2000,
				'danger'
			);
		}
		_dic['chit_id'] = this.chitData['_id'];
		_dic['chit_no'] = this.monthNo;
		console.log('_dic', _dic);
		if (this.monthEdit) {
			_dic['month_id'] = this.monthData['_id'];
			this.apiService.postmethod(
				'pay/updateMonth',
				_dic,
				this.cb_formChitSubmit
			);
		} else {
			this.apiService.postmethod('pay', _dic, this.cb_formChitSubmit);
		}
	};

	cb_formChitSubmit = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.dismissModal(true);
			/*this.router.navigateByUrl('/', {skipLocationChange: true}).then(() => {
        this.router.navigate(['/home']);
      });*/
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};
	onTakenAmountChange(event:any) {
		let _v = event.target.value;
		if (!isNaN(_v)) {
			let _pa = Math.ceil(Number(_v) / this.chitData['total_month']);
			if (this.chitData['chit_amount'] < Number(_v)) {
				return;
			}
			let _ka = this.chitData['chit_amount'] / this.chitData['total_month'] - _pa;
			this.formChit.patchValue({ payAmount: _pa, kaserAmount: Math.ceil(_ka) });
		}
	}
}
