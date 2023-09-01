import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PayuserPage } from './payuser.page';

const routes: Routes = [
  {
    path: '',
    component: PayuserPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PayuserPageRoutingModule {}
