import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalController } from '@ionic/angular';

interface OnboardingSlide {
	icon: string;
	title: string;
	message: string;
}

@Component({
	selector: 'app-onboarding-modal',
	templateUrl: './onboarding-modal.page.html',
	styleUrls: ['./onboarding-modal.page.scss'],
})
export class OnboardingModalPage implements OnInit {
	@ViewChild('track', { static: false }) track?: ElementRef<HTMLDivElement>;

	slides: OnboardingSlide[] = [
		{
			icon: 'file-tray-full-outline',
			title: 'Create & manage chits',
			message:
				'Set up chit groups, track the monthly auction, and see who has been paid at a glance.',
		},
		{
			icon: 'people-outline',
			title: 'Add your members',
			message:
				'Keep one shared contact list of members and add any of them to a chit in seconds.',
		},
		{
			icon: 'wallet-outline',
			title: 'Track payments easily',
			message:
				'Record a payment per member per month and watch dues and totals update automatically.',
		},
		{
			icon: 'document-text-outline',
			title: 'Reports & reminders',
			message:
				'Export a collection report anytime, and message members who still owe a payment.',
		},
	];

	activeIndex: number = 0;

	constructor(private modalController: ModalController) {}

	ngOnInit() {}

	onTrackScroll(ev: Event) {
		const el = ev.target as HTMLDivElement;
		if (!el || !el.clientWidth) return;
		this.activeIndex = Math.round(el.scrollLeft / el.clientWidth);
	}

	goTo(index: number) {
		const el = this.track?.nativeElement;
		if (!el) return;
		const clamped = Math.max(0, Math.min(index, this.slides.length - 1));
		el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
		this.activeIndex = clamped;
	}

	next() {
		if (this.activeIndex >= this.slides.length - 1) {
			this.dismissModal();
			return;
		}
		this.goTo(this.activeIndex + 1);
	}

	dismissModal() {
		this.modalController.dismiss();
	}
}
