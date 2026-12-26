# CurriClean in the AI app directories

MCP server: `https://api.curriclean.com/mcp` (OAuth 2.1, DCR, PKCE, scope `applications`).
Code: `curriclean-api/src/mcp/` (server, consent API), consent page `web-client/src/app/connect/`.
Public pages: [connect guide](https://curriclean.com/connect-ai), [privacy](https://curriclean.com/privacy), [terms](https://curriclean.com/terms).

| | Claude connectors directory | ChatGPT plugin directory |
|---|---|---|
| Where | https://claude.ai/directory/manage | https://platform.openai.com/plugins |
| Needs | a paid Claude plan on the submitting account | a verified OpenAI organization (no ChatGPT plan) |
| Kit | `claude.md` (every field, in order), `icon-512.png` | `chatgpt/` → `scripts/store-zip.sh` → `curriclean-chatgpt.zip` |
| Left | submit | demo video link in `chatgpt/plugin.json`, then ZIP, domain token, review info, submit |

## Reviewer account

- Email `reviewer@curriclean.com` (name "Alex Morgan", fictional), password in `~/.config/curriclean/reviewer.env` (only there; mode 600). Email confirmed, no MFA, no email codes.
- Listed in `UNLIMITED_FOR` (`curriclean-api/wrangler.jsonc`): analyses never run out of credits during review.
- Demo data: Northwind Freight (applied, fit analysis + tailored CV), Brightpath Health (interviewing), Tidepool Games (saved), Quanta Analytics (rejected, fit analysis). CV for test cases: `sample-cv.md`.
- **While a review or listing is live: don't change the password, don't delete the account or its applications, don't remove it from `UNLIMITED_FOR`.**

Sign-in steps (ChatGPT review information):

> When ChatGPT asks to connect CurriClean, you are sent to curriclean.com. Sign in with the email and password above (no MFA, no email code), then click Allow on the consent screen. The account already has four applications, two with fit analyses, and never runs out of credits. Use the CV in the test cases when a prompt needs one.

## ChatGPT release notes (Review information → Supporting content)

> Initial release. ChatGPT can find open job postings that fit the user's CV (filtered by country, Brazilian state, work model and seniority, with the pay a posting states or a typical range from similar postings, marked as an estimate), read a posting in full and save it; list, read, save, update and delete the user's job applications in CurriClean; run a fit analysis of the user's CV against a job (score, strengths, gaps, interview questions), suggest CV rewrites aimed at the gaps, and show search stats and the credit balance. The CV text is used only for that run and never stored. It cannot buy credits, see payments or change the user's account.

## Additional Submission Context (ChatGPT, optional)

> CurriClean is a job application tracker with CV fit analysis. It is a tool for job seekers working on their own applications: analyze_fit and tailor_cv compare the signed-in user's own CV with a job they saved, to help them prepare. It is not a hiring or candidate-screening tool, makes no decision about anyone, and the CV text is used for that run only and never stored. The reviewer account never runs out of credits, and the four demo applications are fictional.
>
> Tool hints:
> - openWorldHint is false on every tool: they only read and change the signed-in user's own applications, and find_jobs/get_job read CurriClean's own index of public job postings (the CV text is used for that search only, never stored). The analysis runs on CurriClean's own model (Cloudflare Workers AI) and nothing is published or sent to anyone.
> - destructiveHint is true on update_application and delete_application, and on analyze_fit and tailor_cv because they replace the analysis or the tailored CV stored on the application.
> - analyze_fit and tailor_cv spend credits the user already holds (a free daily credit or credits bought on curriclean.com). No payment happens through ChatGPT.
>
> Job search has abuse limits: 30 searches and 100 full postings per account per day, and get_job / save_job only open postings the account got from find_jobs in the last 24 hours. The test cases stay well inside them.
>
> Support: hello@rubrion.ai

## Steps left

1. Demo video (onboarding-video skill, English, reviewer account) → unlisted YouTube → `demo_recording_url` → `scripts/store-zip.sh`.
2. ChatGPT: upload ZIP → MCPs → Connect → domain token into `OPENAI_APPS_CHALLENGE` (`curriclean-api/wrangler.jsonc`), deploy, Verify Domain → connect with the reviewer → findings → review info → submit.
3. Claude: submit `claude.md` once a paid plan is on the submitting account.

## Keeping the listings current

After any change to `curriclean-api/src/mcp/` or this folder, run `node scripts/chatgpt-check.mjs` and `node scripts/claude-check.mjs` (skills `chatgpt-plugin-listing` and `claude-connector-listing` in rubrion/.github). They say whether a new ChatGPT ZIP or a Claude portal edit is needed; after uploading or submitting, run them with `--released` and commit the `*-released.json` they write.

Icons: `python3 scripts/store-icons.py` (from `web-client/public/logo.png` and `brand/curriclean-icon-512.png`).
