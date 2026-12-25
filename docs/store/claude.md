# Claude connectors directory: listing for CurriClean

Submit at https://claude.ai/directory/manage → Submit new → MCP connector (needs a paid Claude plan).
Copy each field below. Everything is in English because reviewers and the directory are.

## 1. Connection

- Server URL: `https://api.curriclean.com/mcp`
- Every user connects to the same URL (not "multiple URLs" / "URL pattern").

## 2. Tools

Synced from the server. All 12 tools have a `title` and the three hints
(`readOnlyHint`, `destructiveHint`, `openWorldHint`), in `curriclean-api/src/mcp/server.ts`.

## 3. Listing

- **Server name** (≤100): `CurriClean`
- **One-liner** (≤200):
  `Track your job applications and see how well your CV fits each job: fit score, gaps, interview questions and CV rewrites aimed at the gaps.`
- **Description** (≤2000):

  ```
  CurriClean is a job application tracker that checks how well your CV fits each job. Paste a job posting into Claude and it saves it to your CurriClean board; share your CV and CurriClean scores the fit from 0 to 100, with your strengths, your gaps and likely interview questions, then suggests a new headline, summary and rewritten CV bullets aimed at those gaps.

  With the connector, Claude can:
  - find open jobs that fit your CV (filtered by country, Brazilian state, work model and seniority, with the pay each posting states or a typical range from similar postings), read a posting in full and save it to your board
  - list and read your applications, their status and their analyses
  - save new jobs, update their status (saved, applied, interviewing, offer, rejected, withdrawn) and delete them
  - run a fit analysis of your CV against a job
  - tailor your CV to a job
  - show your search stats and your credit balance

  Your CV text is used only for the run you ask for and is never stored. Analyses use your CurriClean credits; nothing is bought through Claude.

  You sign in on curriclean.com (email, Google, GitHub or Microsoft) and click Allow; your password never passes through Claude. Claude can't buy credits, see payments or change your account. Disconnect at any time under Credits & billing → Connected AI apps.
  ```

- **Categories** (1–5): Productivity (add Career / Jobs if the portal offers it)
- **Documentation URL**: `https://curriclean.com/connect-ai`
- **Privacy policy URL**: `https://curriclean.com/privacy`
- **Terms URL**: `https://curriclean.com/terms`
- **Support contact**: `hello@rubrion.ai`
- **Icon**: `docs/store/icon-512.png`
- **URL slug** (permanent): `curriclean`

## 4. Use cases

- **Primary use cases**: finding open jobs that fit the user's CV and comparing them with it; saving job postings to a tracker from the chat; checking how well a CV fits a job before applying; rewriting CV bullets for a specific job; preparing for interviews with the questions and gaps found; keeping application statuses current.
- **What users need before connecting**: a free CurriClean account (email confirmed, or Google/GitHub/Microsoft sign-in). No paid plan; AI runs use the free daily credit or prepaid credits.
- **Reads, writes or both**: both. Read tools: find_jobs, get_job, list_applications, get_application, get_stats, get_credits. Write tools: save_job, create_application, update_application, delete_application, analyze_fit, tailor_cv.

## 5. Company

- Company name: Rubrion (RUBRION TECH LTDA, CNPJ 57.637.752/0001-85)
- Company website: https://rubrion.ai
- Primary contact for review updates: hello@rubrion.ai

## 6. Authentication

- Requirement: users must sign in.
- Method: OAuth 2.1 with dynamic client registration (RFC 7591) and PKCE (S256); protected-resource metadata at `https://api.curriclean.com/.well-known/oauth-protected-resource/mcp`. No client ID or secret needs to be held by Anthropic.

## 7. Data handling

- API: our own (first party). The MCP server is the same backend as the app (Cloudflare Workers + D1), calling the same routes.
- Personal health data: no. Sponsored content: no.

## 8. Test & launch

Before submitting, run every tool once from a custom connector (claude.ai → Settings → Connectors → Add custom connector → the URL above), signed in with the reviewer account. Use `docs/store/sample-cv.md` as the CV.
If the listing is escalated to Verified review and they email for access, send them the reviewer account (see README.md). Never put the credentials in the portal.

## 9. Compliance

- No third-party API, no AI media generation, no instructions in tool descriptions to call other tools, no conversation data collected, public documentation at the URL above: true.
- **Financial transactions**: none through the connector. analyze_fit and tailor_cv spend credits the user already holds (the daily free credit or prepaid credits bought on the website), exactly as in the app; buying credits is not possible through the connector. Tick "no financial transactions"; if the portal asks for details, say this.
