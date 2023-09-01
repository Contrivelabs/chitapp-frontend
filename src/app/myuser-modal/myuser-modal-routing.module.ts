import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MyuserModalPage } from './myuser-modal.page';

const routes: Routes = [
  {
    path: '',
    component: MyuserModalPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MyuserModalPageRoutingModule {}
