import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

export interface ReceiptListRow {
	id: string;
	receiptNumber: string;
	customerId: string;
	customerName: string;
	chitId: string;
	chitName: string;
	amount: number;
	paymentMode: string;
	collectedBy: string;
	paymentDate: string;
	status: 'GENERATED' | 'ISSUED' | 'CANCELLED';
	issuedAt: string;
}

export interface ReceiptDetail {
	id: string;
	receiptNumber: string;
	status: string;
	amount: number;
	paymentMode: string;
	collectedBy: string;
	paymentDate: string;
	previousOutstanding: number;
	remainingOutstanding: number;
	issuedAt: string;
	cancelledAt?: string;
	cancelReason?: string;
	customer: { id: string; name: string; mobile: string } | null;
	chit: { id: string; name: string; totalMonths: number; installmentNo: number } | null;
	slotNo: number;
	paymentId: string;
	verificationToken: string;
}

// Wraps /api/receipts/* -- same calling convention as Customer360Service
// (ApiService.getmethod/postmethod + Bearer token from storage).
@Injectable({
	providedIn: 'root',
})
export class ReceiptsService {
	constructor(private apiService: ApiService, private storageService: StorageService) {}

	private async authHeaders(): Promise<{ [key: string]: string }> {
		const currentUser: any = await this.storageService.get('currentUser');
		const token = currentUser && currentUser['token'];
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	async list(
		filters: { customerId?: string; chitId?: string; status?: string; paymentMode?: string; collectedBy?: string; fromDate?: string; toDate?: string; search?: string; page?: number; limit?: number },
		callback: any
	) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('receipts', filters, callback, headers);
	}

	async getDetail(receiptId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`receipts/${receiptId}`, {}, callback, headers);
	}

	async getPdfData(receiptId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`receipts/${receiptId}/pdf-data`, {}, callback, headers);
	}

	async markDownloaded(receiptId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`receipts/${receiptId}/downloaded`, {}, callback, headers);
	}

	async markShared(receiptId: string, channel: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`receipts/${receiptId}/shared`, { channel }, callback, headers);
	}

	// "Send Receipt" (spec item 11) -- records the SENT audit event. Actually
	// dispatching the SMS reuses the existing /api/pay/sendmessage flow
	// (there is no other messaging channel in this app -- see audit), so the
	// caller triggers that separately and calls this just for the record.
	async markSent(receiptId: string, channel: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`receipts/${receiptId}/send`, { channel }, callback, headers);
	}

	// Public verification lookup (spec item 10/QR target) -- deliberately no
	// auth header; the backend route itself requires none for /verify/:token.
	async verify(token: string, callback: any) {
		this.apiService.getmethod(`receipts/verify/${token}`, {}, callback);
	}
}
