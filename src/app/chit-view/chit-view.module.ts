import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { IonicModule } from "@ionic/angular";

import { ChitViewPageRoutingModule } from "./chit-view-routing.module";

import { ChitViewPage } from "./chit-view.page";
import { ProgressRingComponent } from "../shared/components/progress-ring/progress-ring.component";
import { AvatarComponent } from "../shared/components/avatar/avatar.component";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ChitViewPageRoutingModule,
    ProgressRingComponent,
    AvatarComponent,
  ],
  declarations: [ChitViewPage],
})
export class ChitViewPageModule {}
