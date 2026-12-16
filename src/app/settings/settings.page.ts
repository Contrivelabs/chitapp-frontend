import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import {
	AuthenticationService,
	StorageService,
	AppPreferencesService,
	ThemePreset,
	LanguageOption,
} from '../shared/services';
import { UserModalPage } from '../user-modal/user-modal.page';
import { OnboardingModalPage } from '../onboarding-modal/onboarding-modal.page';

@Component({
	selector: 'app-settings',
	templateUrl: './settings.page.html',
	styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
	currentUser: any = {};
	themes: ThemePreset[] = [];
	languages: LanguageOption[] = [];
	activeThemeKey: string = 'white';
	activeLanguageKey: string = 'en';

	constructor(
		private modalController: ModalController,
		private alertController: AlertController,
		public toastController: ToastController,
		private authenticationService: AuthenticationService,
		private storageService: StorageService,
		private appPreferencesService: AppPreferencesService
	) {
		this.authenticationService.currentUser.subscribe((x) => (this.currentUser = x));
		this.themes = this.appPreferencesService.themes;
		this.languages = this.appPreferencesService.languages;
	}

	async ngOnInit() {
		await this.storageService.get('currentUser').then((val: any) => {
			this.currentUser = val;
		});
		this.activeThemeKey = this.appPreferencesService.getStoredThemeKey();
		this.activeLanguageKey = this.appPreferencesService.getStoredLanguageKey();
	}

	async presentToast(m: string, t = 2000, c = 'dark') {
		const toast = await this.toastController.create({
			message: m,
			duration: t,
			color: c,
		});
		toast.present();
	}

	selectTheme(key: string) {
		this.appPreferencesService.applyTheme(key);
		this.activeThemeKey = key;
	}

	onLanguageChange(ev: any) {
		const key = (ev && ev.detail && ev.detail.value) || this.activeLanguageKey;
		this.activeLanguageKey = key;
		this.appPreferencesService.setLanguageKey(key);
		const lang = this.appPreferencesService.getLanguage(key);
		this.presentToast(
			lang.key === 'en'
				? 'Language preference saved.'
				: lang.native + ' saved. Full translation is coming soon — screens will stay in English until then.',
			2600
		);
	}

	async openMyAccount() {
		const modal = await this.modalController.create({
			component: UserModalPage,
			cssClass: '',
			componentProps: {
				edit: true,
				self: true,
				userData: {
					_id: this.currentUser?.user_id,
					name: this.currentUser?.name,
					mobile: '',
				},
			},
		});
		modal.onDidDismiss().then((res: any) => {
			const data = res && res.data;
			if (data && data.name) {
				this.authenticationService.updateCurrentUser({ name: data.name });
			}
		});
		return await modal.present();
	}

	async openDemoTour() {
		const modal = await this.modalController.create({
			component: OnboardingModalPage,
			cssClass: '',
		});
		return await modal.present();
	}

	logoutFunc = () => {
		this.alertController
			.create({
				cssClass: 'chz-alert',
				header: 'Logout confirmation',
				message: 'Do you want to logout of Chitz?',
				buttons: [
					{
						text: 'Cancel',
						role: 'cancel',
						cssClass: 'secondary',
						handler: () => {},
					},
					{
						text: 'Logout',
						handler: () => {
							this.authenticationService.logout();
						},
					},
				],
			})
			.then((res) => {
				res.present();
			});
	};
}
