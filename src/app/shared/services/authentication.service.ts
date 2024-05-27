import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IonLoaderService } from './ion-loader.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { App } from '@capacitor/app';
import { Http } from '@capacitor-community/http';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  baseUrl: string = 'https://backend-app.contrivelabs.org/api/';//'https://chitapp-node-production.up.railway.app/api/';
  //'https://dizzy-puce-cap.cyclic.app/api/'; //https://chitnodeapp.herokuapp.com
  //baseUrl: string = 'http://localhost:4000/api/'; //"https://chitapp-node.onrender.com",
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  constructor(
    private router: Router,
    private http: HttpClient,
    private ionLoaderService: IonLoaderService,
    private storageService: StorageService,
    private storage: Storage
  ) {
    this.storage.create();
    this.currentUserSubject = new BehaviorSubject(
      this.storageService.get('currentUser').then((val: any) => {
        return val;
      })
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue() {
    console.log(this.currentUserSubject.value, 'currentUserValue');
    return this.currentUserSubject.value;
  }

  login(url = '', postdata: any, callback: any) {
    console.log(url, postdata, callback);
    let apiurl = [this.baseUrl, url].join('');
    this.ionLoaderService.simpleLoader();
    this.storageService.clear();
    this.http.post(apiurl, postdata).subscribe(
      async (res: any) => {
        console.log(res);
        this.ionLoaderService.dismissLoader();
        if ('message' in res && res['message'] == 'done') {
          console.log(res, 'res');
          let userDic = {
            user_id: res['id'],
            name: res['name'] || '',
            chitCount: res['chitCount'],
            edate: res['subscription_endtime'],
            subscriptionStatus: res['subscription'],
            subscriptionOver: res['subscription_over'],
            plan: res['plan'] || '',
            smsCount: res['smsCount'] || 20,
						smsSentCount: res['smsSentCount'] || 0,
          };
          await this.storageService.store('currentUser', userDic);
          this.currentUserSubject.next(userDic);
          callback(res);
        } else {
          this.currentUserSubject.next(null);
          callback(res);
        }
      },
      (error) => {
        this.ionLoaderService.dismissLoader();
        console.log(JSON.stringify(error));
        alert(JSON.stringify(error));
      }
    );

    /*const options = {
			url: apiurl,
			headers: { 'Content-Type': 'application/json' },
			data: postdata,
		  };
		  Http.post(options).then((response) => {
			var res = response['data'] || {};
			console.log(res);
				this.ionLoaderService.dismissLoader();
				if ('message' in res && res['message'] == 'done') {
					console.log(res, 'res');
					let userDic = {
						user_id: res['id'],
						chitCount: res['chitCount'],
						edate: res['subscription_endtime'],
						subscriptionStatus: res['subscription'],
						subscriptionOver: res['subscription_over'],
					};
					this.storageService.store('currentUser', userDic);
					this.currentUserSubject.next(userDic);
					callback(res);
				} else {
					this.currentUserSubject.next(null);
					callback(res);
				}
		  }).catch((error) => {
			this.ionLoaderService.dismissLoader();
				console.log(JSON.stringify(error));
				alert(JSON.stringify(error));
		  });*/
  }

  logout() {
    this.storageService.removeItem('currentUser');
    this.storageService.clear();
    this.router.navigateByUrl('/');
    App.exitApp();
    /*this.router.navigateByUrl('/', {
			skipLocationChange: true,
			replaceUrl: true,
		});*/
  }
}
