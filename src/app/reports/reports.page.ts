import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, NavParams, ToastController } from '@ionic/angular';
import { registerLocaleData } from '@angular/common';
import enIN from '@angular/common/locales/en-IN';
import { UserModalPage } from '../user-modal/user-modal.page';
import { AuthenticationService, ApiService, StorageService } from '../shared/services';
import { DatePipe } from '@angular/common';
import { CurrencyPipe } from '@angular/common';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Platform } from '@ionic/angular';
import { Browser } from '@capacitor/browser';


(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;

registerLocaleData(enIN);

@Component({
	selector: 'app-reports',
	templateUrl: './reports.page.html',
	styleUrls: ['./reports.page.scss']
})
export class ReportsPage implements OnInit {
	currentUser: any;
	c_user: string = '';
	reportsData: [] = [];
	subscriptionStatus: any;
	subscriptionDate: any;
	subscriptionOver: any;
	chitData: any = this.navParams.get('chitData') || {};
	payMonthData: any = this.navParams.get('payMonthData') || {};
	moduleFrom:any= this.navParams.get('from') || '';
	// This page is used two ways: as a real routed page (Reports hub's
	// "Daily Collection" tile -> /reports/daily, no ModalController
	// involved) and as a modal (payuser.page.ts's reportModal(), which
	// passes componentProps and therefore populates NavParams). moduleFrom
	// alone can't tell these apart, since a modal caller could legitimately
	// pass from:''. NavParams.data is only ever populated by
	// ModalController -- it's {} by default for a routed page -- so
	// checking for ANY keys is a reliable "am I a modal" signal regardless
	// of what 'from' itself is set to. The routed case needs a back button
	// (there is otherwise no way off this page); the modal case needs the
	// close (X) button instead.
	isModalPresentation: boolean = Object.keys((this.navParams as any)?.data || {}).length > 0;
	selectedDate:any='';
	gridData:any=[];
	totalCollections:number = 0;
	userDic:any={};
	chitCollectionData:any =[];
	constructor(
		private router: Router,
		private modalController: ModalController,
		private authenticationService: AuthenticationService,
		public toastController: ToastController,
		private apiService: ApiService,
		private storageService: StorageService,
		public datepipe: DatePipe,
		private currencyPipe: CurrencyPipe,
		private platform: Platform,
		private navParams: NavParams,
	) {
		this.selectedDate = new Date().toISOString();
		this.authenticationService.currentUser.subscribe(
			(x) => (this.currentUser = x)
		);
	}

	async ngOnInit() {
		await this.storageService.get(('currentUser')).then((val:any)=>{
			this.currentUser = val;
			this.c_user = this.currentUser['user_id'];
		});
		this.selectedDate = new Date().toISOString();
		this.getReportFunc();
	}

	async presentToast(m:any, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}
	formatAmount(amount: number) {
    return this.currencyPipe.transform(amount, 'INR', 'symbol', '.0-0', 'en-IN');
  }

	cb_getReportFunc = (res:any) => {
		if ('message' in res && res['message'] == 'done') {
			this.reportsData = res['data'];
			for(const a of res['udata']){
				this.userDic[a['_id']] = a;
			}
			this.dateChangeFunc();
		}
	};

	getReportFunc = () => {
		let _dic = { c_user: this.c_user }; //{'user_id': this.currentUser['user_id'] || ''};
		this.apiService.postmethod('chit/report', _dic, this.cb_getReportFunc);
	};

	logoutFunc = () => {
		this.authenticationService.logout();
	};

	async dateChangeFunc(){
	this.gridData = [];
	this.totalCollections = 0;
	var temDic: any ={};
	 for(const chit of this.reportsData){
		if(this.moduleFrom=='popup' && chit['_id']!=this.chitData['_id'])
			continue;
		 for(const month of [...chit['pay_mgmt']]){
			if(this.moduleFrom=='popup' && month['_id']!=this.payMonthData['_id'])
				continue;
			if('payment_list' in month && month['payment_list']){
				for(const user of [...month['payment_list']]){
					if('amount_list' in user && user['amount_list']){
						for(let pay of [...user['amount_list']]){
							let npay:any={};
							npay = pay;
							var fullpaymentDate:any = pay['payment_date'];
							var paymentDate:any = new Date(fullpaymentDate).setHours(0,0,0,0);
							var selectedDate:any = new Date(this.selectedDate).setHours(0,0,0,0);
							if(paymentDate==selectedDate){
								npay['chit_name'] = chit['name'];
								npay['chit_no'] = month['chit_no'];
								npay['pay_user'] = user['paid_user'];
								npay['pay_user_name'] =  '';
								npay['pay_user_no'] = user['no'];
								npay['auction_time'] = month['auction_time'];
								if(user['paid_user'] in this.userDic){
									if('name' in this.userDic[user['paid_user']] && this.userDic[user['paid_user']]['name']!='')
										npay['pay_user_name'] = this.userDic[user['paid_user']]['name'];
									else
									npay['pay_user_name'] = this.userDic[user['paid_user']]['mobile'];
								}
								if(!(chit['_id'] in temDic)){
									temDic[chit['_id']] = {total : 0, _id: chit['_id']};
									temDic[chit['_id']]['chit_name'] = chit['name'];
									temDic[chit['_id']]['months'] = [];
								}
								temDic[chit['_id']]['months'].push(npay);
								temDic[chit['_id']]['total'] = npay['amount'] + temDic[chit['_id']]['total'];
								this.gridData.push(npay);
								this.totalCollections = this.totalCollections + npay['amount'];
							}
						}
				}
				}
			}
			}
		}
		this.chitCollectionData = Object.values(temDic);
	}

	// Reports can be reached either as a real routed page, or as a modal --
	// sometimes stacked on TOP of another already-open modal (e.g. opened
	// from within the Payment Status modal). Ionic's overlay layer sits
	// above the root router-outlet, so navigating to a routed page while
	// ANY modal in that stack is still open renders the new page underneath
	// it. Dismiss every open modal (not just this one) before navigating so
	// /customer-view always ends up on top and "back" lands on the real
	// page underneath the whole modal stack.
	private async dismissAllModals() {
		let top = await this.modalController.getTop();
		while (top) {
			await this.modalController.dismiss();
			top = await this.modalController.getTop();
		}
	}

	async openCustomer360(memberId: string) {
		if (!memberId) return;
		if (this.moduleFrom) {
			await this.dismissAllModals();
		}
		this.router.navigate(['/customer-view'], { queryParams: { id: memberId } });
	}

	public export(): void {

		var selectedDate:any =this.datepipe.transform(this.selectedDate, 'MMM d, y');
		
    let docDefinition:any = {
      content: [
        { text: `Collection Report ${selectedDate}`, style: "header", alignment: 'center' },
        {
          text:
            `Total Amount: ${this.formatAmount(Number(this.totalCollections))}`,
          style: "subheader",
					fillColor: '#eeffee'
        }
      ],

			styles: {
				header: {
					fontSize: 16,
					bold: true,
					margin: [0, 0, 0, 10]
				},
				subheader: {
					fontSize: 14,
					bold: true,
					margin: [0, 10, 0, 5]
				},
				tableExample: {
					margin: [0, 5, 0, 15]
				},
				tableHeader: {
					bold: true,
					fontSize: 12,
					color: 'black'
				}
			},
    };

		for(const chit of this.chitCollectionData){
			var tempDic:any = {text: `${chit['chit_name']} - ${this.formatAmount(Number(chit['total']))}`, fontSize: 14, bold: true, margin: [0, 20, 0, 8]};
			docDefinition['content'].push(tempDic)
			var tempTable:any={
				style: 'tableExample',
				table: {
					headerRows: 1,
					body: [
						[{text: 'Month', style: 'tableHeader'}, {text: 'Name', style: 'tableHeader'}, {text: 'Amount', style: 'tableHeader'}],
					]
				},
				layout: 'headerLineOnly'
			};

			for(const row of chit['months']){
				var tempList:any =[`${row['chit_no']} (${this.datepipe.transform(row['auction_time'], 'MMM d, y')})`, `${row['pay_user_name']?row['pay_user_name'].split('')[0]:'M'}${row['pay_user_no']} - ${row['pay_user_name']}`, this.formatAmount(Number(row['amount']))];
				tempTable['table']['body'].push(tempList);
			}
			docDefinition['content'].push(tempTable);

		}

		let fn:any = `Collection_Report_${this.datepipe.transform(this.selectedDate, 'MMM_d_y')}.pdf`;
		if (this.platform.is('hybrid')) {
      // On a device
      pdfMake.createPdf(docDefinition).getBase64(async (base64) => {
        await this.downloadPdf(base64, fn);
				//const savedFile:any = await this.savePdfToDevice(base64, fn);
					//await this.previewPdf(base64);
      //await this.openPdfFile(savedFile.uri);

      });
    } else {
    pdfMake.createPdf(docDefinition).download(fn);
		}
  }

	

	private async openPdfFile(filePath: string) {
    await Browser.open({ url: 'file://' + filePath });
  }


	private async savePdfToDevice(base64: string, fileName: string) {
    try {
      const result = await Filesystem.writeFile({
        path: fileName,
        data: base64,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
        recursive: true,
      });
    } catch (error) {
    }
  }

  private async previewPdf(base64: string) {
    const pdfBlob = this.base64ToBlob(base64, 'application/pdf');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    await Browser.open({ url: pdfUrl });
  }

  private base64ToBlob(base64: string, contentType: string) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: contentType });
  }

	private async downloadPdf(base64: string, fileName:string) {
    try {

			const result = await Filesystem.writeFile({
        path: fileName,
        data: base64,
        directory: Directory.Documents,
        recursive: true
      });
    } catch (error) {
    }
  }

	dismissModal(flg = false) {
		this.modalController.dismiss();
	}

}
