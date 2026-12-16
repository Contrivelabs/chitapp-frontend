import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IonLoaderService } from './ion-loader.service';
import { Http } from '@capacitor-community/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // Single source of truth for the backend URL -- set in
  // src/environments/environment.ts (dev) and environment.prod.ts (prod).
  // A production build always picks up environment.prod.ts automatically
  // (see angular.json fileReplacements), so this never needs to change here.
  baseUrl: string = environment.apiBaseUrl;

  constructor(
    private http: HttpClient,
    private ionLoaderService: IonLoaderService
  ) {}

  // headers is optional and additive — every existing caller omits it and
  // gets byte-identical behavior to before. Only callers that pass it (the
  // new subscription endpoints, which require a Bearer token) get the
  // friendlier error handling below instead of a raw alert().
  postmethod = async (url = '', postdata: any, callback: any, headers?: { [key: string]: string }) => {
    let apiurl = [this.baseUrl, url].join('');
    this.ionLoaderService.simpleLoader();
    /*const options = {
			url: apiurl,
			headers: { 'Content-Type': 'application/json' },
			data: postdata,
		  };
		  Http.post(options).then((res) => {
							//setTimeout(()=>{
								this.ionLoaderService.dismissLoader();
								//  }, 100)
								callback(res['data']);
		  }).catch((error) => {
			// Handle the error here
			this.ionLoaderService.dismissLoader();
			alert(JSON.stringify(error));
		  });*/
    const options = headers ? { headers } : {};
    this.http.post(apiurl, postdata, options).subscribe(
      (res) => {
        //setTimeout(()=>{
        this.ionLoaderService.dismissLoader();
        //  }, 100)
        callback(res);
      },
      (error) => {
        this.ionLoaderService.dismissLoader();
        if (headers) {
          callback((error && error.error) || { text: 'Something went wrong. Please try again.' });
        } else {
          alert(JSON.stringify(error));
        }
      }
    );
  };

  // Was dead code (never called anywhere in the app) with an actual bug --
  // the old `postdata` param was being passed positionally as HttpClient's
  // *options* object, not as query params. Rewritten properly for the new
  // Customer 360 endpoints (the first real GETs in this app): `params` is a
  // genuine query-string object and `headers` is optional/additive, same
  // convention as postmethod's headers param.
  // showLoader defaults to true (every existing caller keeps showing the
  // shared full-screen "Loading..." overlay, byte-identical behavior to
  // before). Pass false for a request that shouldn't visually interrupt the
  // screen -- e.g. a search-as-you-type reload firing every time the user
  // pauses for a moment, where a screen-covering modal stealing focus from
  // the input the user is actively typing into is worse than no loader at
  // all.
  getmethod = async (
    url = '',
    params: { [key: string]: any } = {},
    callback: any,
    headers?: { [key: string]: string },
    showLoader: boolean = true
  ) => {
    let apiurl = [this.baseUrl, url].join('');
    if (showLoader) this.ionLoaderService.simpleLoader();
    const options: any = {};
    if (headers) options.headers = headers;
    if (params && Object.keys(params).length) {
      const cleaned: { [key: string]: string } = {};
      Object.keys(params).forEach((k) => {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          cleaned[k] = String(params[k]);
        }
      });
      options.params = cleaned;
    }
    this.http.get(apiurl, options).subscribe(
      (res) => {
        if (showLoader) this.ionLoaderService.dismissLoader();
        callback(res);
      },
      (error) => {
        if (showLoader) this.ionLoaderService.dismissLoader();
        callback((error && error.error) || { text: 'Something went wrong. Please try again.' });
      }
    );
  };
}
