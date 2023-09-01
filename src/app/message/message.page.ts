import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService, AuthenticationService } from '../shared/services';
import { NavParams } from '@ionic/angular';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { IonLoaderService } from '../shared/services';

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
	public chitData = this.navParams.get('chitData');
	public userList = this.navParams.get('userList');
	payMonthData: any = this.navParams.get('payMonthData');
	constructor(
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		private navParams: NavParams,
		public toastController: ToastController,
		private datePipe: DatePipe,
		private currencyPipe: CurrencyPipe,
		private ionLoaderService: IonLoaderService
	) {}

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

	ngOnInit() {
		console.log('userList', this.userList, this.chitData, this.payMonthData);
		this.datePipeString = this.datePipe.transform(
			this.payMonthData['auction_time'] || this.payMonthData['c_time'],
			'dd-MM-yyyy'
		) || '';
		/*var dueDate = Number(this.datePipeString) + 5;
		var dueMonth = this.datePipe.transform(Date.now(), 'MM');
		var dueYear = new Date().getFullYear();
		console.log(dueDate, dueMonth, dueYear);*/
		this.messageContent = `Your chit amount of ${this.currencyPipe.transform(
			this.payMonthData['chit_pay_amout'],
			'INR',
			'code',
			'.0',
			'en-IN'
		)} is due from ${this.datePipeString}. Please make the payment. Thank you!
Group: ${this.chitData['name']}
Chit Amount: ${this.currencyPipe.transform(
			this.chitData['chit_amount'],
			'INR',
			'code',
			'.0',
			'en-IN'
		)}
Auction Amount: ${this.currencyPipe.transform(
			this.payMonthData['chit_taken_amount'],
			'INR',
			'code',
			'.0',
			'en-IN'
		)}
Due Amount: ${this.currencyPipe.transform(
			this.payMonthData['chit_pay_amout'],
			'INR',
			'code',
			'.0',
			'en-IN'
		)}`;
		//Auction Date: ${this.datePipeString} of every month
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
			mobileList.push(Number(a['mobile']));
		}
		_dic['mobileList'] = mobileList;
		_dic['messageContent'] = this.messageContent;
		console.log(_dic);
		//return;
		this.apiService.postmethod('pay/sendmessage', _dic, this.cb_sendMessage);
		return;
	}

	cb_sendMessage = (res:any) => {
		this.ionLoaderService.dismissLoader();
		if ('message' in res) {
			this.presentToast(res['text'], 2000, 'success');
			this.dismissModal();
		} else {
			this.presentToast(res['text'], 2000, 'danger');
		}
	};
}
