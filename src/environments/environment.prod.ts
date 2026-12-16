// PRODUCTION config. `ng build --configuration production` (the standard
// prod build) replaces environment.ts with this file, so apiBaseUrl here is
// what ships to real users regardless of whatever is currently active in
// environment.ts for local development. Keep this pointed at the live
// backend at all times.

export const environment = {
  production: true,
  apiBaseUrl: 'https://backend-app.contrivelabs.org/api/',
};
