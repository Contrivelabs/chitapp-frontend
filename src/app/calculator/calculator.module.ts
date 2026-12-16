import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CalculatorPageRoutingModule } from './calculator-routing.module';
import { CalculatorHomePage } from './calculator-home/calculator-home.page';
import { QuickCalculatorPage } from './quick-calculator/quick-calculator.page';
import { ChitPlannerPage } from './chit-planner/chit-planner.page';
import { CalculatorScenariosPage } from './calculator-scenarios/calculator-scenarios.page';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, CalculatorPageRoutingModule, EmptyStateComponent],
	declarations: [CalculatorHomePage, QuickCalculatorPage, ChitPlannerPage, CalculatorScenariosPage],
})
export class CalculatorPageModule {}
