import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, NavParams, ToastController } from '@ionic/angular';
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
	// Optional prefill from the Smart Chit Calculator's Chit Planner
	// (spec: "Create Chit" prefill) -- NEVER auto-creates a chit; it only
	// pre-fills this same form so the organizer still reviews and submits
	// manually, exactly like every other Create Chit flow. Deliberately a
	// separate navParam from chitData/editFlg so the existing edit-chit path
	// above is untouched.
	prefillData: any = this.navParams.get('prefillData') || null;
	monthlyAuctionDate:any='';
	monthlyList:any=[];
	chitStartsOn:any='';
	constructor(
		private modalController: ModalController,
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private apiService: ApiService,
		public toastController: ToastController,
		private alertController: AlertController,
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
		else if (this.prefillData) {
			// Only numeric chit shape fields are prefilled -- chitName and the
			// auction date are left blank for the organizer to fill in
			// themselves, so nothing gets created without their own review.
			if (this.prefillData.chit_amount) this.formChit.controls['chitAmount'].setValue(this.prefillData.chit_amount);
			if (this.prefillData.total_users) this.formChit.controls['totalUser'].setValue(this.prefillData.total_users);
			if (this.prefillData.total_month) this.formChit.controls['totalMonth'].setValue(this.prefillData.total_month);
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
		const d = new Date();
		let _dic = this.formChit.value;
		d.setDate(Number(this.formChit.value['monthlyAuctionDate']));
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
		if (res && res['code'] === 'PLAN_LIMIT_REACHED') {
			this.presentPlanLimitAlert(res);
			return;
		}
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.dismissModal(true);
			//this.router.navigateByUrl('/home');
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	}

	// Explains WHY chit creation is blocked (limit + what plan they're on)
	// rather than a generic error toast, and offers a direct path to upgrade.
	async presentPlanLimitAlert(res: any) {
		const limitText = res['limit'] === -1
			? ''
			: `Your current plan allows up to ${res['limit']} chit group${res['limit'] === 1 ? '' : 's'}, and you're already using ${res['currentUsage']}.`;
		const alert = await this.alertController.create({
			cssClass: 'chz-alert',
			header: "You've reached your chit group limit",
			message: `${limitText} Upgrade your plan to create more chit groups.`,
			buttons: [
				{ text: 'Not Now', role: 'cancel' },
				{
					text: 'Upgrade Plan',
					handler: () => {
						this.dismissModal(false);
						this.router.navigateByUrl('/pricing');
					},
				},
			],
		});
		await alert.present();
	}

	changeUser() {
		
	}
}
