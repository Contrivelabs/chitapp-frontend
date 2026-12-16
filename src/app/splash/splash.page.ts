import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'app-splash',
	templateUrl: './splash.page.html',
	styleUrls: ['./splash.page.scss'],
})
export class SplashPage implements OnInit, OnDestroy {
	private redirectTimer: any;

	constructor(private router: Router) {}

	ngOnInit() {
		// Purely cosmetic entry screen — hands off to the login page after a
		// short brand moment. If a session already exists, AppComponent's
		// existing startup check independently navigates to 'home' and takes
		// over, exactly as it already does when landing on the login page.
		this.redirectTimer = setTimeout(() => {
			this.router.navigateByUrl('login', { replaceUrl: true });
		}, 1400);
	}

	ngOnDestroy() {
		if (this.redirectTimer) {
			clearTimeout(this.redirectTimer);
		}
	}
}
