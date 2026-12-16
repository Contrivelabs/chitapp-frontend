import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ReceiptsService } from '../../shared/services';

// Public, unauthenticated verification page (spec item 10) -- what a
// receipt's QR code resolves to. Deliberately only ever shows the limited
// field set the backend's /receipts/verify/:token route returns (no
// customer name, mobile, or address).
@Component({
	selector: 'app-receipt-verify',
	templateUrl: './receipt-verify.page.html',
	styleUrls: ['./receipt-verify.page.scss'],
})
export class ReceiptVerifyPage implements OnInit {
	loading: boolean = true;
	valid: boolean = false;
	data: { receiptNumber: string; amount: number; date: string; chitName: string; companyName: string; status: string } | null = null;

	constructor(private route: ActivatedRoute, private receiptsService: ReceiptsService) {}

	ngOnInit() {
		const token = this.route.snapshot.paramMap.get('token') || '';
		this.receiptsService.verify(token, (res: any) => {
			this.loading = false;
			this.valid = !!(res && res.valid);
			this.data = (res && res.data) || null;
		});
	}

	fmt(v: number): string {
		return '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
	}
}
