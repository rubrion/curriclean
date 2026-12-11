import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ConnectCard } from "@/components/ConnectCard";
import { LegalShell } from "@/components/LegalShell";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Connect an AI app", robots: { index: false, follow: false } };

/**
 * Consent page for AI apps (Claude, ChatGPT…) connecting over MCP. The API's
 * /oauth/authorize validates the request and sends the browser here with the
 * same query; Allow completes the grant on the API (src/mcp/authorize.ts there).
 */
export default async function ConnectPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
	const params = await searchParams;
	const qs = new URLSearchParams();
	for (const [k, v] of Object.entries(params)) for (const one of [v].flat()) qs.append(k, one);
	const query = qs.toString();
	const session = await auth();
	if (!session) redirect(`/login?callbackUrl=${encodeURIComponent(`/connect?${query}`)}`);
	return (
		<LegalShell>
			<ConnectCard query={query} email={session.user?.email ?? ""} />
		</LegalShell>
	);
}
