import { BriefcaseIcon, Building2Icon } from "lucide-react";

import type { Locale } from "@/i18n/config";

/**
 * Where "Jobs for you" postings come from: the job platforms and some of
 * the companies hiring through them, from the API's /catalog (refreshed
 * every few hours), with a snapshot to fall back on. Two rows drift in
 * opposite directions and never stop; reduced motion gets the static list
 * (also what screen readers read).
 */
export interface Catalog {
	open: number;
	sources: { source: string; open: number }[];
	companies: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Taken 2026-12-17, for when the API doesn't answer. */
const SNAPSHOT: Catalog = {
	open: 91_258,
	sources: [
		{ source: "gupy", open: 75_741 },
		{ source: "greenhouse", open: 11_163 },
		{ source: "ashby", open: 3_261 },
		{ source: "itjobs", open: 610 },
		{ source: "lever", open: 455 },
		{ source: "programathor", open: 28 },
	],
	companies: ["McDonald's", "OpenAI", "Databricks", "Palantir", "Dellent", "Assaí Atacadista", "Snowflake", "Stripe", "CI&T", "Rede D'Or", "Harvey", "Anthropic", "GPA", "Sierra", "Cloudflare", "PagBank", "Ramp", "MongoDB", "Sicredi", "Notion", "Datadog", "Localiza&Co", "Perplexity", "Okta"],
};

export async function getCatalog(): Promise<Catalog> {
	try {
		const res = await fetch(`${API_URL}/catalog`, { next: { revalidate: 21600 }, signal: AbortSignal.timeout(3000) });
		if (!res.ok) return SNAPSHOT;
		const c = (await res.json()) as Catalog;
		return c.sources?.length && c.companies?.length ? c : SNAPSHOT;
	} catch {
		return SNAPSHOT;
	}
}

/** Display name, what it is, and its icon in /public/sources (the platform's own site icon). */
const SOURCES: Record<string, { name: string; icon?: string; kind: Record<Locale, string> }> = {
	gupy: { name: "Gupy", icon: "gupy", kind: { en: "Career pages · Brazil", pt: "Páginas de carreira · Brasil" } },
	greenhouse: { name: "Greenhouse", icon: "greenhouse", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	lever: { name: "Lever", icon: "lever", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	ashby: { name: "Ashby", icon: "ashby", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	itjobs: { name: "ITJobs.pt", icon: "itjobs", kind: { en: "Job board · Portugal", pt: "Site de vagas · Portugal" } },
	programathor: { name: "ProgramaThor", icon: "programathor", kind: { en: "Tech jobs · Brazil", pt: "Vagas de tecnologia · Brasil" } },
	recruitee: { name: "Recruitee", icon: "recruitee", kind: { en: "Career pages · Europe", pt: "Páginas de carreira · Europa" } },
	personio: { name: "Personio", kind: { en: "Career pages · Europe", pt: "Páginas de carreira · Europa" } },
};

const COPY: Record<Locale, { sources: string; companies: string; open: string }> = {
	en: { sources: "Job platforms", companies: "Some of the companies hiring", open: "open postings" },
	pt: { sources: "Plataformas de vagas", companies: "Algumas empresas contratando", open: "vagas abertas" },
};

/** Repeats a list until one run is wider than any screen, so no gap shows before it wraps. */
const fill = <T,>(items: T[], min: number) => (items.length ? Array.from({ length: Math.ceil(min / items.length) }, () => items).flat() : []);

export function JobSources({ locale, catalog }: { locale: Locale; catalog: Catalog }) {
	const c = COPY[locale];
	const num = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en");
	const sources = catalog.sources.filter((s) => s.open > 0 && SOURCES[s.source]);

	const source = (s: Catalog["sources"][number], key: string) => {
		const meta = SOURCES[s.source];
		return (
			<li key={key} className="flex w-72 flex-none items-center gap-3 rounded-2xl border bg-card px-4 py-3">
				<span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-border">
					{meta.icon ? (
						// eslint-disable-next-line @next/next/no-img-element -- tiny static icons, no optimisation needed
						<img src={`/sources/${meta.icon}.png`} alt="" width={28} height={28} className="size-7 object-contain" />
					) : (
						<BriefcaseIcon className="size-4 text-primary" />
					)}
				</span>
				<span className="min-w-0 flex-1">
					<span className="flex items-baseline justify-between gap-2">
						<span className="truncate font-semibold">{meta.name}</span>
						<span className="shrink-0 font-mono text-xs text-primary tabular-nums" title={c.open}>
							{num.format(s.open)}
						</span>
					</span>
					<span className="block truncate text-xs text-muted-foreground">{meta.kind[locale]}</span>
				</span>
			</li>
		);
	};
	const company = (name: string, key: string) => (
		<li key={key} className="flex flex-none items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium whitespace-nowrap">
			<Building2Icon className="size-4 text-muted-foreground" />
			{name}
		</li>
	);
	const rows = [
		{ dir: "left", duration: "50s", items: (copy: number) => fill(sources, 12).map((s, i) => source(s, `s${copy}-${i}`)) },
		{ dir: "right", duration: "90s", items: (copy: number) => fill(catalog.companies, 24).map((n, i) => company(n, `c${copy}-${i}`)) },
	];

	return (
		<>
			<div className="marquee-static sr-only flex-col items-center gap-4 px-4">
				<h3 className="sr-only">{c.sources}</h3>
				<ul className="flex flex-wrap justify-center gap-3">{sources.map((s) => source(s, `static-${s.source}`))}</ul>
				<h3 className="sr-only">{c.companies}</h3>
				<ul className="flex flex-wrap justify-center gap-2">{catalog.companies.map((n) => company(n, `static-${n}`))}</ul>
			</div>
			<div className="marquee flex flex-col gap-4 overflow-hidden py-2" aria-hidden>
				{rows.map((r) => (
					<div
						key={r.dir}
						data-dir={r.dir}
						className="marquee-row flex gap-[var(--marquee-gap)]"
						style={{ "--marquee-duration": r.duration } as React.CSSProperties}
					>
						<ul className="marquee-run flex flex-none gap-[var(--marquee-gap)]">{r.items(0)}</ul>
						<ul className="marquee-run flex flex-none gap-[var(--marquee-gap)]">{r.items(1)}</ul>
					</div>
				))}
			</div>
		</>
	);
}
