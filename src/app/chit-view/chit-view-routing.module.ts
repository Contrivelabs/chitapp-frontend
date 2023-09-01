import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChitViewPage } from './chit-view.page';

const routes: Routes = [
  {
    path: '',
    component: ChitViewPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChitViewPageRoutingModule {}
