import type { Metadata } from "next";

import { LegalShell } from "@/components/LegalShell";
import { SUPPORT } from "@/content/support";
import { getLocale } from "@/i18n/server";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
	title: "Support",
	description: "How to get help with CurriClean.",
	alternates: { canonical: "/support" },
};

export default async function SupportPage() {
	const s = SUPPORT[await getLocale()];
	const [before, after] = s.intro.split(CONTACT_EMAIL);
	return (
		<LegalShell>
			<article className="flex flex-col gap-8">
				<header className="flex flex-col gap-2">
					<h1 className="text-3xl font-semibold tracking-tight">{s.title}</h1>
					<p className="text-foreground/80">
						{before}
						<a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
							{CONTACT_EMAIL}
						</a>
						{after}
					</p>
				</header>
				{s.sections.map((x) => (
					<section key={x.title} className="flex flex-col gap-2">
						<h2 className="text-lg font-semibold">{x.title}</h2>
						{x.body.map((b) => (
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
