import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IonLoaderService } from './ion-loader.service';
import { Http } from '@capacitor-community/http';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  baseUrl: string =  'https://backend-app.contrivelabs.org/api/';//'https://chitapp-node-production.up.railway.app/api/';//'https://dizzy-puce-cap.cyclic.app/api/';
  //baseUrl = 'http://localhost:4000/api/';

  constructor(
    private http: HttpClient,
    private ionLoaderService: IonLoaderService
  ) {}

  postmethod = async (url = '', postdata: any, callback: any) => {
    let apiurl = [this.baseUrl, url].join('');
    this.ionLoaderService.simpleLoader();
    /*const options = {
			url: apiurl,
			headers: { 'Content-Type': 'application/json' },
			data: postdata,
		  };
		  Http.post(options).then((res) => {
			console.log('API Response:', res);
							//setTimeout(()=>{
								this.ionLoaderService.dismissLoader();
								//  }, 100)
								callback(res['data']);
		  }).catch((error) => {
			console.log('API Error:', error);
			// Handle the error here
			this.ionLoaderService.dismissLoader();
			console.log(JSON.stringify(error));
			alert(JSON.stringify(error));
		  });*/
    this.http.post(apiurl, postdata).subscribe(
      (res) => {
        //setTimeout(()=>{
        this.ionLoaderService.dismissLoader();
        //  }, 100)
        callback(res);
      },
      (error) => {
        this.ionLoaderService.dismissLoader();
        console.log(JSON.stringify(error));
        alert(JSON.stringify(error));
      }
    );
  };

  getmethod(url = '', postdata: any, callback: any) {
    let apiurl = [this.baseUrl, url].join('');
    console.log(apiurl, postdata);
    this.ionLoaderService.simpleLoader();
    this.http.get(apiurl, postdata).subscribe(
      (res) => {
        setTimeout(() => {
          this.ionLoaderService.dismissLoader();
        }, 100);
        callback(res);
      },
      (error) => {
        this.ionLoaderService.dismissLoader();
        console.log(error);
        //alert(error);
      }
    );
  }
}
