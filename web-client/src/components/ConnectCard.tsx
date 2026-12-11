"use client";

import { PlugZapIcon, TriangleAlertIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { ErrorAlert } from "@/components/ErrorAlert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/client";
import { api, ApiError } from "@/lib/api";
import { toFriendlyError } from "@/lib/errors";
import type { ConsentInfo } from "@/lib/types";
import { useBearer } from "@/lib/useBearer";

export function ConnectCard({ query, email }: { query: string; email: string }) {
	const { t } = useI18n();
	const bearer = useBearer();
	const [info, setInfo] = useState<ConsentInfo | null>(null);
	const [err, setErr] = useState<unknown>(null);
	const [busy, setBusy] = useState<"allow" | "deny" | null>(null);

	useEffect(() => {
		api.consentInfo(query).then(setInfo, setErr);
	}, [query]);

	async function decide(approve: boolean) {
		setBusy(approve ? "allow" : "deny");
		setErr(null);
		try {
			const { redirect_to } = await api.consent(bearer, query, approve);
			window.location.href = redirect_to;
		} catch (e) {
			setErr(e);
			setBusy(null);
		}
	}

	if (err && !info) {
		return (
			<Card>
				<CardContent className="flex flex-col gap-3">
					<h1 className="text-xl font-semibold">{t("connect.title")}</h1>
					<p className="text-foreground/80">{t("connect.invalid")}</p>
				</CardContent>
			</Card>
		);
	}
	if (!info) {
		return (
			<div className="flex justify-center py-16">
				<Spinner />
			</div>
		);
	}

	const can = t("connect.can").split("|");
	const cannot = t("connect.cannot").split("|");
	return (
		<Card className="mx-auto max-w-lg">
			<CardContent className="flex flex-col gap-5">
				<header className="flex flex-col gap-2">
					<PlugZapIcon className="size-6 text-primary" />
					<h1 className="text-xl font-semibold">{t("connect.heading", { client: info.client })}</h1>
					<p className="text-sm text-muted-foreground">
						{t("connect.account", { email })} · {t("connect.redirect", { host: info.client_domain ?? info.redirect_host })}
					</p>
				</header>
				{info.redirect_is_local && (
					<p className="flex gap-2 rounded-md bg-warning/10 p-3 text-sm">
						<TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
						{t("connect.local")}
					</p>
				)}
				<section className="flex flex-col gap-1.5">
					<h2 className="text-sm font-medium">{t("connect.canTitle")}</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-foreground/80">
						{can.map((x) => (
							<li key={x}>{x}</li>
						))}
					</ul>
				</section>
				<section className="flex flex-col gap-1.5">
					<h2 className="text-sm font-medium">{t("connect.cannotTitle")}</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-foreground/80">
						{cannot.map((x) => (
							<li key={x}>{x}</li>
						))}
					</ul>
				</section>
				<p className="text-xs text-muted-foreground">{t("connect.revoke")}</p>
				{err != null && !(err instanceof ApiError && err.detail === "EMAIL_NOT_VERIFIED") && <ErrorAlert error={toFriendlyError(err)} />}
				{err instanceof ApiError && err.detail === "EMAIL_NOT_VERIFIED" && (
					<p className="text-sm text-danger">{t("connect.verify")}</p>
				)}
				<div className="flex justify-end gap-2">
					<Button variant="outline" disabled={!!busy || !bearer} onClick={() => decide(false)}>
						{busy === "deny" && <Spinner />} {t("connect.deny")}
					</Button>
					<Button disabled={!!busy || !bearer} onClick={() => decide(true)}>
						{busy === "allow" && <Spinner />} {t("connect.allow")}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
