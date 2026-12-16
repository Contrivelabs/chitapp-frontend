// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
//
// This is the DEVELOPMENT config (used by `ng serve` / a plain `ng build`
// with no --configuration flag). `apiBaseUrl` is the one place the backend
// URL is set for every service in the app (ApiService, AuthenticationService,
// etc.) -- switch it here while developing, uncomment whichever line you
// need. A production build never reads this file; it always uses
// environment.prod.ts instead, so this can be left pointing at whatever's
// convenient for local development without any risk to a prod build.

export const environment = {
  production: false,
  apiBaseUrl: 'https://backend-app.contrivelabs.org/api/',
   //apiBaseUrl: 'http://localhost:4000/api/',
  // apiBaseUrl: 'https://chitapp-node-production.up.railway.app/api/',
  // apiBaseUrl: 'https://dizzy-puce-cap.cyclic.app/api/',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
