import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MessagePageRoutingModule } from './message-routing.module';

import { MessagePage } from './message.page';
import { DatePipe } from '@angular/common';
import { AvatarComponent } from '../shared/components/avatar/avatar.component';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, MessagePageRoutingModule, AvatarComponent],
	declarations: [MessagePage],
	providers: [DatePipe],
})
export class MessagePageModule {}
