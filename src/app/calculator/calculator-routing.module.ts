import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CalculatorHomePage } from './calculator-home/calculator-home.page';
import { QuickCalculatorPage } from './quick-calculator/quick-calculator.page';
import { ChitPlannerPage } from './chit-planner/chit-planner.page';
import { CalculatorScenariosPage } from './calculator-scenarios/calculator-scenarios.page';

const routes: Routes = [
	{ path: '', component: CalculatorHomePage },
	{ path: 'quick', component: QuickCalculatorPage },
	{ path: 'planner', component: ChitPlannerPage },
	{ path: 'scenarios', component: CalculatorScenariosPage },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class CalculatorPageRoutingModule {}
