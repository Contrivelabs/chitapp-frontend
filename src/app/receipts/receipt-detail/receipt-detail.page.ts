import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ReceiptsService, ReceiptDetail, ReportExportService, QrCodeService } from '../../shared/services';

// Receipt detail page (spec item 6): /receipts/:id.
@Component({
	selector: 'app-receipt-detail',
	templateUrl: './receipt-detail.page.html',
	styleUrls: ['./receipt-detail.page.scss'],
})
export class ReceiptDetailPage implements OnInit {
	loading: boolean = true;
	errorText: string = '';
	receiptId: string = '';
	receipt: ReceiptDetail | null = null;
	qrDataUrl: string = '';

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private receiptsService: ReceiptsService,
		private exportService: ReportExportService,
		private qrCodeService: QrCodeService,
		private datePipe: DatePipe
	) {}

	ngOnInit() {
		this.receiptId = this.route.snapshot.paramMap.get('id') || '';
		this.load();
	}

	load() {
		this.loading = true;
		this.errorText = '';
		this.receiptsService.getDetail(this.receiptId, (res: any) => {
			this.loading = false;
			if (res && res.data) {
				this.receipt = res.data;
				this.buildQr();
			} else {
				this.errorText = (res && res.text) || 'Unable to load this receipt.';
			}
		});
	}

	private buildQr() {
		if (!this.receipt) return;
		// The QR always encodes the public verification URL, never raw
		// customer data (spec item 9).
		const origin = typeof window !== 'undefined' ? window.location.origin : '';
		const url = `${origin}/receipt/verify/${this.receipt.verificationToken}`;
		this.qrDataUrl = this.qrCodeService.generateDataUrl(url, 4, 2);
	}

	fmt(v: number): string {
		return '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
	}

	async downloadPdf() {
		if (!this.receipt) return;
		this.receiptsService.getPdfData(this.receiptId, async (res: any) => {
			if (!res || !res.data) return;
			const d = res.data;
			const docDefinition: any = {
				content: [
					{ text: d.companyName, style: 'company', alignment: 'center' },
					{ text: 'PAYMENT RECEIPT', style: 'header', alignment: 'center', margin: [0, 4, 0, 12] },
					d.status === 'CANCELLED' ? { text: 'CANCELLED', style: 'cancelled', alignment: 'center', margin: [0, 0, 0, 8] } : {},
					{
						columns: [
							{ text: [{ text: 'Receipt No.\n', style: 'label' }, { text: d.receiptNumber, style: 'value' }] },
							{ text: [{ text: 'Date\n', style: 'label' }, { text: this.datepipeFormat(d.date), style: 'value' }], alignment: 'right' },
						],
						margin: [0, 0, 0, 14],
					},
					{ text: 'CUSTOMER', style: 'section' },
					{ text: d.customerName, style: 'value' },
					d.customerMobile ? { text: d.customerMobile, style: 'muted', margin: [0, 0, 0, 10] } : { text: '', margin: [0, 0, 0, 10] },
					{ text: 'CHIT DETAILS', style: 'section' },
					{ text: d.chitName, style: 'value' },
					{ text: d.installmentLabel, style: 'muted', margin: [0, 0, 0, 10] },
					{ text: 'PAYMENT', style: 'section' },
					{
						columns: [
							{ text: 'Amount Paid', style: 'muted' },
							{ text: this.fmt(d.amount), style: 'value', alignment: 'right' },
						],
					},
					{
						columns: [
							{ text: 'Payment Mode', style: 'muted' },
							{ text: d.paymentMode || '-', style: 'value', alignment: 'right' },
						],
					},
					{
						columns: [
							{ text: 'Collected By', style: 'muted' },
							{ text: d.collectedBy || '-', style: 'value', alignment: 'right' },
						],
						margin: [0, 0, 0, 10],
					},
					{ text: 'BALANCE', style: 'section' },
					{
						columns: [
							{ text: 'Previous Outstanding', style: 'muted' },
							{ text: this.fmt(d.previousOutstanding), style: 'value', alignment: 'right' },
						],
					},
					{
						columns: [
							{ text: 'Remaining Outstanding', style: 'muted' },
							{ text: this.fmt(d.remainingOutstanding), style: 'value', alignment: 'right' },
						],
						margin: [0, 0, 0, 16],
					},
					this.qrDataUrl ? { image: this.qrDataUrl, width: 90, alignment: 'center', margin: [0, 0, 0, 8] } : {},
					{ text: 'Scan to verify this receipt', style: 'muted', alignment: 'center', margin: [0, 0, 0, 12] },
					{ text: 'Thank you for your payment.', alignment: 'center', italics: true },
				],
				styles: {
					company: { fontSize: 16, bold: true },
					header: { fontSize: 13, bold: true },
					cancelled: { fontSize: 13, bold: true, color: '#d1453b' },
					section: { fontSize: 10, bold: true, color: '#6b7290', margin: [0, 6, 0, 2] },
					value: { fontSize: 12, bold: true },
					muted: { fontSize: 11, color: '#6b7290' },
					label: { fontSize: 9, color: '#6b7290' },
				},
			};
			const fileName = `receipt-${d.receiptNumber}.pdf`;
			await this.exportService.exportPdf(docDefinition, fileName);
			this.receiptsService.markDownloaded(this.receiptId, () => {});
		});
	}

	private datepipeFormat(d: string): string {
		return this.datePipe.transform(d, 'MMM d, y') || '';
	}

	async share() {
		if (!this.receipt) return;
		const origin = typeof window !== 'undefined' ? window.location.origin : '';
		const url = `${origin}/receipt/verify/${this.receipt.verificationToken}`;
		const text = `Payment receipt ${this.receipt.receiptNumber} for ${this.fmt(this.receipt.amount)}.`;
		// Web Share API -- no Capacitor Share plugin exists in this app today
		// (see audit), so this is the dependency-free path; falls back to a
		// clipboard copy where Web Share isn't available (most desktop
		// browsers).
		const nav: any = window.navigator;
		try {
			if (nav && nav.share) {
				await nav.share({ title: 'Payment Receipt', text, url });
			} else if (nav && nav.clipboard) {
				await nav.clipboard.writeText(`${text} ${url}`);
			}
			this.receiptsService.markShared(this.receiptId, 'share-sheet', () => {});
		} catch (e) {
			// User cancelled the share sheet -- not an error.
		}
	}

	print() {
		// No dedicated print plugin in this app (see audit) -- reuse the same
		// PDF the Download action produces, which the OS print dialog can
		// open directly from the downloaded/opened file.
		this.downloadPdf();
	}

	sendToCustomer() {
		this.receiptsService.markSent(this.receiptId, 'sms', () => {});
		// Reuses the existing SMS reminder flow -- there is no other outbound
		// channel in this app today (see audit/design docs). The Message page
		// has no recipient-pre-selection mechanism today, so this takes the
		// user to it rather than fully pre-filling the customer -- a
		// reasonable v1, with pre-selection called out as a follow-up.
		this.router.navigateByUrl('/message');
	}

	viewPayment() {
		if (this.receipt && this.receipt.chit) {
			this.router.navigateByUrl(`/chit-view?id=${this.receipt.chit.id}`);
		}
	}

	viewCustomer() {
		if (this.receipt && this.receipt.customer) {
			this.router.navigateByUrl(`/customer-view?id=${this.receipt.customer.id}`);
		}
	}
}
