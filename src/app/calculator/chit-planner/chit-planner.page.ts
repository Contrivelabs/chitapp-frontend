import { Component } from '@angular/core';
import { NavController, ModalController, ToastController } from '@ionic/angular';
import { ApiService, StorageService, CalculatorService } from '../../shared/services';
import { previewChitPlan, PlanMonthPreview } from '../../shared/utils/chit-calculator-engine.util';
import { ChitModalPage } from '../../chit-modal/chit-modal.page';

// Chit Planner (spec Mode 2): projects a full month-by-month schedule for a
// NEW chit shape, and separately lets the organizer pull up real Historical
// Auction Data for an EXISTING chit they already run -- the two are kept
// visually and functionally distinct so a projection is never confused with
// a historical fact (spec: historical data must never be presented as "your
// next auction will be X").
@Component({
	selector: 'app-chit-planner',
	templateUrl: './chit-planner.page.html',
	styleUrls: ['./chit-planner.page.scss'],
})
export class ChitPlannerPage {
	// Projection inputs
	chitAmount: number | null = null;
	totalUsers: number | null = null;
	totalMonths: number | null = null;
	assumedDiscountPercent: number = 0;

	planValid: boolean = false;
	planMonths: PlanMonthPreview[] = [];
	planMessage: string = '';
	saving: boolean = false;

	// Historical Auction Data
	myChits: any[] = [];
	selectedChitId: string | null = null;
	historyLoading: boolean = false;
	history: any = null;
	historyError: string = '';

	c_user: string = '';

	constructor(
		private apiService: ApiService,
		private storageService: StorageService,
		private calculatorService: CalculatorService,
		private navCtrl: NavController,
		private modalController: ModalController,
		private toastController: ToastController
	) {}

	async ionViewWillEnter() {
		const currentUser: any = await this.storageService.get('currentUser');
		this.c_user = (currentUser && currentUser['user_id']) || '';
		this.loadMyChits();
	}

	goBack() {
		this.navCtrl.back();
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	// ---------------- Projection ----------------
	onInputChange() {
		if (!this.chitAmount || !this.totalUsers || !this.totalMonths) {
			this.planValid = false;
			this.planMonths = [];
			return;
		}
		const result = previewChitPlan(Number(this.chitAmount), Number(this.totalUsers), Number(this.totalMonths), Number(this.assumedDiscountPercent) || 0);
		this.planValid = result.valid;
		this.planMonths = result.months;
		this.planMessage = result.message || '';
	}

	get totalDividendPool(): number {
		return this.planMonths.reduce((s, m) => s + m.kaserAmount * (this.totalUsers || 0), 0);
	}

	get totalInstallmentIfNeverWin(): number {
		return this.planMonths.reduce((s, m) => s + m.payAmount, 0);
	}

	saveScenario() {
		if (!this.planValid) return;
		this.saving = true;
		this.calculatorService.saveScenario(
			{
				mode: 'planner',
				inputs: { chitAmount: this.chitAmount, totalUsers: this.totalUsers, totalMonths: this.totalMonths, assumedMonthlyDiscountPercent: this.assumedDiscountPercent },
			},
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

	// Create Chit prefill (spec Step 5) -- opens the SAME modal/component the
	// rest of the app already uses to create a chit (home.page.ts does the
	// exact same modalController.create({component: ChitModalPage}) call),
	// just with the projection's numbers pre-filled. The organizer still has
	// to review every field and tap Submit themselves -- nothing here ever
	// calls the chit-creation API directly.
	async createChitFromPlan() {
		if (!this.planValid) return;
		const modal = await this.modalController.create({
			component: ChitModalPage,
			componentProps: {
				prefillData: {
					chit_amount: this.chitAmount,
					total_users: this.totalUsers,
					total_month: this.totalMonths,
				},
			},
		});
		return await modal.present();
	}

	// ---------------- Historical Auction Data ----------------
	loadMyChits() {
		this.apiService.postmethod('chit/all', { c_user: this.c_user }, (res: any) => {
			if (res && res.message === 'done') {
				this.myChits = res.data || [];
			}
		});
	}

	onChitSelected() {
		this.history = null;
		this.historyError = '';
		if (!this.selectedChitId) return;
		this.historyLoading = true;
		this.calculatorService.history(this.selectedChitId, (res: any) => {
			this.historyLoading = false;
			if (res && res.code === 'FEATURE_LOCKED') {
				this.historyError = res.text || 'Historical data is available on your plan.';
				return;
			}
			if (res && res.success) {
				this.history = res.history;
			} else {
				this.historyError = (res && res.text) || 'Could not load auction history for this chit.';
			}
		});
	}

	fmt(v: number | null | undefined): string {
		if (v === null || v === undefined || !Number.isFinite(v)) return '—';
		return '₹' + Math.round(v).toLocaleString('en-IN');
	}
}
