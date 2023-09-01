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
		console.log(this.userData, this.userEdit);
		if (this.userEdit) {
			this.form.controls['userName'].setValue(this.userData.name);
			this.form.controls['mobileNumber'].setValue(this.userData.mobile);
		}
	}

	get g() {
		return this.form.controls;
	}

	userSubmitFunc = () => {
		console.log(this.form.value, this.currentUser);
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
		console.log(res);
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.dismissModal(true);
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};

	dismissModal(flg = false) {
		this.modalController.dismiss(flg);
	}
}
