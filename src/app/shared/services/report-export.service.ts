import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

(pdfMake as any).vfs = (pdfFonts as any).pdfMake.vfs;

// Shared PDF/CSV export plumbing for every report screen -- factored out of
// the original single-page reports.page.ts (which had this logic inline)
// so Collections/Outstanding/Overdue/etc. don't each re-implement the same
// Capacitor Filesystem-vs-browser-download branching. PDF keeps using
// pdfmake (already a dependency); CSV needs no library at all.
@Injectable({
	providedIn: 'root',
})
export class ReportExportService {
	constructor(private platform: Platform) {}

	async exportPdf(docDefinition: any, fileName: string) {
		if (this.platform.is('hybrid')) {
			pdfMake.createPdf(docDefinition).getBase64(async (base64: string) => {
				await this.writeFile(fileName, base64);
			});
		} else {
			pdfMake.createPdf(docDefinition).download(fileName);
		}
	}

	// rows: array of arrays (first row is treated as the header). Values are
	// CSV-escaped (quoted, embedded quotes doubled) so names/labels with
	// commas or quotes don't corrupt the file.
	async exportCsv(rows: (string | number)[][], fileName: string) {
		const csv = rows.map((row) => row.map((cell) => this.escapeCsvCell(cell)).join(',')).join('\r\n');
		if (this.platform.is('hybrid')) {
			await this.writeFile(fileName, csv, false);
		} else {
			const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = fileName;
			a.click();
			URL.revokeObjectURL(url);
		}
	}

	private escapeCsvCell(cell: string | number): string {
		const s = cell === null || cell === undefined ? '' : String(cell);
		if (/[",\r\n]/.test(s)) {
			return `"${s.replace(/"/g, '""')}"`;
		}
		return s;
	}

	private async writeFile(fileName: string, data: string, isBase64: boolean = true) {
		try {
			await Filesystem.writeFile({
				path: fileName,
				data,
				directory: Directory.Documents,
				encoding: isBase64 ? undefined : Encoding.UTF8,
				recursive: true,
			});
		} catch (error) {
			// Matches the existing reports.page.ts behaviour: a failed device
			// write is silently swallowed rather than crashing the report --
			// the report itself already rendered successfully.
		}
	}
}
