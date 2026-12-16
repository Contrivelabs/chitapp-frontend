/**
 * Client-side MIRROR of backend/utils/chitCalculationEngine.js, used ONLY
 * to give the Smart Chit Calculator's Quick Calculator / Chit Planner pages
 * an instant live preview as the user types, without hitting the backend on
 * every keystroke (per spec: "live calculation must update on input change
 * without hitting the backend per keystroke").
 *
 * This file is NOT the authoritative engine. It must be kept byte-for-byte
 * identical to the backend engine's arithmetic, and nothing computed here
 * is ever persisted directly -- every save (a scenario, a Create Chit
 * prefill) is recomputed and validated server-side before anything is
 * written, exactly like the backend controller does. If this file and the
 * backend ever disagree, the backend wins; ENGINE_VERSION below is checked
 * against GET /api/calculator/engine-version so a drift can be surfaced.
 */

export const ENGINE_VERSION = '1.0.0';

export interface QuickSplitPreview {
	valid: boolean;
	payAmount?: number;
	kaserAmount?: number;
	dividendAmount?: number;
	discountAmount?: number;
	discountPercent?: number;
	code?: string;
	message?: string;
}

function isFiniteNumber(n: any): n is number {
	return typeof n === 'number' && Number.isFinite(n);
}

function round2(n: number): number {
	return Math.round((n + Number.EPSILON) * 100) / 100;
}

// Mirrors calculateAuctionSplit() in chitCalculationEngine.js, which is
// itself a byte-for-byte extraction of chitmonth-modal.page.ts's
// onTakenAmountChange() -- the one calculation that has always existed in
// this app.
export function previewAuctionSplit(chitAmount: number, totalUsers: number, takenAmount: number): QuickSplitPreview {
	if (!isFiniteNumber(chitAmount) || chitAmount <= 0) return { valid: false, code: 'CALCULATION_INVALID_INPUT', message: 'Enter a valid chit amount.' };
	if (!isFiniteNumber(totalUsers) || totalUsers <= 0 || Math.floor(totalUsers) !== totalUsers) return { valid: false, code: 'CALCULATION_INVALID_INPUT', message: 'Enter a valid number of members.' };
	if (!isFiniteNumber(takenAmount) || takenAmount <= 0) return { valid: false, code: 'CALCULATION_INVALID_INPUT', message: 'Enter a valid taken amount.' };

	if (takenAmount > chitAmount) {
		return { valid: false, code: 'TAKEN_EXCEEDS_CHIT_AMOUNT', message: 'Chit Taken Amount cannot exceed the chit amount.' };
	}

	const payAmount = Math.ceil(takenAmount / totalUsers);
	const kaserAmount = Math.ceil(chitAmount / totalUsers - payAmount);

	return {
		valid: true,
		payAmount,
		kaserAmount,
		dividendAmount: kaserAmount,
		discountAmount: chitAmount - takenAmount,
		discountPercent: round2(((chitAmount - takenAmount) / chitAmount) * 100),
	};
}

export function previewBaseInstallment(chitAmount: number, totalUsers: number): number | null {
	if (!isFiniteNumber(chitAmount) || chitAmount <= 0) return null;
	if (!isFiniteNumber(totalUsers) || totalUsers <= 0 || Math.floor(totalUsers) !== totalUsers) return null;
	return Math.ceil(chitAmount / totalUsers);
}

export interface PlanMonthPreview {
	month: number;
	assumedTakenAmount: number;
	payAmount: number;
	kaserAmount: number;
	discountPercent: number;
}

// Mirrors calculateChitPlan(). assumedMonthlyDiscountPercent = 0 means
// "assume everyone takes the full chit amount" -- always framed as a
// projection, never a guarantee.
export function previewChitPlan(
	chitAmount: number,
	totalUsers: number,
	totalMonths: number,
	assumedMonthlyDiscountPercent: number = 0
): { valid: boolean; months: PlanMonthPreview[]; message?: string } {
	if (!isFiniteNumber(chitAmount) || chitAmount <= 0) return { valid: false, months: [], message: 'Enter a valid chit amount.' };
	if (!isFiniteNumber(totalUsers) || totalUsers <= 0 || Math.floor(totalUsers) !== totalUsers) return { valid: false, months: [], message: 'Enter a valid number of members.' };
	if (!isFiniteNumber(totalMonths) || totalMonths <= 0 || Math.floor(totalMonths) !== totalMonths) return { valid: false, months: [], message: 'Enter a valid number of months.' };
	if (!isFiniteNumber(assumedMonthlyDiscountPercent) || assumedMonthlyDiscountPercent < 0 || assumedMonthlyDiscountPercent >= 100) {
		return { valid: false, months: [], message: 'Assumed discount must be between 0 and 100.' };
	}

	const assumedTakenAmount = Math.round(chitAmount * (1 - assumedMonthlyDiscountPercent / 100));
	const months: PlanMonthPreview[] = [];
	for (let month = 1; month <= totalMonths; month++) {
		const split = previewAuctionSplit(chitAmount, totalUsers, assumedTakenAmount);
		if (!split.valid) return { valid: false, months: [], message: split.message };
		months.push({
			month,
			assumedTakenAmount,
			payAmount: split.payAmount as number,
			kaserAmount: split.kaserAmount as number,
			discountPercent: split.discountPercent as number,
		});
	}
	return { valid: true, months };
}
