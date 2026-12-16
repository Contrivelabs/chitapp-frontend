import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

export interface QuickCalculatorResult {
	valid: boolean;
	payAmount?: number;
	kaserAmount?: number;
	dividendAmount?: number;
	discountAmount?: number;
	discountPercent?: number;
	baseInstallmentAmount?: number;
	code?: string;
	message?: string;
}

export interface ChitPlanMonth {
	month: number;
	assumedTakenAmount: number;
	payAmount: number;
	kaserAmount: number;
	discountPercent: number;
}

export interface ChitPlanResult {
	valid: boolean;
	isProjection: boolean;
	assumedMonthlyDiscountPercent: number;
	months: ChitPlanMonth[];
	totalDividendPoolAcrossAllMonths: number;
	totalInstallmentIfNeverWin: number;
	code?: string;
	message?: string;
}

export interface ChitAuctionHistory {
	chitId: string;
	chitName: string;
	chitAmount: number;
	totalUsers: number;
	auctionsHeld: number;
	minDiscountPercent: number;
	maxDiscountPercent: number;
	medianDiscountPercent: number;
	minTakenAmount: number;
	maxTakenAmount: number;
	medianTakenAmount: number;
	rows: Array<{ auctionTime: string; chitNo: number; takenAmount: number; kasarAmount: number; discountPercent: number }>;
}

export interface CalculatorScenario {
	_id: string;
	name: string;
	mode: 'quick' | 'planner';
	inputs: any;
	result: any;
	engineVersion: string;
	linkedChitId: string | null;
	c_time: string;
}

// Wraps /api/calculator/* -- same calling convention as ReceiptsService
// (ApiService.getmethod/postmethod + Bearer token from storage). Every call
// here hits the ONE authoritative backend calculation engine
// (utils/chitCalculationEngine.js) -- this service never computes a
// financial result itself, it only mirrors the engine's arithmetic
// client-side for instant preview (see shared/utils/chit-calculator-engine.util.ts)
// and always defers to the backend for anything that gets persisted.
@Injectable({
	providedIn: 'root',
})
export class CalculatorService {
	constructor(private apiService: ApiService, private storageService: StorageService) {}

	private async authHeaders(): Promise<{ [key: string]: string }> {
		const currentUser: any = await this.storageService.get('currentUser');
		const token = currentUser && currentUser['token'];
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	async engineVersion(callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('calculator/engine-version', {}, callback, headers);
	}

	async quick(inputs: { chitAmount: number; totalUsers: number; takenAmount: number }, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('calculator/quick', inputs, callback, headers);
	}

	async planner(inputs: { chitAmount: number; totalUsers: number; totalMonths: number; assumedMonthlyDiscountPercent?: number }, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('calculator/planner', inputs, callback, headers);
	}

	// Historical Auction Data (spec item 10) for one real chit -- always
	// rendered by the caller as "Historical", never as a prediction.
	async history(chitId: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`calculator/history/${chitId}`, {}, callback, headers);
	}

	async saveScenario(payload: { name?: string; mode: 'quick' | 'planner'; inputs: any; linkedChitId?: string }, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod('calculator/scenarios', payload, callback, headers);
	}

	async listScenarios(filters: { mode?: 'quick' | 'planner'; page?: number; limit?: number }, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod('calculator/scenarios', filters, callback, headers);
	}

	async getScenario(id: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.getmethod(`calculator/scenarios/${id}`, {}, callback, headers);
	}

	async deleteScenario(id: string, callback: any) {
		const headers = await this.authHeaders();
		this.apiService.postmethod(`calculator/scenarios/${id}/delete`, {}, callback, headers);
	}
}
