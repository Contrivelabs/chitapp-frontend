import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular';
import { CalculatorService } from '../../shared/services';
import { previewAuctionSplit, previewBaseInstallment, QuickSplitPreview } from '../../shared/utils/chit-calculator-engine.util';

// Quick Calculator (spec Mode 1): "if this month's auction goes for X, what
// does everyone pay and what's the dividend?" Live preview is computed
// entirely client-side (previewAuctionSplit -- a mirror of the one real
// backend formula) so it updates on every keystroke with no network call.
// The backend is only called (a) debounced, to confirm the authoritative
// result, and (b) when the user actually saves a scenario, which always
// recomputes server-side rather than trusting this preview.
@Component({
	selector: 'app-quick-calculator',
	templateUrl: './quick-calculator.page.html',
	styleUrls: ['./quick-calculator.page.scss'],
})
export class QuickCalculatorPage {
	chitAmount: number | null = null;
	totalUsers: number | null = null;
	takenAmount: number | null = null;

	preview: QuickSplitPreview | null = null;
	baseInstallment: number | null = null;
	confirming: boolean = false;
	confirmed: boolean = false;
	saving: boolean = false;

	private confirmDebounce: any;

	constructor(private calculatorService: CalculatorService, private router: Router, private navCtrl: NavController, private toastController: ToastController) {}

	goBack() {
		this.navCtrl.back();
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	onInputChange() {
		this.confirmed = false;
		this.baseInstallment = this.chitAmount && this.totalUsers ? previewBaseInstallment(Number(this.chitAmount), Number(this.totalUsers)) : null;

		if (this.chitAmount && this.totalUsers && this.takenAmount) {
			this.preview = previewAuctionSplit(Number(this.chitAmount), Number(this.totalUsers), Number(this.takenAmount));
		} else {
			this.preview = null;
		}

		// Debounced authoritative confirmation -- never fires on every
		// keystroke (spec requirement), only ~450ms after typing pauses.
		clearTimeout(this.confirmDebounce);
		if (this.preview && this.preview.valid) {
			this.confirmDebounce = setTimeout(() => this.confirmWithBackend(), 450);
		}
	}

	confirmWithBackend() {
		if (!this.chitAmount || !this.totalUsers || !this.takenAmount) return;
		this.confirming = true;
		this.calculatorService.quick(
			{ chitAmount: Number(this.chitAmount), totalUsers: Number(this.totalUsers), takenAmount: Number(this.takenAmount) },
			(res: any) => {
				this.confirming = false;
				if (res && res.code === 'FEATURE_LOCKED') {
					this.presentToast(res.text || 'The Chit Calculator is available on your plan.', 3000, 'warning');
					return;
				}
				if (res && res.success && res.result && res.result.valid) {
					// Server-confirmed -- should always match the local preview
					// exactly (same engine, same formula); if it ever doesn't,
					// trust the server's numbers.
					this.preview = res.result;
					this.confirmed = true;
				}
			}
		);
	}

	saveScenario() {
		if (!this.preview || !this.preview.valid) return;
		this.saving = true;
		this.calculatorService.saveScenario(
			{ mode: 'quick', inputs: { chitAmount: this.chitAmount, totalUsers: this.totalUsers, takenAmount: this.takenAmount } },
			(res: any) => {
				this.saving = false;
				if (res && res.code === 'FEATURE_LOCKED') {
					this.presentToast(res.text || 'Saving scenarios requires an upgrade.', 3000, 'warning');
					return;
				}
				if (res && res.success) {
					this.presentToast('Scenario saved.', 2000, 'success');
				} else {
					this.presentToast((res && res.text) || 'Could not save this scenario.', 2500, 'danger');
				}
			}
		);
	}

	openPlanner() {
		this.router.navigateByUrl('/calculator/planner');
	}

	fmt(v: number | null | undefined): string {
		if (v === null || v === undefined || !Number.isFinite(v)) return '—';
		return '₹' + Math.round(v).toLocaleString('en-IN');
	}
}
