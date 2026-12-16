import { Injectable } from '@angular/core';
import * as qrcodeGenerator from '../vendor/qrcode-generator';

// Thin wrapper around the vendored qrcode-generator library (see
// shared/vendor/qrcode-generator.js -- MIT licensed, no npm dependency
// needed). Backs the Digital Receipt's QR verification code (spec item 9):
// the QR always encodes the receipt's public verification URL
// (/receipt/verify/<token>), never raw customer data.
@Injectable({
	providedIn: 'root',
})
export class QrCodeService {
	// Returns a PNG data: URL -- usable directly in an <img src> and, just as
	// directly, as a pdfmake image node, so the same call backs both the
	// on-screen receipt and the printed/shared PDF.
	generateDataUrl(text: string, cellSize: number = 4, margin: number = 2): string {
		try {
			const qr = (qrcodeGenerator as any)(0, 'M');
			qr.addData(text);
			qr.make();
			return qr.createDataURL(cellSize, margin);
		} catch (e) {
			return '';
		}
	}
}
