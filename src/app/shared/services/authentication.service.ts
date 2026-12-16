import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IonLoaderService } from './ion-loader.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { App } from '@capacitor/app';
import { Http } from '@capacitor-community/http';
import { Storage } from '@ionic/storage-angular';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  // Same source of truth as ApiService -- see src/environments/environment.ts.
  baseUrl: string = environment.apiBaseUrl;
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
    // BUG FIX: this used to seed the BehaviorSubject with the *Promise*
    // returned by storageService.get() instead of its resolved value, so
    // every subscriber's first emission was a Promise object rather than
    // the actual stored user (silently breaking any code that read a field
    // off it before the next .next() call, e.g. right after an app reload).
    // Seed with null and push the real value once the storage read resolves.
    this.currentUserSubject = new BehaviorSubject<any>(null);
    this.currentUser = this.currentUserSubject.asObservable();
    this.storageService.get('currentUser').then((val: any) => {
      this.currentUserSubject.next(val);
    });
  }

  public get currentUserValue() {
    return this.currentUserSubject.value;
  }

  // Additive helper — lets a page (e.g. Settings > My Account) patch fields
  // on the already-logged-in user (name/mobile edits) without going through
  // login(), so every subscriber (header greetings, sidebar, etc.) reflects
  // the change immediately. Does not touch login()/logout()/currentUserValue.
  async updateCurrentUser(patch: any) {
    // Merge onto the persisted value (ground truth in storage) rather than
    // this.currentUserSubject.value -- avoids ever depending on the
    // BehaviorSubject's async seeding having already completed.
    const existing: any = (await this.storageService.get('currentUser')) || {};
    const merged = Object.assign({}, existing, patch);
    await this.storageService.store('currentUser', merged);
    this.currentUserSubject.next(merged);
    return merged;
  }

  login(url = '', postdata: any, callback: any) {
    let apiurl = [this.baseUrl, url].join('');
    this.ionLoaderService.simpleLoader();
    this.storageService.clear();
    this.http.post(apiurl, postdata).subscribe(
      async (res: any) => {
        this.ionLoaderService.dismissLoader();
        if ('message' in res && res['message'] == 'done') {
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
						token: res['token'] || '',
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
				this.ionLoaderService.dismissLoader();
				if ('message' in res && res['message'] == 'done') {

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
