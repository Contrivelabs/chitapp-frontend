import { Injectable } from '@angular/core';

export interface ThemePreset {
	key: string;
	label: string;
	// Accent
	primary: string;
	primaryTint: string;
	gradient: string;
	// Header/hero-card "peek" strip behind the gradient hero (see global.scss .chz-hero-back)
	heroBackGradient: string;
	// Page canvas + card surfaces (drives every page background app-wide)
	bg: string;
	surface: string;
	border: string;
	text: string;
	textMuted: string;
	// Floating glass tab bar (see app.component.scss .chz-tabbar)
	glassBg: string;
	glassBorder: string;
	// Payment-status chip backgrounds only — the status HUES themselves (paid=green,
	// partial=amber, due=slate-blue, overdue=red) intentionally stay identical across
	// every theme so payment state is always instantly recognizable. Only the pill
	// background is adapted here so those chips still read cleanly on a dark surface.
	statusPaidBg: string;
	statusPartialBg: string;
	statusDueBg: string;
	statusOverdueBg: string;
}

export interface LanguageOption {
	key: string;
	label: string;
	native: string;
}

const THEME_STORAGE_KEY = 'chz_theme_pref';
const LANGUAGE_STORAGE_KEY = 'chz_language_pref';

// Device-level appearance preferences (theme color / language choice).
// Deliberately NOT stored via StorageService: AuthenticationService's
// login()/logout() call storageService.clear() on every auth transition,
// which would silently reset these on every login. Plain localStorage
// keeps them tied to the device instead, independent of account state.
@Injectable({
	providedIn: 'root',
})
export class AppPreferencesService {
	readonly themes: ThemePreset[] = [
		{
			key: 'white',
			label: 'White',
			primary: '#2563eb',
			primaryTint: '#dbeafe',
			gradient: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
			heroBackGradient: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
			bg: '#f8f9fc',
			surface: '#ffffff',
			border: '#e5e7eb',
			text: '#111827',
			textMuted: '#6b7280',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'indigo',
			label: 'Indigo',
			primary: '#3e4685',
			primaryTint: '#e4e8f8',
			gradient: 'linear-gradient(135deg, #6fa3f2 0%, #3e4685 100%)',
			heroBackGradient: 'linear-gradient(135deg, #d3cdf3, #b7c0ee)',
			bg: '#efebfa',
			surface: '#ffffff',
			border: '#e6e8f2',
			text: '#1c1f33',
			textMuted: '#6b7290',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'emerald',
			label: 'Emerald',
			primary: '#0f9d63',
			primaryTint: '#e6f9f0',
			gradient: 'linear-gradient(135deg, #4ade80 0%, #0f9d63 100%)',
			heroBackGradient: 'linear-gradient(135deg, #bdeed7, #8fd9b8)',
			bg: '#e9f7f0',
			surface: '#ffffff',
			border: '#dcefe4',
			text: '#1c1f33',
			textMuted: '#6b7290',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'amber',
			label: 'Amber',
			primary: '#b7791f',
			primaryTint: '#fff4e0',
			gradient: 'linear-gradient(135deg, #fbbf60 0%, #b7791f 100%)',
			heroBackGradient: 'linear-gradient(135deg, #fce2b0, #f5c477)',
			bg: '#fdf3e3',
			surface: '#ffffff',
			border: '#f2e4cc',
			text: '#1c1f33',
			textMuted: '#6b7290',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'rose',
			label: 'Rose',
			primary: '#be185d',
			primaryTint: '#fce7f3',
			gradient: 'linear-gradient(135deg, #f472b6 0%, #be185d 100%)',
			heroBackGradient: 'linear-gradient(135deg, #f9c9de, #f0a0c3)',
			bg: '#fdeaf1',
			surface: '#ffffff',
			border: '#f5dbe6',
			text: '#1c1f33',
			textMuted: '#6b7290',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'slate',
			label: 'Slate',
			primary: '#3d4759',
			primaryTint: '#e7e9ed',
			gradient: 'linear-gradient(135deg, #7c8798 0%, #3d4759 100%)',
			heroBackGradient: 'linear-gradient(135deg, #d7dce3, #b9c1cc)',
			bg: '#eef0f3',
			surface: '#ffffff',
			border: '#dfe2e7',
			text: '#1c1f33',
			textMuted: '#6b7290',
			glassBg: 'rgba(255, 255, 255, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.6)',
			statusPaidBg: '#e6f9f0',
			statusPartialBg: '#fff4e0',
			statusDueBg: '#eef0f7',
			statusOverdueBg: '#fdecec',
		},
		{
			key: 'dark',
			label: 'Dark',
			primary: '#7c93ff',
			primaryTint: '#232a4a',
			gradient: 'linear-gradient(135deg, #8fa4ff 0%, #5a6fd6 100%)',
			heroBackGradient: 'linear-gradient(135deg, #262b52, #1c2040)',
			bg: '#12141f',
			surface: '#1c2033',
			border: '#2a2e47',
			text: '#f3f4f8',
			textMuted: '#9297b5',
			glassBg: 'rgba(28, 32, 51, 0.72)',
			glassBorder: 'rgba(255, 255, 255, 0.08)',
			statusPaidBg: 'rgba(15, 157, 99, 0.18)',
			statusPartialBg: 'rgba(183, 121, 31, 0.2)',
			statusDueBg: 'rgba(146, 151, 181, 0.16)',
			statusOverdueBg: 'rgba(209, 69, 59, 0.2)',
		},
	];

	readonly languages: LanguageOption[] = [
		{ key: 'en', label: 'English', native: 'English' },
		{ key: 'ta', label: 'Tamil', native: 'தமிழ்' },
		{ key: 'hi', label: 'Hindi', native: 'हिंदी' },
		{ key: 'te', label: 'Telugu', native: 'తెలుగు' },
		{ key: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
	];

	getStoredThemeKey(): string {
		try {
			return localStorage.getItem(THEME_STORAGE_KEY) || 'white';
		} catch (e) {
			return 'white';
		}
	}

	getTheme(key: string): ThemePreset {
		return this.themes.find((t) => t.key === key) || this.themes[0];
	}

	applyTheme(key: string) {
		const theme = this.getTheme(key);
		const root = document.documentElement;
		// Native controls (date inputs and their calendar icon, autofill) follow the
		// app theme instead of the phone's own light/dark setting.
		root.style.setProperty('color-scheme', theme.key === 'dark' ? 'dark' : 'light');
		// Accent
		root.style.setProperty('--chz-primary', theme.primary);
		root.style.setProperty('--chz-primary-tint', theme.primaryTint);
		root.style.setProperty('--chz-gradient-primary', theme.gradient);
		root.style.setProperty('--chz-hero-back-gradient', theme.heroBackGradient);
		// Page canvas + surfaces — every page/modal already reads these tokens,
		// so setting them here is what actually makes backgrounds theme-aware.
		root.style.setProperty('--chz-bg', theme.bg);
		root.style.setProperty('--chz-surface', theme.surface);
		root.style.setProperty('--chz-border', theme.border);
		root.style.setProperty('--chz-text', theme.text);
		root.style.setProperty('--chz-text-muted', theme.textMuted);
		// Floating tab bar glass
		root.style.setProperty('--chz-glass-bg', theme.glassBg);
		root.style.setProperty('--chz-glass-border', theme.glassBorder);
		// Status chip backgrounds only (hues stay fixed everywhere on purpose)
		root.style.setProperty('--chz-status-paid-bg', theme.statusPaidBg);
		root.style.setProperty('--chz-status-partial-bg', theme.statusPartialBg);
		root.style.setProperty('--chz-status-due-bg', theme.statusDueBg);
		root.style.setProperty('--chz-status-overdue-bg', theme.statusOverdueBg);
		try {
			localStorage.setItem(THEME_STORAGE_KEY, theme.key);
		} catch (e) {}
	}

	applyStoredTheme() {
		this.applyTheme(this.getStoredThemeKey());
	}

	getStoredLanguageKey(): string {
		try {
			return localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'en';
		} catch (e) {
			return 'en';
		}
	}

	getLanguage(key: string): LanguageOption {
		return this.languages.find((l) => l.key === key) || this.languages[0];
	}

	setLanguageKey(key: string) {
		try {
			localStorage.setItem(LANGUAGE_STORAGE_KEY, key);
		} catch (e) {}
	}
}
