import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

// A tiny pub/sub so any screen that just changed payment data (pay-modal
// today; any future payment-entry point tomorrow) can tell every
// currently-open Reports screen "your numbers are stale" without holding a
// direct reference to each other. Every report page already reloads live
// from the backend on ionViewWillEnter (Ionic keeps pages in the nav stack,
// so a normal navigation back to a report re-fetches fresh numbers on its
// own) -- this additionally covers the one case that wouldn't: a report
// screen still sitting open in the background (e.g. underneath a payment
// modal) that should reflect a payment recorded without the user ever
// leaving and re-entering it.
@Injectable({
	providedIn: 'root',
})
export class ReportsRefreshService {
	private paymentRecordedSource = new Subject<void>();
	readonly paymentRecorded$: Observable<void> = this.paymentRecordedSource.asObservable();

	notifyPaymentRecorded() {
		this.paymentRecordedSource.next();
	}
}
