import { Component, OnInit } from '@angular/core';
import { Platform, ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { HomePage } from '../home/home.page';
import { MenuController } from '@ionic/angular';
import {
	FormBuilder,
	FormGroup,
	FormControl,
	Validators,
} from '@angular/forms';
import { ApiService, AuthenticationService, StorageService } from '../shared/services/index';
import { App } from '@capacitor/app';
@Component({
	selector: 'app-login',
	templateUrl: './login.page.html',
	styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
	OTP: any= [];
	showOTPInput: boolean = false;
	mobileString: string = '';
	counterString: string = '';
	count: number = 60;
	counter: any = '';
	couterNotZero: boolean = false;
	resendOTP: boolean = false;
	form: FormGroup = new FormGroup({});
	newuser:boolean=false;
	userName:string='';
	constructor(
		private fb: FormBuilder,
		public navCtrl: NavController,
		private apiService: ApiService,
		public toastController: ToastController,
		private router: Router,
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		public menuCtrl: MenuController,
		private storageService: StorageService,
		private platform: Platform,
	) {
		this.form = fb.group({
			mobileNumber: [
				'',
				[Validators.required, Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')],
			],
		});
		route.params.subscribe((val) => {
			console.log('ROUTER CHANGE', val);
			this.showOTPInput = false;
			this.mobileString = '';
			this.counterString = '';
			this.count = 60;
			this.counter = '';
			this.couterNotZero = false;
			this.resendOTP = false;
			this.form.reset();
			this.OTP = [];
		});

		this.platform.backButton.subscribeWithPriority(0, () => {
			App.exitApp();
		});
	}

	ionViewWillEnter() {
		this.menuCtrl.enable(false);
	}

	async presentToast(m:string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}
	ngOnInit() {
		console.log('INIT');

	}

	get f() {
		return this.form.controls;
	}
	loginFunc = () => {
		console.log(this.form.value);
		this.apiService.postmethod('user', this.form.value, this.cb_loginFunc);
	};
	cb_loginFunc = (res:any) => {
		console.log(res);
		if ('message' in res) {
			this.showOTPInput = true;
			if('newuser' in res && res['newuser']){
				this.newuser = true;
			}
			this.mobileString = [
				'+91',
				'******',
				this.form.value['mobileNumber'].slice(6)
			].join('');
			let toastText = [
				'6 digit OTP sent to +91 ',
				this.form.value['mobileNumber'],
			].join('');
			this.presentToast(toastText);
			this.count = 60;
			this.counter = setInterval(this.timer, 1000); //1000 will  run it every 1 second
		}
	};
	timer = () => {
		if (this.count == 60) this.couterNotZero = true;
		this.count = this.count - 1;
		if (this.count <= 0) {
			clearInterval(this.counter);
			this.resendOTP = true;
			this.couterNotZero = false;
			return;
		}
		this.counterString = [
			'00',
			this.count > 9 ? this.count : '0' + this.count,
		].join(':');
	};

	continueFunc = () => {
		console.log(this.OTP);
		let otpVal = this.OTP.join('');
		console.log(Number(otpVal));
		if(this.newuser && this.userName==''){
			this.presentToast('Please enter your name.', 2000, 'danger');
			return;
		}
		if (otpVal.length < 6 || isNaN(+otpVal)) {
			this.presentToast('OTP is incorrect.', 2000, 'danger');
			return;
		}
		console.log(otpVal, this.form.value);
		let _dic = this.form.value;
		_dic['otp'] = otpVal;
		_dic['userName'] = this.userName || '';
		_dic['newuser'] = this.newuser;
		this.authenticationService.login(
			'user/otpvalidate',
			_dic,
			this.cb_continueFunc
		);
	};

	cb_continueFunc = (res:any) => {
		if ('message' in res) {
			this.presentToast(res['text'], 5000, 'success');
			this.router.navigateByUrl('/home');
			//this.navCtrl.push(HomePage, {});
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};

	hideOTPFunc = () => {
		this.showOTPInput = false;
	};

	otpController(event:any, next:any, prev:any) {
		if (event.target.value.length < 1 && prev) {
			prev.setFocus();
			return;
		} else if (next && event.target.value.length > 0) {
			next.setFocus();
			return;
		} else {
			return 0;
		}
	}
}
