import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChitModalPage } from './chit-modal.page';

const routes: Routes = [
  {
    path: '',
    component: ChitModalPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChitModalPageRoutingModule {}
