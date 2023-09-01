import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { IonicModule } from "@ionic/angular";

import { ChitViewPageRoutingModule } from "./chit-view-routing.module";

import { ChitViewPage } from "./chit-view.page";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ChitViewPageRoutingModule,
  ],
  declarations: [ChitViewPage],
})
export class ChitViewPageModule {}
