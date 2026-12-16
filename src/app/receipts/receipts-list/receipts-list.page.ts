import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ReceiptsService, ReceiptListRow } from '../../shared/services';

// Receipt list (spec item 34): /receipts.
@Component({
	selector: 'app-receipts-list',
	templateUrl: './receipts-list.page.html',
	styleUrls: ['./receipts-list.page.scss'],
})
export class ReceiptsListPage {
	loading: boolean = true;
	errorText: string = '';
	rows: ReceiptListRow[] = [];
	search: string = '';
	page: number = 1;
	pageSize: number = 20;
	total: number = 0;
	private searchDebounce: any;

	constructor(private receiptsService: ReceiptsService, private router: Router) {}

	ionViewWillEnter() {
		this.load();
	}

	doRefresh(event?: any) {
		this.load(event);
	}

	onSearchChange(event: any) {
		this.search = event?.detail?.value || '';
		clearTimeout(this.searchDebounce);
		this.searchDebounce = setTimeout(() => {
			this.page = 1;
			this.load(undefined, { silent: true });
		}, 300);
	}

	load(event?: any, opts: { silent?: boolean } = {}) {
		if (!opts.silent) this.loading = true;
		this.errorText = '';
		this.receiptsService.list(
			{ search: this.search || undefined, page: this.page, limit: this.pageSize },
			(res: any) => {
				this.loading = false;
				event?.target?.complete();
				if (res && res.data) {
					this.rows = res.data;
					this.total = res.pagination?.total || res.data.length;
				} else {
					this.errorText = (res && res.text) || 'Unable to load receipts right now.';
				}
			}
		);
	}

	fmt(v: number): string {
		return '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
	}

	open(row: ReceiptListRow) {
		this.router.navigateByUrl(`/receipts/${row.id}`);
	}

	trackByReceipt(_index: number, row: ReceiptListRow): string {
		return row.id;
	}
}
