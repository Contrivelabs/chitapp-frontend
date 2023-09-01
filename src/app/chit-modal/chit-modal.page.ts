import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import {
	FormBuilder,
	FormGroup,
	FormControl,
	Validators,
} from '@angular/forms';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';

@Component({
	selector: 'app-chit-modal',
	templateUrl: './chit-modal.page.html',
	styleUrls: ['./chit-modal.page.scss'],
})
export class ChitModalPage implements OnInit {
	currentUser: any={};
	c_user: string = '';
	formChit: FormGroup = new FormGroup({});
	chitData: any = this.navParams.get('chitData') || {};
	editFlg: boolean = this.navParams.get('editFlg') || false;
	monthlyAuctionDate:any='';
	monthlyList:any=[];
	chitStartsOn:any='';
	constructor(
		private modalController: ModalController,
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		public toastController: ToastController,
		private router: Router,
		private navParams: NavParams,
		private storageService: StorageService
	) {
		this.formChit = fb.group({
			chitName: ['', [Validators.required]],
			chitAmount: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{3,10}$/)],
			],
			totalMonth: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{1,4}$/)],
			],
			totalUser: [
				'',
				[Validators.required, Validators.pattern(/^[0-9]{1,4}$/)],
			],
			monthlyAuctionDate: ['', [Validators.required]],
			//chitStartsOn: ['', [Validators.required]],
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
		console.log(this.chitData);
		if (this.editFlg) {
			this.formChit.controls['chitName'].setValue(this.chitData.name);
			this.formChit.controls['chitAmount'].setValue(this.chitData.chit_amount);
			this.formChit.controls['totalMonth'].setValue(this.chitData.total_month);
			this.formChit.controls['totalUser'].setValue(this.chitData.total_users);
			this.formChit.controls['monthlyAuctionDate'].setValue(
				String(new Date(this.chitData.monthly_auction_date).getDate())
			);
			this.monthlyAuctionDate = String(new Date(this.chitData.monthly_auction_date).getDate());
			this.chitStartsOn = this.chitData.chit_starts_on;
			/*this.formChit.controls['chitStartsOn'].setValue(
				this.chitData.chit_starts_on
			);*/
		}
		for(let a=1,a_l=31;a<=a_l;a++){
			this.monthlyList.push(a);
		}
	}

	get f() {
		return this.formChit.controls;
	}
	dismissModal(flg = false) {
		this.modalController.dismiss(flg);
	}

	formChitSubmit = () => {
		console.log(this.formChit.value, this.currentUser, this.chitStartsOn, new Date());
		const d = new Date();
		let _dic = this.formChit.value;
		d.setDate(Number(this.formChit.value['monthlyAuctionDate']));
		//console.log(new Date(this.start_date).toISOString(), new Date(d).toISOString());
		_dic['monthlyAuctionDate'] = new Date(d).toUTCString();
		_dic['chitStartsOn'] = new Date(this.chitStartsOn).toUTCString();
		_dic['c_user'] = this.c_user;
		if (this.editFlg) {
			_dic['id'] = this.chitData['_id'];
			this.apiService.postmethod(
				'chit/updateChit',
				_dic,
				this.cb_formChitSubmit
			);
		} else {
			this.apiService.postmethod('chit', _dic, this.cb_formChitSubmit);
		}
	};

	cb_formChitSubmit = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.dismissModal(true);
			//this.router.navigateByUrl('/home');
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	}

	changeUser() {
		console.log(this.formChit.value, 'this.selectedUser');
	}
}
