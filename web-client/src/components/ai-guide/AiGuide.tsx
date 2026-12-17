import { ArrowRightIcon, BookOpenIcon, CheckIcon, ChevronRightIcon, PencilIcon, XIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Locale } from "@/i18n/config";
import { dictionaries, translate } from "@/i18n/dictionaries";

import { GUIDE, MCP_URL, type GuideStep, type Platform } from "./copy";
import { CopyButton, PromptCard } from "./CopyButton";
import { FlowDiagram } from "./FlowDiagram";

/** The "use your own AI" guide (/connect-ai): what MCP does here, set-up per app, prompts, limits. */
export function AiGuide({ locale, signedIn }: { locale: Locale; signedIn: boolean }) {
	const g = GUIDE[locale];
	const t = (k: "connect.can" | "connect.cannot") => translate(dictionaries[locale], k).split("|");

	return (
		<article className="flex flex-col gap-16">
			{/* Hero */}
			<header className="flex flex-col gap-5">
				<Badge variant="secondary" className="w-fit">
					{g.eyebrow}
				</Badge>
				<h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{g.title}</h1>
				<p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{g.lead}</p>
				<div className="flex max-w-xl items-center gap-3 rounded-2xl border bg-card p-2 pl-4 shadow-soft">
					<span className="shrink-0 text-xs font-medium text-muted-foreground">{g.urlLabel}</span>
					<code className="min-w-0 flex-1 truncate font-mono text-sm">{MCP_URL}</code>
					<CopyButton text={MCP_URL} label={g.copy} copiedLabel={g.copied} />
				</div>
				<ul className="flex flex-wrap gap-2">
					{g.facts.map((x) => (
						<li key={x} className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm">
							<CheckIcon className="size-3.5 text-success" />
							{x}
						</li>
					))}
				</ul>
			</header>

			{/* Diagram */}
			<Section title={g.flowTitle} lead={g.flowLead}>
				<FlowDiagram g={g} />
			</Section>

			{/* Two ways to check fit */}
			<Section title={g.fitTitle} lead={g.fitLead}>
				<div className="grid gap-4 md:grid-cols-2">
					{g.fit.map((w, i) => (
						<div key={w.title} className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h3 className="text-lg font-semibold">{w.title}</h3>
								<Badge variant={i === 0 ? "secondary" : "outline"}>{w.tag}</Badge>
							</div>
							<ol className="flex flex-wrap items-center gap-1.5">
								{w.steps.map((s, j) => (
									<li key={s} className="flex items-center gap-1.5">
										{j > 0 && <ArrowRightIcon className="size-3.5 text-muted-foreground" aria-hidden />}
										<code className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs">{s}</code>
									</li>
								))}
							</ol>
							<p className="text-sm leading-relaxed text-muted-foreground">{w.body}</p>
						</div>
					))}
				</div>
			</Section>

			{/* Setup per app */}
			<Section id="setup" title={g.setupTitle} lead={g.setupLead}>
				<Tabs defaultValue={g.platforms[0].id} className="rounded-2xl border bg-card p-3 sm:p-4">
					<TabsList className="h-auto w-full flex-wrap justify-start">
						{g.platforms.map((p) => (
							<TabsTrigger key={p.id} value={p.id} className="flex-none">
								{p.name}
							</TabsTrigger>
						))}
					</TabsList>
					{g.platforms.map((p) => (
						<TabsContent key={p.id} value={p.id} className="px-1 pt-3 sm:px-2">
							<PlatformPanel p={p} copy={g.copy} copied={g.copied} />
						</TabsContent>
					))}
				</Tabs>
			</Section>

			{/* Sign-in sequence */}
			<Section title={g.signinTitle}>
				<ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{g.signin.map((s, i) => (
						<li key={s.title} className="flex flex-col gap-1.5 rounded-2xl border bg-card p-5">
							<span className="flex size-7 items-center justify-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground">
								{i + 1}
							</span>
							<strong className="mt-1">{s.title}</strong>
							<span className="text-sm text-muted-foreground">{s.body}</span>
						</li>
					))}
				</ol>
			</Section>

			{/* Prompts */}
			<Section title={g.promptsTitle} lead={g.promptsLead}>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{g.prompts.map((p) => (
						<PromptCard key={p} prompt={p} label={g.copy} copiedLabel={g.copied} />
					))}
				</div>
			</Section>

			{/* Tools */}
			<Section title={g.toolsTitle}>
				<ul className="divide-y rounded-2xl border bg-card">
					{g.tools.map(([name, desc, kind]) => (
						<li key={name} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-4">
							<code className="font-mono text-xs sm:w-80 sm:shrink-0">{name}</code>
							<span className="flex-1 text-sm text-muted-foreground">{desc}</span>
							<Badge variant={kind === "read" ? "secondary" : "outline"} className="w-fit gap-1">
								{kind === "read" ? <BookOpenIcon /> : <PencilIcon />}
								{kind === "read" ? g.readLabel : g.writeLabel}
							</Badge>
						</li>
					))}
				</ul>
			</Section>

			{/* Can / can't */}
			<div className="grid gap-4 md:grid-cols-2">
				<List title={g.canTitle} items={t("connect.can")} ok />
				<List title={g.cannotTitle} items={t("connect.cannot")} />
			</div>

			{/* FAQ + disconnect */}
			<Section title={g.faqTitle}>
				<div className="flex flex-col gap-3">
					{g.faq.map((f) => (
						<details key={f.q} className="group rounded-xl border bg-card px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
							<summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
								<h3>{f.q}</h3>
								<ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
							</summary>
							<p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
						</details>
					))}
					<div className="rounded-xl border border-dashed px-5 py-4">
						<h3 className="font-medium">{g.disconnectTitle}</h3>
						<p className="mt-1 text-sm text-muted-foreground">{g.disconnect}</p>
					</div>
				</div>
			</Section>

			<div className="flex justify-center">
				<Button asChild size="lg">
					<Link href={signedIn ? "/dashboard" : "/register"}>
						{signedIn ? g.ctaSignedIn : g.cta}
						<ArrowRightIcon />
					</Link>
				</Button>
			</div>
		</article>
	);
}

function Section({ id, title, lead, children }: { id?: string; title: string; lead?: string; children: React.ReactNode }) {
	return (
		<section id={id} className="flex scroll-mt-20 flex-col gap-5">
			<div className="flex flex-col gap-1.5">
				<h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
				{lead && <p className="max-w-3xl text-muted-foreground">{lead}</p>}
			</div>
			{children}
		</section>
	);
}

function StepText({ s }: { s: GuideStep }) {
	return (
		<>
			{s.text}
			{s.path && (
				<span className="ml-1 inline-flex flex-wrap items-center gap-1 align-middle">
					{s.path.map((x, i) => (
						<span key={x} className="inline-flex items-center gap-1">
							{i > 0 && <ChevronRightIcon className="size-3 text-muted-foreground" aria-hidden />}
							<span className="rounded-md border bg-background px-1.5 py-0.5 text-xs font-medium">{x}</span>
						</span>
					))}
				</span>
			)}
			{s.code && <code className="ml-1 rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{s.code}</code>}
		</>
	);
}

function PlatformPanel({ p, copy, copied }: { p: Platform; copy: string; copied: string }) {
	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-2">
				<h3 className="text-lg font-semibold">{p.name}</h3>
				<Badge variant="outline">{p.kind}</Badge>
			</div>
			<ol className="flex flex-col gap-3">
				{p.steps.map((s, i) => (
					<li key={i} className="flex gap-3 text-sm leading-relaxed">
						<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
							{i + 1}
						</span>
						<span className="pt-0.5">
							<StepText s={s} />
						</span>
					</li>
				))}
			</ol>
			{p.snippet && (
				<div className="overflow-hidden rounded-xl border bg-muted/40">
					<div className="flex items-center justify-between border-b px-3 py-1.5">
						<span className="font-mono text-xs text-muted-foreground">{p.snippet.file ?? ""}</span>
						<CopyButton text={p.snippet.code} label={copy} copiedLabel={copied} />
					</div>
					<pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">{p.snippet.code}</pre>
				</div>
			)}
			{p.note && <p className="text-sm text-muted-foreground">{p.note}</p>}
		</div>
	);
}


function List({ title, items, ok }: { title: string; items: string[]; ok?: boolean }) {
	return (
		<div className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
			<h3 className="font-semibold">{title}</h3>
			<ul className="flex flex-col gap-2 text-sm">
				{items.map((x) => (
					<li key={x} className="flex items-start gap-2">
						{ok ? (
							<CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
						) : (
							<XIcon className="mt-0.5 size-4 shrink-0 text-danger" />
						)}
						<span className="text-foreground/85">{x}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
