import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ModalController, ToastController, Platform} from '@ionic/angular';
import { ApiService, AuthenticationService, StorageService } from '../shared/services';
import { NavParams } from '@ionic/angular';
import { Contacts } from '@capacitor-community/contacts';
import { App } from '@capacitor/app';

@Component({
	selector: 'app-myuser-modal',
	templateUrl: './myuser-modal.page.html',
	styleUrls: ['./myuser-modal.page.scss'],
})
export class MyuserModalPage implements OnInit {
	currentUser: any = {};
	c_user: string = '';
	userlist: any = [];
	filterKey:any= '';
	public chitData = this.navParams.get('chitData');
	tabId: string = '';
	items = Array.from({ length: 10000 }).map((_, i) => `Item #${i}`);
	constructor(
		private modalController: ModalController,
		private apiService: ApiService,
		private authenticationService: AuthenticationService,
		private navParams: NavParams,
		public toastController: ToastController,
		private cdr: ChangeDetectorRef,
		private storageService: StorageService,
		private platform: Platform,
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
	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		console.log('from view page', this.chitData);
		this.getUserFunc();
		

	}

	ngAfterViewInit() {
		this.tabId = 'member';
		this.cdr.detectChanges();
	  }

	  getMobileUsers = async ()=>{
		try{
			const permission = await Contacts.requestPermissions();
			console.log('permission', permission.contacts);
			const result = await Contacts.getContacts({
				projection: {
				  // Specify which fields should be retrieved.
				  name: true,
				  phones: true,
				  postalAddresses: true,
				},
			  });
			  for (const contact of result.contacts) {
				console.log('INNER', contact)
				let number = this.removeSpecialCharsExceptNumbers(contact.phones?.[0]?.number || '');
				//const street = contact.postalAddresses?.[0]?.street;
				number = number.substr(-10);
				if(!(String(number) in this.userDic) && number.length==10){
					var newObj:any = {mobile: number, name: contact?.['name']?.['display'] }
					this.userlist = [...this.userlist, newObj];
				}
			  }
		}catch(e){
			console.log(e);
		}
	  }

	filterChange(list:any=[], key:string=''){
		if(key==''){
		  return list;
		}else{
		  const filtervalue:any = key.toLocaleLowerCase();
		  return list.filter((a:any)=> a['mobile']?.toLocaleLowerCase().includes(filtervalue) || a['name']?.toLocaleLowerCase().includes(filtervalue));
		}
	  }

	userDic:any ={};
	userlistres:any ={};
	cb_getUserFunc = async (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.userlist = res['data'];
			this.userlistres = res;
			for(const a of this.userlist){
				this.userDic[String(a['mobile'])] = a;
			}
			if(this.tabId =='mobile'){
				this.userlist = [];
				await this.getMobileUsers();
			}else{
				this.userlist = this.userlistres['data'];
			}
		}
		console.log(res);
	};

	removeSpecialCharsExceptNumbers=(str:any='')=> {
		return str.replace(/[^0-9]/g, '');
	  }

	getUserFunc = () => {
		let _dic = { c_user: this.c_user }; //{'user_id': this.currentUser['user_id'] || ''};
		console.log('_dic', _dic);
		this.apiService.postmethod('user/getMyUsers', _dic, this.cb_getUserFunc);
	};

	dismissModal(flg = false) {
		this.modalController.dismiss(flg);
	}

	addUserToChit(add_user:any='', addFlag:any, p:any={}) {
		if (this.chitData['chit_users'].length >= this.chitData['total_users']) {
			this.presentToast(
				'Maximum number of users added already',
				4000,
				'warning'
			);
		}else{
			let _dic:any = {
				c_user: this.c_user,
				chit_id: this.chitData['_id'],
				add_user: add_user,
				addFlag: addFlag,
			}; //{'user_id': this.currentUser['user_id'] || ''};
			if(add_user==''){
				_dic['new_user'] = true;
				_dic['name'] = p['name'];
				_dic['mobile'] = p['mobile'];
			}
			console.log('_dic', _dic);
			this.apiService.postmethod('chit/adduser', _dic, (res:any) => {
				if (res['message'] == 'done') {
					if('data' in res){
						this.chitData['chit_users'].push(res['data']);
						//this.tabId = 'member';
						this.getUserFunc();
					}else
					this.chitData['chit_users'].push(add_user);
				}
			});
		}
		
	}


	segmentChanged = async (ev: any) =>{
		this.tabId = ev.currentTarget.value;
		if(this.tabId =='mobile'){
			this.userlist = [];
			await this.getMobileUsers();
		}else{
			this.userlist = this.userlistres['data'];
		}

		console.log(this.userlist);
	}
}
