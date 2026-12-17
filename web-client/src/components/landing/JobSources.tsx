import { BriefcaseIcon, Building2Icon } from "lucide-react";

import type { Locale } from "@/i18n/config";

/**
 * Where "Jobs for you" postings come from: the job platforms harvest reads and
 * some of the companies hiring through them. Names only, no logos. Two rows
 * drift in opposite directions and never stop; reduced motion gets the
 * static list (also what screen readers read).
 */
const SOURCES: { name: string; kind: Record<Locale, string> }[] = [
	{ name: "Gupy", kind: { en: "Career pages · Brazil", pt: "Páginas de carreira · Brasil" } },
	{ name: "Greenhouse", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	{ name: "Lever", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	{ name: "Ashby", kind: { en: "Career pages · global", pt: "Páginas de carreira · global" } },
	{ name: "ITJobs.pt", kind: { en: "Job board · Portugal", pt: "Site de vagas · Portugal" } },
	{ name: "ProgramaThor", kind: { en: "Tech jobs · Brazil", pt: "Vagas de tecnologia · Brasil" } },
];

/** A snapshot of companies with many open postings (clean display names). */
const COMPANIES = [
	"McDonald's",
	"Assaí Atacadista",
	"Rede D'Or",
	"OpenAI",
	"PagBank",
	"Sicredi",
	"Databricks",
	"Localiza&Co",
	"Stripe",
	"Anthropic",
	"Lojas Renner",
	"Cloudflare",
	"Vivo",
	"MongoDB",
	"Petz",
	"Snowflake",
	"Datadog",
	"Ambev",
	"JBS",
	"Okta",
	"Elastic",
	"Palantir",
];

const COPY: Record<Locale, { sources: string; companies: string }> = {
	en: { sources: "Job platforms", companies: "Some of the companies hiring" },
	pt: { sources: "Plataformas de vagas", companies: "Algumas empresas contratando" },
};

export function JobSources({ locale }: { locale: Locale }) {
	const c = COPY[locale];
	const source = (s: (typeof SOURCES)[number], key: string) => (
		<li key={key} className="flex w-56 flex-none items-center gap-3 rounded-2xl border bg-card px-4 py-3">
			<span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
				<BriefcaseIcon className="size-4" />
			</span>
			<span className="min-w-0">
				<span className="block truncate font-semibold">{s.name}</span>
				<span className="block truncate text-xs text-muted-foreground">{s.kind[locale]}</span>
			</span>
		</li>
	);
	const company = (name: string, key: string) => (
		<li key={key} className="flex flex-none items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium whitespace-nowrap">
			<Building2Icon className="size-4 text-muted-foreground" />
			{name}
		</li>
	);
	// A run is the list twice over, wider than any screen, so no gap shows before it wraps.
	const rows = [
		{ dir: "left", duration: "45s", items: (copy: number) => [...SOURCES, ...SOURCES].map((s, i) => source(s, `s${copy}-${i}`)) },
		{ dir: "right", duration: "80s", items: (copy: number) => COMPANIES.map((n, i) => company(n, `c${copy}-${i}`)) },
	];

	return (
		<>
			<div className="marquee-static sr-only flex-col items-center gap-4 px-4">
				<h3 className="sr-only">{c.sources}</h3>
				<ul className="flex flex-wrap justify-center gap-3">{SOURCES.map((s) => source(s, `static-${s.name}`))}</ul>
				<h3 className="sr-only">{c.companies}</h3>
				<ul className="flex flex-wrap justify-center gap-2">{COMPANIES.map((n) => company(n, `static-${n}`))}</ul>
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
