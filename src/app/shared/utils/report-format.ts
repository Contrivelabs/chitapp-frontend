// Compact Indian numbering (Lakh/Crore) for report headline figures --
// "₹4.82 Cr" / "₹90 L" / "₹3,200" -- matching the worked examples in the
// Reports spec exactly. Kept as a plain function (not a pipe) since it's
// used in both templates and chart/axis label callbacks.
export function formatCompactINR(amount: number): string {
	const n = Number(amount) || 0;
	const sign = n < 0 ? '-' : '';
	const abs = Math.abs(n);
	if (abs >= 1_00_00_000) return `${sign}₹${trimTrailingZero((abs / 1_00_00_000).toFixed(2))} Cr`;
	if (abs >= 1_00_000) return `${sign}₹${trimTrailingZero((abs / 1_00_000).toFixed(2))} L`;
	return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

function trimTrailingZero(s: string): string {
	return s.replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

export function formatPercent(n: number | null | undefined): string {
	if (n === null || n === undefined || isNaN(n)) return '—';
	return `${n.toFixed(1)}%`;
}
