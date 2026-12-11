"use client";

import { CheckIcon, CopyIcon, PlugZapIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n/client";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiQuery } from "@/lib/useApiQuery";
import { useBearer } from "@/lib/useBearer";

const MCP_URL = "https://api.curriclean.com/mcp";

/** AI apps connected over MCP: the URL to add, and a disconnect button each. */
export function ConnectedApps() {
	const { t, intl } = useI18n();
	const bearer = useBearer();
	const { data, reload } = useApiQuery("mcp-grants", (b) => api.mcpGrants(b));
	const [copied, setCopied] = useState(false);
	const [busy, setBusy] = useState<string | null>(null);

	async function disconnect(id: string) {
		setBusy(id);
		try {
			await api.revokeMcpGrant(bearer, id);
			reload();
		} finally {
			setBusy(null);
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<PlugZapIcon className="size-4 text-primary" />
					{t("mcp.title")}
				</CardTitle>
				<CardDescription>{t("mcp.desc")}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<div className="flex items-center gap-2">
					<code className="flex-1 truncate rounded-md bg-muted px-3 py-2 font-mono text-sm">{MCP_URL}</code>
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							navigator.clipboard.writeText(MCP_URL);
							setCopied(true);
							setTimeout(() => setCopied(false), 1500);
						}}
					>
						{copied ? <CheckIcon /> : <CopyIcon />} {copied ? t("mcp.copied") : t("mcp.copy")}
					</Button>
				</div>
				<Link href="/connect-ai" className="text-sm text-primary underline-offset-4 hover:underline">
					{t("mcp.help")}
				</Link>
				{data && data.grants.length === 0 && <p className="text-sm text-muted-foreground">{t("mcp.none")}</p>}
				{data && data.grants.length > 0 && (
					<ul className="divide-y rounded-md border">
						{data.grants.map((g) => (
							<li key={g.id} className="flex items-center justify-between gap-2 px-3 py-2">
								<div className="flex flex-col">
									<span className="text-sm font-medium">{g.client}</span>
									<span className="text-xs text-muted-foreground">
										{t("mcp.connected", { date: formatDate(new Date(g.created_at * 1000).toISOString(), intl) })}
									</span>
								</div>
								<Button variant="outline" size="sm" disabled={busy === g.id} onClick={() => disconnect(g.id)}>
									{t("mcp.disconnect")}
								</Button>
							</li>
						))}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}
