import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular';
import { Customer360Service, Customer360Data, ReportExportService } from '../shared/services';

@Component({
	selector: 'app-customer-view',
	templateUrl: './customer-view.page.html',
	styleUrls: ['./customer-view.page.scss'],
})
export class CustomerViewPage implements OnInit {
	memberId: string = '';
	loading: boolean = true;
	notFound: boolean = false;
	data: Customer360Data | null = null;

	// Payment history (paginated ledger, loaded on demand)
	payments: any[] = [];
	paymentsPage: number = 1;
	paymentsTotalPages: number = 1;
	paymentsLoading: boolean = false;
	paymentsLoaded: boolean = false;

	// Digital Ledger (spec items 15-22) -- chronological INSTALLMENT_DUE +
	// PAYMENT rows with a backend-computed running balance, separate from
	// the payments-only history above. Defaults to "this month" per spec
	// item 20.
	ledger: any[] = [];
	ledgerPage: number = 1;
	ledgerTotalPages: number = 1;
	ledgerLoading: boolean = false;
	ledgerLoaded: boolean = false;
	ledgerFromDate: string = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
	ledgerToDate: string = new Date().toISOString();
	generatingStatement: boolean = false;

	// Receipts section (spec items 13/14) -- Customer 360's own view of this
	// member's receipts, not a separate customer financial page.
	receiptsList: any[] = [];
	receiptsPage: number = 1;
	receiptsTotalPages: number = 1;
	receiptsLoading: boolean = false;
	receiptsLoaded: boolean = false;

	// Full auction history (the /360 payload only carries a 5-row preview)
	auctions: any[] = [];
	auctionsLoading: boolean = false;
	auctionsLoaded: boolean = false;

	// Communication log (real DB-level pagination on the backend)
	communication: any[] = [];
	commPage: number = 1;
	commTotalPages: number = 1;
	commLoading: boolean = false;
	commLoaded: boolean = false;

	// Full timeline (the /360 payload only carries a 15-event preview)
	fullTimeline: any[] = [];
	timelineLoading: boolean = false;
	timelineLoaded: boolean = false;

	// Notes
	notes: any[] = [];
	notesLoaded: boolean = false;
	newNote: string = '';
	savingNote: boolean = false;

	// Follow-ups
	followups: any[] = [];
	followupsLoaded: boolean = false;
	newFollowupNote: string = '';
	newFollowupDate: string = '';
	newFollowupAmount: number | null = null;
	savingFollowup: boolean = false;

	followupStatuses = ['Pending', 'Completed', 'Cancelled'];

	// Tabbed layout -- the page has too many sections to stay a single long
	// scroll without becoming confusing, so it's grouped into a pill-style
	// segmented tab bar instead. Content per tab is fetched lazily the first
	// time that tab is opened (see setTab()), not all up front.
	activeTab: 'overview' | 'chits' | 'history' | 'notes' = 'overview';

	// History tab has four dense sections of its own (auctions, ledger, timeline,
	// communication) -- broken into its own secondary pill/underline switcher so
	// it doesn't just move the long-scroll problem one level down. Each section
	// still lazy-loads only the first time its sub-tab is opened.
	activeHistorySubTab: 'payments' | 'ledger' | 'receipts' | 'auctions' | 'timeline' | 'communication' = 'payments';

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private navCtrl: NavController,
		private customer360Service: Customer360Service,
		private exportService: ReportExportService,
		public toastController: ToastController
	) {}

	ngOnInit() {
		this.route.queryParamMap.subscribe((params) => {
			const id = params.get('id') || '';
			if (id && id !== this.memberId) {
				this.memberId = id;
				this.load();
			}
		});
	}

	async presentToast(m: string, t = 2500, c = 'dark') {
		const toast = await this.toastController.create({ message: m, duration: t, color: c });
		toast.present();
	}

	// Reachable from Members, chit-view's member list, payuser, and Reports --
	// NavController.back() so each of those entry points returns the caller
	// to wherever they actually came from, matching the pattern already used
	// on Pricing/Subscription.
	goBack() {
		this.navCtrl.back();
	}

	load() {
		this.loading = true;
		this.notFound = false;
		this.data = null;
		this.activeTab = 'overview';
		this.activeHistorySubTab = 'payments';
		this.customer360Service.get360(this.memberId, (res: any) => {
			this.loading = false;
			if (res && 'message' in res && res['message'] === 'done' && res['data']) {
				this.data = res['data'];
			} else {
				this.notFound = true;
				this.presentToast((res && res['text']) || "Couldn't load this customer right now.", 2500, 'danger');
			}
		});
	}

	goUpgrade() {
		this.router.navigateByUrl('/pricing');
	}

	setTab(tab: 'overview' | 'chits' | 'history' | 'notes') {
		this.activeTab = tab;
		if (tab === 'history') {
			this.setHistorySubTab(this.activeHistorySubTab);
		} else if (tab === 'notes') {
			if (!this.notesLoaded) this.loadNotes();
			if (!this.followupsLoaded) this.loadFollowups();
		}
	}

	setHistorySubTab(sub: 'payments' | 'ledger' | 'receipts' | 'auctions' | 'timeline' | 'communication') {
		this.activeHistorySubTab = sub;
		if (sub === 'payments' && !this.paymentsLoaded) this.loadPayments();
		else if (sub === 'ledger' && !this.ledgerLoaded) this.loadLedger();
		else if (sub === 'receipts' && !this.receiptsLoaded) this.loadReceiptsList();
		else if (sub === 'auctions' && !this.auctionsLoaded) this.loadAuctions();
		else if (sub === 'timeline' && !this.timelineLoaded) this.loadFullTimeline();
		else if (sub === 'communication' && !this.commLoaded) this.loadCommunication();
	}

	// Small counts shown as badges on the History sub-tab pills so you can tell
	// what's inside each section before switching to it.
	get paymentsCount(): number {
		return this.payments?.length || 0;
	}
	get ledgerCount(): number {
		return this.ledger?.length || 0;
	}
	get receiptsListCount(): number {
		return this.receiptsList?.length || 0;
	}
	get auctionsCount(): number {
		return (this.auctionsLoaded ? this.auctions : this.data?.auctionSummary)?.length || 0;
	}
	get timelineCount(): number {
		return (this.timelineLoaded ? this.fullTimeline : this.data?.timeline)?.length || 0;
	}
	get communicationCount(): number {
		return (this.commLoaded ? this.communication : this.data?.communicationSummary?.recent)?.length || 0;
	}

	// ---------------- Payment history ----------------
	loadPayments() {
		if (this.paymentsLoading) return;
		this.paymentsLoading = true;
		this.customer360Service.getPayments(this.memberId, { page: this.paymentsPage, limit: 20 }, (res: any) => {
			this.paymentsLoading = false;
			this.paymentsLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.payments = this.payments.concat(res['data'] || []);
				this.paymentsTotalPages = (res['pagination'] && res['pagination']['totalPages']) || 1;
			} else {
				this.presentToast((res && res['text']) || "Couldn't load payment history.", 2500, 'danger');
			}
		});
	}
	loadMorePayments() {
		this.paymentsPage++;
		this.loadPayments();
	}

	// ---------------- Digital Ledger (spec items 15-22) ----------------
	loadLedger() {
		if (this.ledgerLoading) return;
		this.ledgerLoading = true;
		this.customer360Service.getLedger(
			this.memberId,
			{ fromDate: this.ledgerFromDate, toDate: this.ledgerToDate, page: this.ledgerPage, limit: 50 },
			(res: any) => {
				this.ledgerLoading = false;
				this.ledgerLoaded = true;
				if (res && res.code === 'FEATURE_LOCKED') {
					this.ledger = [];
					this.presentToast(res.text || 'Ledger is available on a higher plan.', 2500, 'warning');
				} else if (res && 'message' in res && res['message'] === 'done') {
					this.ledger = this.ledgerPage === 1 ? res['data'] || [] : this.ledger.concat(res['data'] || []);
					this.ledgerTotalPages = (res['pagination'] && res['pagination']['totalPages']) || 1;
				} else {
					this.presentToast((res && res['text']) || "Couldn't load the ledger.", 2500, 'danger');
				}
			}
		);
	}
	loadMoreLedger() {
		this.ledgerPage++;
		this.loadLedger();
	}
	applyLedgerRange() {
		this.ledger = [];
		this.ledgerPage = 1;
		this.ledgerLoaded = false;
		this.loadLedger();
	}
	openLedgerReceipt(row: any) {
		if (row && row.receiptId) this.router.navigateByUrl(`/receipts/${row.receiptId}`);
	}

	// Customer Statement (spec item 24) -- builds the PDF client-side with
	// the same pdfmake/ReportExportService pattern every other report
	// already uses, from the backend's opening/closing-balance JSON.
	// Smart Chit Calculator integration (spec Step 5) -- opens the Chit
	// Planner so the organizer can project this customer's chit forward or
	// check real historical auction data for it. Deliberately just a
	// navigation link, not a data hand-off: the planner resolves its own
	// chit list server-side from the logged-in organizer's session.
	openCalculator() {
		this.router.navigateByUrl('/calculator/planner');
	}

	generateStatement() {
		if (this.generatingStatement) return;
		this.generatingStatement = true;
		this.customer360Service.getStatement(this.memberId, this.ledgerFromDate, this.ledgerToDate, (res: any) => {
			this.generatingStatement = false;
			if (res && res.code === 'FEATURE_LOCKED') {
				this.presentToast(res.text || 'Statements are available on a higher plan.', 2500, 'warning');
				return;
			}
			if (!res || !('data' in res)) {
				this.presentToast((res && res.text) || "Couldn't generate the statement.", 2500, 'danger');
				return;
			}
			const d = res.data;
			const fmt = (v: number) => '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
			const docDefinition: any = {
				content: [
					{ text: 'CUSTOMER STATEMENT', style: 'header', alignment: 'center' },
					{ text: d.customer?.name || '', style: 'subheader', alignment: 'center' },
					{
						text: `${new Date(d.fromDate).toLocaleDateString('en-IN')} – ${new Date(d.toDate).toLocaleDateString('en-IN')}`,
						alignment: 'center',
						margin: [0, 0, 0, 14],
					},
					{
						columns: [
							{ text: [{ text: 'Opening Balance\n', style: 'label' }, { text: fmt(d.openingBalance), style: 'value' }] },
							{ text: [{ text: 'Closing Balance\n', style: 'label' }, { text: fmt(d.closingBalance), style: 'value' }], alignment: 'right' },
						],
						margin: [0, 0, 0, 6],
					},
					{
						columns: [
							{ text: [{ text: 'Total Due\n', style: 'label' }, { text: fmt(d.totalDue), style: 'value' }] },
							{ text: [{ text: 'Total Paid\n', style: 'label' }, { text: fmt(d.totalPaid), style: 'value' }], alignment: 'right' },
						],
						margin: [0, 0, 0, 14],
					},
					{
						table: {
							headerRows: 1,
							widths: ['*', 'auto', 'auto', 'auto'],
							body: [
								[
									{ text: 'Date', style: 'tableHeader' },
									{ text: 'Description', style: 'tableHeader' },
									{ text: 'Due/Paid', style: 'tableHeader' },
									{ text: 'Balance', style: 'tableHeader' },
								],
								...(d.transactions || []).map((t: any) => [
									new Date(t.date).toLocaleDateString('en-IN'),
									t.description,
									t.type === 'PAYMENT' ? fmt(t.paid) : fmt(t.due),
									fmt(t.balance),
								]),
							],
						},
						layout: 'lightHorizontalLines',
					},
				],
				styles: {
					header: { fontSize: 16, bold: true, margin: [0, 0, 0, 4] },
					subheader: { fontSize: 13, bold: true },
					label: { fontSize: 9, color: '#6b7290' },
					value: { fontSize: 12, bold: true },
					tableHeader: { bold: true, fontSize: 11 },
				},
			};
			this.exportService.exportPdf(docDefinition, `Statement_${(d.customer?.name || 'customer').replace(/\s+/g, '_')}.pdf`);
		});
	}

	// ---------------- Receipts (spec items 13/14) ----------------
	loadReceiptsList() {
		if (this.receiptsLoading) return;
		this.receiptsLoading = true;
		this.customer360Service.getReceipts(this.memberId, { page: this.receiptsPage, limit: 20 }, (res: any) => {
			this.receiptsLoading = false;
			this.receiptsLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.receiptsList = this.receiptsList.concat(res['data'] || []);
				this.receiptsTotalPages = (res['pagination'] && res['pagination']['totalPages']) || 1;
			} else {
				this.presentToast((res && res['text']) || "Couldn't load receipts.", 2500, 'danger');
			}
		});
	}
	loadMoreReceiptsList() {
		this.receiptsPage++;
		this.loadReceiptsList();
	}
	openReceipt(row: any) {
		this.router.navigateByUrl(`/receipts/${row.id}`);
	}

	// ---------------- Auctions ----------------
	loadAuctions() {
		if (this.auctionsLoading) return;
		this.auctionsLoading = true;
		this.customer360Service.getAuctions(this.memberId, (res: any) => {
			this.auctionsLoading = false;
			this.auctionsLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.auctions = res['data'] || [];
			}
		});
	}

	// ---------------- Communication log ----------------
	loadCommunication() {
		if (this.commLoading) return;
		this.commLoading = true;
		this.customer360Service.getCommunication(this.memberId, this.commPage, 20, (res: any) => {
			this.commLoading = false;
			this.commLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.communication = this.communication.concat(res['data'] || []);
				this.commTotalPages = (res['pagination'] && res['pagination']['totalPages']) || 1;
			}
		});
	}
	loadMoreCommunication() {
		this.commPage++;
		this.loadCommunication();
	}

	// ---------------- Timeline ----------------
	loadFullTimeline() {
		if (this.timelineLoading) return;
		this.timelineLoading = true;
		this.customer360Service.getTimeline(this.memberId, 100, (res: any) => {
			this.timelineLoading = false;
			this.timelineLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.fullTimeline = res['data'] || [];
			}
		});
	}

	// ---------------- Notes ----------------
	loadNotes() {
		this.customer360Service.getNotes(this.memberId, (res: any) => {
			this.notesLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.notes = res['data'] || [];
			}
		});
	}
	addNote() {
		const note = (this.newNote || '').trim();
		if (!note) return;
		this.savingNote = true;
		this.customer360Service.addNote(this.memberId, note, (res: any) => {
			this.savingNote = false;
			if (res && 'message' in res && res['message'] === 'done') {
				this.newNote = '';
				this.notes = [res['data'], ...this.notes];
				this.presentToast('Note added.', 1800, 'success');
			} else {
				this.presentToast((res && res['text']) || 'Could not add note.', 2500, 'danger');
			}
		});
	}

	// ---------------- Follow-ups ----------------
	loadFollowups() {
		this.customer360Service.getFollowups(this.memberId, (res: any) => {
			this.followupsLoaded = true;
			if (res && 'message' in res && res['message'] === 'done') {
				this.followups = res['data'] || [];
			}
		});
	}
	addFollowup() {
		const note = (this.newFollowupNote || '').trim();
		if (!note || !this.newFollowupDate) {
			this.presentToast('A note and follow-up date are required.', 2500, 'warning');
			return;
		}
		this.savingFollowup = true;
		this.customer360Service.addFollowup(
			this.memberId,
			{ note, amount: this.newFollowupAmount != null ? this.newFollowupAmount : undefined, followupDate: this.newFollowupDate },
			(res: any) => {
				this.savingFollowup = false;
				if (res && 'message' in res && res['message'] === 'done') {
					this.newFollowupNote = '';
					this.newFollowupDate = '';
					this.newFollowupAmount = null;
					this.followups = [res['data'], ...this.followups];
					this.presentToast('Follow-up created.', 1800, 'success');
				} else {
					this.presentToast((res && res['text']) || 'Could not create follow-up.', 2500, 'danger');
				}
			}
		);
	}
	updateFollowupStatus(f: any, status: string) {
		this.customer360Service.updateFollowupStatus(this.memberId, f['_id'], status, (res: any) => {
			if (res && 'message' in res && res['message'] === 'done') {
				f['status'] = status;
				this.presentToast('Follow-up updated.', 1500, 'success');
			} else {
				this.presentToast((res && res['text']) || 'Could not update follow-up.', 2500, 'danger');
			}
		});
	}

	// ---------------- Template helpers ----------------
	// Maps the operational status code onto the app's existing paid/partial/
	// due/overdue semantic colors (--chz-status-*) rather than inventing a
	// parallel color scheme.
	statusClass(code: string): string {
		switch (code) {
			case 'GOOD':
				return 'chz-c360-chip--paid';
			case 'ATTENTION':
				return 'chz-c360-chip--partial';
			case 'HIGH_RISK':
				return 'chz-c360-chip--overdue';
			default:
				return 'chz-c360-chip--due';
		}
	}

	healthRingStatus(score: number): 'paid' | 'partial' | 'due' {
		if (score >= 70) return 'paid';
		if (score >= 50) return 'partial';
		return 'due';
	}

	chitStatusClass(status: string): string {
		if (status === 'paid') return 'chz-c360-chip--paid';
		if (status === 'overdue') return 'chz-c360-chip--overdue';
		return 'chz-c360-chip--partial';
	}

	installmentStatusClass(status: string): string {
		if (status === 'onTime') return 'chz-c360-chip--paid';
		if (status === 'overdue') return 'chz-c360-chip--overdue';
		if (status === 'late' || status === 'partial') return 'chz-c360-chip--partial';
		return 'chz-c360-chip--due';
	}

	installmentStatusLabel(status: string): string {
		const map: { [k: string]: string } = {
			onTime: 'On time',
			late: 'Paid late',
			partial: 'Partial',
			due: 'Due',
			overdue: 'Overdue',
		};
		return map[status] || status;
	}

	timelineIcon(type: string): string {
		const map: { [k: string]: string } = {
			payment: 'cash-outline',
			auction: 'trophy-outline',
			communication: 'chatbubble-ellipses-outline',
			note: 'document-text-outline',
			followup: 'calendar-outline',
		};
		return map[type] || 'ellipse-outline';
	}

	// paymentBehaviour bar chart -- plain inline SVG, no charting library, per
	// the spec's explicit "no new chart dependency" constraint.
	behaviourBarHeight(count: number): number {
		if (!this.data || !this.data.paymentBehaviour) return 2;
		const b = this.data.paymentBehaviour as any;
		const max = Math.max(b.onTimeCount || 0, b.lateCount || 0, b.missedCount || 0, 1);
		return Math.max(2, Math.round((count / max) * 60));
	}
}
