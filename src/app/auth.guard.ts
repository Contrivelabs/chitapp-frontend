import { CanActivate, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { Injectable } from '@angular/core';
import { StorageService} from './shared/services';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private storage: Storage, private router: Router, private storageService: StorageService,) {}

  async canActivate() {
    // Check if the session information is stored in local storage
    let currentUser:any = {};
    await this.storageService.get(('currentUser')).then((val)=>{
        console.log('authval', val)
        currentUser = val;
    });
    if (currentUser && Object.keys(currentUser).length) {
      // Return true if the session information is present
      return true;
    } else {
      // Navigate to the login page if the session information is not present
      this.router.navigateByUrl('login');
      return false;
    }
  }
}
