//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript - TypeScript Declaration File
// Vendored (unmodified upstream qrcode.js, MIT licensed) for the Digital
// Receipts QR verification feature -- no npm install available in this
// environment (device shell has no network egress), so this is a local
// file pair (qrcode-generator.js + this .d.ts) rather than a package
// dependency. Copyright (c) 2009-2016 Kazuhiko Arase, d-project.com.
//
//---------------------------------------------------------------------

type TypeNumber =
  | 0
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
  | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20
  | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30
  | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40
  ;

type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
type Mode = 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji';

interface QRCodeFactory {
  (typeNumber: TypeNumber, errorCorrectionLevel: ErrorCorrectionLevel): QRCode;
  stringToBytes(s: string): number[];
  stringToBytesFuncs: { [encoding: string]: (s: string) => number[] };
  createStringToBytes(unicodeData: string, numChars: number): (s: string) => number[];
}

interface QRCode {
  addData(data: string, mode?: Mode): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
  createImgTag(cellSize?: number, margin?: number): string;
  createSvgTag(cellSize?: number, margin?: number): string;
  createDataURL(cellSize?: number, margin?: number): string;
  createTableTag(cellSize?: number, margin?: number): string;
  createASCII(cellSize?: number, margin?: number): string;
  renderTo2dContext(context: CanvasRenderingContext2D, cellSize?: number): void;
}

declare var qrcode: QRCodeFactory;
export = qrcode;
