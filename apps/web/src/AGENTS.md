# AGENTS.md

## Scope
This file applies to `apps/web/src` and its subdirectories unless a deeper file overrides it.

## Architecture
- `app` is the App Router surface: layouts, pages, and server actions.
- `middleware.ts` gates `/read-list` and `/admin` behind the session cookie and sends anonymous users to login with a `next` return path.
- `lib` is the server-side application layer for auth, dashboards, formatting, env loading, personalized ranking, document scoring, scoring progress, OpenRouter integration, operations visibility, read tracking, per-user source read lists, and job enqueueing. See `lib/AGENTS.md` for the module-by-module breakdown.

## Implementation Guidance
- New product behavior should usually start in `lib`, then be exposed through `app`.
- Avoid cross-importing page files. Share behavior through `lib` instead.
- Keep browser concerns in page components and data concerns in library modules.
- Keep DB access centralized and explicit, with external APIs wrapped in focused modules.
- Long-running work such as crawling and scoring belongs in the worker; web helpers should only enqueue jobs.
- `lib/scoring.ts` also exposes an inline (non-worker) scoring path used by `app/api/score-all`; that route is not currently wired to any admin control, so treat it as a legacy exception rather than the pattern to follow for new work.
- Admin observability helpers may read pg-boss and pipeline tables for status/error reporting, but they should not execute long-running worker logic.
- Personalized feed reads and writes must stay scoped to the authenticated user, and deletes should preserve history with soft deletion.
- Per-user story read lists live in `user_document_read_list`; `/read-list` shows explicitly saved documents and reuses `document_reads` for read-state.
- Public feed reads may use the configured public owner profile but must not expose profile mutation controls or public-owner read state.
- When no explicit feed profile slug is requested, the selected feed profile should use the user's active profile marked as default, then fall back to the normal profile ordering.
- Personalized feed ranking should use pre-computed scores or fall back to newest in-window stories; live LLM calls during feed render are limited to failure-tolerant profile-level summaries of the already-selected top stories.
- Personalized feed ranking should stay relevance-led while applying the configured freshness boost so recent high-signal stories do not get buried by older marginally higher scores.
- Signed-in feeds should drop read stories from the top-10 shortlist and backfill with the next unread ranked candidates.
- Personalized feed ordering should include deterministic tie-breakers, usually descending document id after score/time, because top-story summary cache keys preserve the selected story order.
- OpenRouter prompt text should come from shared prompt helpers rather than route-local or lib-local string constants.
- Profile-level feed summary prompts should come from shared prompt helpers and summarize the selected top stories as a collection rather than replacing stored document scores.
- Top-story profile briefings should use the existing `ranking_cache` table keyed by profile and selected story set so admin refreshes can force regeneration without changing ranking; cache version changes should force regeneration when the briefing JSON contract changes.
- Web OpenRouter parsing should tolerate shared scoring/ranking responses with confidence and matched-signal fields while preserving displayable relevance explanations.
- Web-triggered scoring should match worker scoring: free Decider endpoints for relevance and story topic on every story in the run, DeepSeek for Michael's Take on the daily top 10 only, with batch size and model ids read from shared scoring config.
- Web OpenRouter prose calls (opinions and the industry-trend briefing) should select ordered model candidates from shared scoring config and keep the env model as the explicit final fallback.
- Web OpenRouter env defaults may remain a DeepSeek fallback for that prose. Relevance does not fall back to a chat model.
- Personalized feed time windows should filter candidate documents in SQL/application code before any OpenRouter prompt is rendered.
- Public auth actions (`loginAction` and `signupAction`) should call the shared login-attempt throttle before password verification, record the outcome for auditability, preserve `nextPath` across login error redirects, and never render raw `AUTH_ALLOWED_EMAILS` on unauthenticated pages.
- External links (`target="_blank"`) should include `rel="noopener noreferrer"`, and `/out/[documentId]` redirects should validate `http(s):` URLs without embedded credentials and emit `Referrer-Policy: no-referrer` and `Cache-Control: no-store`.
