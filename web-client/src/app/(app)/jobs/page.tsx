"use client";

import { BookmarkCheckIcon, BookmarkPlusIcon, BriefcaseIcon, ExternalLinkIcon, MapPinIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { CompanyAvatar } from "@/components/CompanyAvatar";
import { CvInput } from "@/components/CvInput";
import { ErrorAlert } from "@/components/ErrorAlert";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/client";
import { api } from "@/lib/api";
import { errorKeys, type FriendlyError, toFriendlyError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import type { JobMatch, Workplace } from "@/lib/types";
import { useBearer } from "@/lib/useBearer";

const WORKPLACES: Workplace[] = ["remote", "hybrid", "on-site"];
/** Countries with the most postings in harvest (2026-12-16), Brazil and Portugal first. */
const COUNTRIES = ["BR", "PT", "US", "GB", "CA", "DE", "MX", "CO", "ES", "FR", "IE", "NL", "IN", "SG", "JP", "AU"];

function regionName(code: string, intl: string): string {
	return new Intl.DisplayNames([intl], { type: "region" }).of(code) ?? code;
}

export default function JobsPage() {
	const bearer = useBearer();
	const { t, intl } = useI18n();
	// CV text lives only in memory, like on an application: sent for each search, never stored.
	const [cvText, setCvText] = useState("");
	const [country, setCountry] = useState("any");
	const [workplace, setWorkplace] = useState("any");
	const [jobs, setJobs] = useState<JobMatch[] | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<FriendlyError | null>(null);

	const canSearch = cvText.trim().length >= 50 && !loading && !!bearer;

	async function search() {
		if (!canSearch) return;
		setLoading(true);
		setError(null);
		try {
			setJobs(
				await api.matchJobs(bearer, cvText, {
					country: country === "any" ? undefined : country,
					workplace: workplace === "any" ? undefined : (workplace as Workplace),
				}),
			);
		} catch (e) {
			setError(toFriendlyError(e));
		} finally {
			setLoading(false);
		}
	}

	function markSaved(jobId: string, applicationId: string) {
		setJobs((prev) => prev?.map((j) => (j.id === jobId ? { ...j, application_id: applicationId } : j)) ?? null);
	}

	return (
		<div>
			<PageHeader
				title={t("jobs.title")}
				description={
					<>
						{t("jobs.subtitle")}{" "}
						<span className="mt-1 block">
							{t("jobs.ownAi")}{" "}
							<Link href="/connect-ai" target="_blank" rel="noopener" className="font-medium text-primary underline-offset-4 hover:underline">
								{t("jobs.ownAiLink")}
							</Link>
						</span>
					</>
				}
			/>
			<div className="grid gap-6 lg:grid-cols-5">
				<div className="flex flex-col gap-4 lg:col-span-2">
					<CvInput value={cvText} onChange={setCvText} />
					<Card>
						<CardContent className="flex flex-col gap-4">
							<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
								<div className="flex flex-col gap-1.5">
									<Label>{t("jobs.country")}</Label>
									<Select value={country} onValueChange={setCountry}>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="any">{t("jobs.countryAny")}</SelectItem>
											{COUNTRIES.map((c) => (
												<SelectItem key={c} value={c}>
													{regionName(c, intl)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label>{t("jobs.workplace")}</Label>
									<Select value={workplace} onValueChange={setWorkplace}>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="any">{t("jobs.workplaceAny")}</SelectItem>
											{WORKPLACES.map((w) => (
												<SelectItem key={w} value={w}>
													{t(`workplace.${w}`)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>
							<Button onClick={search} disabled={!canSearch}>
								{loading ? <Spinner /> : <SearchIcon />}
								{loading ? t("jobs.finding") : t("jobs.find")}
							</Button>
						</CardContent>
					</Card>
				</div>

				<div className="flex flex-col gap-3 lg:col-span-3">
					{error && <ErrorAlert error={error} onRetry={error.retryable ? search : undefined} />}
					{loading ? (
						Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)
					) : jobs === null ? (
						<Empty className="border">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<BriefcaseIcon />
								</EmptyMedia>
								<EmptyDescription>{t("jobs.needCv")}</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : jobs.length === 0 ? (
						<Empty className="border">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<SearchIcon />
								</EmptyMedia>
								<EmptyDescription>{t("jobs.none")}</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<>
							<p className="text-sm text-muted-foreground">{t("jobs.results", { n: jobs.length })}</p>
							{jobs.map((job) => (
								<JobCard key={job.id} job={job} onSaved={markSaved} />
							))}
						</>
					)}
				</div>
			</div>
		</div>
	);
}

function JobCard({ job, onSaved }: { job: JobMatch; onSaved: (jobId: string, applicationId: string) => void }) {
	const bearer = useBearer();
	const { t, intl } = useI18n();
	const [saving, setSaving] = useState(false);
	const place = job.location ?? [job.city, job.state].filter(Boolean).join(", ");

	async function save() {
		if (!bearer) return;
		setSaving(true);
		try {
			const { application_id } = await api.saveJob(bearer, job.id);
			onSaved(job.id, application_id);
			toast.success(t("jobs.savedToast"));
		} catch (e) {
			const k = errorKeys(toFriendlyError(e));
			toast.error(t(k.title), { description: t(k.message) });
		} finally {
			setSaving(false);
		}
	}

	return (
		<Card>
			<CardContent className="flex flex-col gap-3">
				<div className="flex items-start gap-3">
					<CompanyAvatar name={job.company} className="size-10 rounded-lg" />
					<div className="min-w-0 flex-1">
						<h2 className="font-semibold leading-snug">{job.title}</h2>
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
							<span>{job.company}</span>
							{place && (
								<span className="flex items-center gap-1">
									<MapPinIcon className="size-3.5" />
									{place}
								</span>
							)}
							{job.posted_at && <span>{t("jobs.posted", { date: formatDate(job.posted_at, intl) })}</span>}
						</div>
					</div>
					{job.workplace && <Badge variant="secondary">{t(`workplace.${job.workplace}`)}</Badge>}
				</div>
				{job.excerpt && <p className="line-clamp-3 text-sm text-foreground/80">{job.excerpt}</p>}
				<div className="flex flex-wrap justify-end gap-2">
					<Button asChild variant="ghost" size="sm">
						<a href={job.url} target="_blank" rel="noopener noreferrer">
							<ExternalLinkIcon />
							{t("jobs.open")}
						</a>
					</Button>
					{job.application_id ? (
						<Button asChild variant="outline" size="sm">
							<Link href={`/applications/${job.application_id}`}>
								<BookmarkCheckIcon />
								{t("jobs.saved")} · {t("jobs.openApplication")}
							</Link>
						</Button>
					) : (
						<Button size="sm" onClick={save} disabled={saving}>
							{saving ? <Spinner /> : <BookmarkPlusIcon />}
							{t("jobs.save")}
						</Button>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
