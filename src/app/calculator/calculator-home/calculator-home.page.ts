import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';

// Smart Chit Calculator -- mode picker (spec: Quick Calculator, Chit
// Planner). AI Calculator is deliberately not offered here -- deferred per
// Step-1 scope decision, since Chitz AI does not exist anywhere in this app.
@Component({
	selector: 'app-calculator-home',
	templateUrl: './calculator-home.page.html',
	styleUrls: ['./calculator-home.page.scss'],
})
export class CalculatorHomePage {
	constructor(private router: Router, private navCtrl: NavController) {}

	goBack() {
		this.navCtrl.back();
	}

	open(path: string) {
		this.router.navigateByUrl(`/calculator/${path}`);
	}
}
