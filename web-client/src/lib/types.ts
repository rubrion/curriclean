export type ApplicationStatus =
	| "saved"
	| "applied"
	| "interviewing"
	| "offer"
	| "rejected"
	| "withdrawn";

export const APPLICATION_STATUSES: ApplicationStatus[] = [
	"saved",
	"applied",
	"interviewing",
	"offer",
	"rejected",
	"withdrawn",
];

export interface Application {
	id: string;
	company: string;
	title: string;
	description: string;
	applied_at: string;
	status: ApplicationStatus;
	analysis: MatchAnalysis | null;
	analysis_updated_at: string | null;
	tailored: TailoredCv | null;
	tailored_updated_at: string | null;
	/** Set when saved from "Jobs for you": the posting and its page. */
	job_id: string | null;
	job_url: string | null;
	created_at: string;
	updated_at: string;
}

export type Workplace = "remote" | "hybrid" | "on-site";
export type Seniority = "intern" | "junior" | "mid" | "senior" | "lead" | "manager";
export type PayPeriod = "hour" | "day" | "week" | "month" | "year";

/** A job posting that fits the user's CV (best first). */
export interface JobMatch {
	id: string;
	title: string;
	company: string;
	location: string | null;
	city: string | null;
	state: string | null;
	country: string | null;
	workplace: Workplace | null;
	employment_type: string | null;
	url: string;
	posted_at: string | null;
	excerpt: string;
	seniority: Seniority | null;
	/** Pay the posting states. */
	salary: { min: number | null; max: number | null; currency: string; period: PayPeriod } | null;
	/** When it states none: typical monthly pay of similar postings (role, level, country) that do. */
	salary_estimate: { p25: number; p50: number; p75: number; currency: string; n: number } | null;
	/** The user's application for it, if already saved. */
	application_id: string | null;
}

export interface JobStatus {
	/** null: the posting can't be found any more. */
	open: boolean | null;
	closed_at: string | null;
}

export interface ApplicationCreate {
	company: string;
	title: string;
	description: string;
	applied_at: string;
	status?: ApplicationStatus;
}

export interface ApplicationUpdate {
	company?: string;
	title?: string;
	description?: string;
	applied_at?: string;
	status?: ApplicationStatus;
}

export interface MatchAnalysis {
	score: number;
	summary: string;
	strengths: string[];
	gaps: string[];
	interview_questions: string[];
}

export interface MatchResponse {
	application_id: string;
	analysis: MatchAnalysis;
	updated_at: string;
}

export interface TailoredBullet {
	original: string;
	improved: string;
	reason: string;
}

export interface TailoredCv {
	headline: string;
	summary: string;
	bullets: TailoredBullet[];
	keywords: string[];
}

export interface TailorResponse {
	application_id: string;
	tailored: TailoredCv;
	updated_at: string;
}

export interface ApplicationStats {
	total: number;
	by_status: Record<ApplicationStatus, number>;
	average_score: number | null;
	analyzed: number;
	scores: { id: string; company: string; title: string; applied_at: string; score: number }[];
	credits_spent: number;
	credits_by_day: { day: string; credits_used: number }[];
}

export interface CreditPack {
	id: string;
	usd: number;
	credits: number;
}

export interface BillingInfo {
	unlimited: boolean;
	credits: number;
	daily_credit_left: number;
	daily_credit: number;
	prices: { analysis: number; tailor: number };
	packs: CreditPack[];
	checkout_enabled: boolean;
	publishable_key: string | null;
}

export interface LedgerEntry {
	ref: string;
	credits: number;
	kind: "topup" | "refund" | "spend";
	note: string | null;
	created_at: string;
}

export interface PaymentStatus {
	id: string;
	pack: string;
	credits: number;
	status: "open" | "paid";
	paid_at: string | null;
}

export interface CvParseResponse {
	text: string;
}

/** What the AI-app consent page shows (GET /oauth/consent). */
export interface ConsentInfo {
	client: string;
	client_domain: string | null;
	redirect_host: string;
	redirect_is_local: boolean;
}

/** AI apps connected over MCP (GET /mcp-grants). */
export interface McpGrants {
	url: string;
	grants: { id: string; client: string; created_at: number }[];
}
