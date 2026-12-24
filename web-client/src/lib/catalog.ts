/**
 * How many open postings "Jobs for you" draws from, for the landing page,
 * from the API's /catalog (cached for six hours), with a snapshot to fall
 * back on.
 */
export interface Catalog {
	open: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Taken 2026-12-17, for when the API doesn't answer. */
const SNAPSHOT: Catalog = { open: 91_258 };

export async function getCatalog(): Promise<Catalog> {
	try {
		const res = await fetch(`${API_URL}/catalog`, { next: { revalidate: 21600 }, signal: AbortSignal.timeout(3000) });
		if (!res.ok) return SNAPSHOT;
		const c = (await res.json()) as Catalog;
		return typeof c.open === "number" && c.open > 0 ? c : SNAPSHOT;
	} catch {
		return SNAPSHOT;
	}
}
