import { Component, OnInit } from '@angular/core';
import {
	FormBuilder,
	FormGroup,
	FormControl,
	Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';
import { NavParams } from '@ionic/angular';


@Component({
	selector: 'app-user-modal',
	templateUrl: './user-modal.page.html',
	styleUrls: ['./user-modal.page.scss'],
})
export class UserModalPage implements OnInit {
	currentUser: any;
	c_user: string = '';
	form: FormGroup = new FormGroup({});
	userData: any = this.navParams.get('userData') || {};
	userEdit: boolean = this.navParams.get('edit') || false;
	// When opened from Settings > My Account to edit the logged-in user's own
	// profile (still posts to the same user/updateUser endpoint used for
	// editing member contacts) — purely additive, defaults to false so every
	// existing call site (adding/editing a member) is unaffected.
	self: boolean = this.navParams.get('self') || false;
	constructor(
		private fb: FormBuilder,
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		public toastController: ToastController,
		private navParams: NavParams,
		private router: Router,
		private storageService: StorageService
	) {
		this.form = fb.group({
			userName: ['', [Validators.required]],
			mobileNumber: [
				'',
				[Validators.required, Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')],
			],
			AdditionalDetails: []
		});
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
	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		if (this.userEdit) {
			this.form.controls['userName'].setValue(this.userData.name);
			this.form.controls['mobileNumber'].setValue(this.userData.mobile);
		}
	}

	get g() {
		return this.form.controls;
	}

	userSubmitFunc = () => {
		let _dic = this.form.value;
		_dic['c_user'] = this.c_user;
		_dic['from_user'] = 'Y';
		if (this.userEdit) {
			_dic['id'] = this.userData['_id'];
			this.apiService.postmethod(
				'/user/updateUser',
				_dic,
				this.cb_userSubmitFunc
			);
		} else {
			this.apiService.postmethod('/user', _dic, this.cb_userSubmitFunc);
		}
	};

	cb_userSubmitFunc = (res:any) => {
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			if (this.self) {
				// Self-edit (Settings > My Account): hand the submitted name/mobile
				// back to the caller so it can refresh the logged-in user's display
				// name, instead of the plain boolean every other caller expects.
				this.modalController.dismiss({
					name: this.form.value['userName'],
					mobile: this.form.value['mobileNumber'],
				});
			} else {
				this.dismissModal(true);
			}
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};

	dismissModal(flg = false) {
		this.modalController.dismiss(flg);
	}
}
