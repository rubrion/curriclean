import type { Metadata } from "next";

import { LegalShell } from "@/components/LegalShell";
import { TERMS, TERMS_UPDATED } from "@/content/terms";
import { getLocale } from "@/i18n/server";

export const metadata: Metadata = {
	title: "Terms of use",
	description: "The rules for using CurriClean: account, credits, AI results and connected AI apps.",
	alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
	const locale = await getLocale();
	const p = TERMS[locale];
	return (
		<LegalShell>
			<article className="flex flex-col gap-8">
				<header className="flex flex-col gap-2">
					<h1 className="text-3xl font-semibold tracking-tight">{p.title}</h1>
					<p className="text-sm text-muted-foreground">
						{p.updated} {TERMS_UPDATED}
					</p>
					<p className="text-foreground/80">{p.intro}</p>
				</header>
				{p.sections.map((s) => (
					<section key={s.title} className="flex flex-col gap-2">
						<h2 className="text-lg font-semibold">{s.title}</h2>
						{s.body.map((b) => (
							<p key={b} className="leading-relaxed text-foreground/80">
								{b}
							</p>
						))}
					</section>
				))}
			</article>
		</LegalShell>
	);
}
