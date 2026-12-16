import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { OnboardingModalPageRoutingModule } from './onboarding-modal-routing.module';

import { OnboardingModalPage } from './onboarding-modal.page';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		OnboardingModalPageRoutingModule,
	],
	declarations: [OnboardingModalPage],
})
export class OnboardingModalPageModule {}
