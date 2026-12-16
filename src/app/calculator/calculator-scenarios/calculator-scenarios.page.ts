import { Component } from '@angular/core';
import { NavController, ToastController, AlertController } from '@ionic/angular';
import { CalculatorService } from '../../shared/services';

// Saved Scenarios list. A scenario is stored in its own collection
// (calculator_scenario_mgmt) -- this page only ever reads/deletes from
// there, never from Payment/Chit/Ledger.
@Component({
	selector: 'app-calculator-scenarios',
	templateUrl: './calculator-scenarios.page.html',
	styleUrls: ['./calculator-scenarios.page.scss'],
})
export class CalculatorScenariosPage {
	loading: boolean = true;
	errorText: string = '';
	locked: boolean = false;
	rows: any[] = [];
	expandedId: string | null = null;

	constructor(private calculatorService: CalculatorService, private navCtrl: NavController, private toastController: ToastController, private alertController: AlertController) {}

	ionViewWillEnter() {
		this.load();
	}

	goBack() {
		this.navCtrl.back();
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	load(event?: any) {
		this.loading = true;
		this.errorText = '';
		this.calculatorService.listScenarios({}, (res: any) => {
			this.loading = false;
			event?.target?.complete();
			if (res && res.code === 'FEATURE_LOCKED') {
				this.locked = true;
				this.errorText = res.text || 'Saved scenarios are available on a higher plan.';
				return;
			}
			if (res && res.success) {
				this.rows = res.data || [];
			} else {
				this.errorText = (res && res.text) || 'Unable to load saved scenarios right now.';
			}
		});
	}

	toggle(row: any) {
		this.expandedId = this.expandedId === row._id ? null : row._id;
	}

	async remove(row: any, ev: Event) {
		ev.stopPropagation();
		const alert = await this.alertController.create({
			header: 'Delete scenario?',
			message: `Delete "${row.name}"? This cannot be undone.`,
			buttons: [
				{ text: 'Cancel', role: 'cancel' },
				{
					text: 'Delete',
					role: 'destructive',
					handler: () => {
						this.calculatorService.deleteScenario(row._id, (res: any) => {
							if (res && res.success) {
								this.rows = this.rows.filter((r) => r._id !== row._id);
								this.presentToast('Scenario deleted.', 1800, 'success');
							} else {
								this.presentToast((res && res.text) || 'Could not delete this scenario.', 2500, 'danger');
							}
						});
					},
				},
			],
		});
		await alert.present();
	}

	fmt(v: number | null | undefined): string {
		if (v === null || v === undefined || !Number.isFinite(v)) return '—';
		return '₹' + Math.round(v).toLocaleString('en-IN');
	}
}
