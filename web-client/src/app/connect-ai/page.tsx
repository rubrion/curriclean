import type { Metadata } from "next";

import { AiGuide } from "@/components/ai-guide/AiGuide";
import { GUIDE } from "@/components/ai-guide/copy";
import { LegalShell } from "@/components/LegalShell";
import { auth } from "@/lib/auth";
import { getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
	const g = GUIDE[await getLocale()];
	return { title: g.metaTitle, description: g.metaDescription, alternates: { canonical: "/connect-ai" } };
}

/** Guide to using CurriClean from the user's own AI app over MCP. */
export default async function ConnectAiPage() {
	const [locale, session] = await Promise.all([getLocale(), auth()]);
	return (
		<LegalShell wide>
			<AiGuide locale={locale} signedIn={!!session} />
		</LegalShell>
	);
}
