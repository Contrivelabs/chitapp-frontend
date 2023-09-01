import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChitmonthModalPage } from './chitmonth-modal.page';

const routes: Routes = [
  {
    path: '',
    component: ChitmonthModalPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChitmonthModalPageRoutingModule {}
