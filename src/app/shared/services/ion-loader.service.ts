import { Injectable } from '@angular/core';
import { LoadingController } from '@ionic/angular';

// Shared global "Loading..." overlay used by ApiService/AuthenticationService
// around every HTTP call. Reference-counted so that overlapping requests
// (e.g. a page firing two postmethod calls back to back, or two pages'
// requests landing at once) share ONE overlay instead of stacking multiple
// LoadingController instances.
//
// This has been rewritten once already (see git history) to fix
// `loadingController.dismiss()` with no target closing the wrong overlay.
// This second pass fixes a live-observed race in that rewrite: creating and
// presenting an Ionic overlay is genuinely slower (DOM attach + animation)
// than a fast-failing HTTP request (e.g. nothing listening on the backend
// port at all -- a connection refused on localhost returns almost
// instantly). If dismissLoader() ran while simpleLoader() was still
// awaiting loadingController.create(), the old code's `!!this.loaderEl`
// check saw `loaderEl` as still null (not yet assigned) and treated the
// dismiss as a no-op, relying on a later self-check inside simpleLoader()
// to catch it -- which is exactly the code path this rewrite makes
// airtight, by tracking the in-progress creation itself (not just its
// eventual result) so a dismiss that arrives mid-creation can settle
// against the SAME overlay instance instead of missing it. A 15s safety
// timer is also added as a hard backstop: whatever the cause, a full-screen
// overlay silently blocking every click and keystroke on the page
// underneath it (which is exactly what this looked like live -- a stuck
// "Loading..." modal over Overdue Report's search box, swallowing all
// input) is worse than one rare case of it disappearing a little early.
@Injectable({
	providedIn: 'root',
})
export class IonLoaderService {
	private activeCount = 0;
	private current: Promise<HTMLIonLoadingElement | null> | null = null;
	private safetyTimer: ReturnType<typeof setTimeout> | undefined;

	constructor(public loadingController: LoadingController) {}

	async simpleLoader() {
		this.activeCount++;
		if (this.activeCount > 1 || this.current) {
			// Already showing (or already being created/presented) for another
			// in-flight request -- share it rather than starting a second one.
			return;
		}
		this.current = this.createAndPresent();
		await this.current;
	}

	async dismissLoader() {
		this.activeCount = Math.max(0, this.activeCount - 1);
		if (this.activeCount > 0 || !this.current) {
			return;
		}
		await this.closeCurrent();
	}

	private async createAndPresent(): Promise<HTMLIonLoadingElement | null> {
		try {
			const loader = await this.loadingController.create({ message: 'Loading...' });
			await loader.present();
			clearTimeout(this.safetyTimer);
			this.safetyTimer = setTimeout(() => this.closeCurrent(), 15000);
			if (this.activeCount <= 0) {
				// Every request that needed this already finished while it was
				// still being created/presented -- close it right back up.
				clearTimeout(this.safetyTimer);
				this.current = null;
				await loader.dismiss().catch(() => {});
				return null;
			}
			return loader;
		} catch {
			this.current = null;
			return null;
		}
	}

	private async closeCurrent() {
		clearTimeout(this.safetyTimer);
		const pending = this.current;
		this.current = null;
		this.activeCount = 0;
		if (!pending) return;
		const loader = await pending.catch(() => null);
		if (loader) await loader.dismiss().catch(() => {});
	}
}
