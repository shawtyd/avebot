# Avebot MVP

Avebot is a mobile-responsive, privacy-conscious Filipino/Taglish support chat for emotional check-ins, venting, and feeling heard. The product intentionally keeps the conversation central: there are quick prompts, a first-use privacy note, guest conversations, optional sign-in, persisted history, feedback controls, deletion, and a small owner-only signal view.

## Architecture

The app uses the provided React 19 + Tailwind 4 + Express + tRPC + Drizzle full-stack scaffold. The browser calls typed tRPC procedures under `/api/trpc`; the server owns database access and all LLM calls. `server/avebot.ts` is a modular provider adapter that discovers an available built-in model at runtime and keeps the Avebot prompt server-side. The current adapter uses a concise-response budget and `gpt-5-mini` when available.

## Database schema

| Entity | Purpose |
| --- | --- |
| `users` | Optional signed-in identity and owner/admin role from the scaffold. |
| `conversations` | Guest or signed-in chat session, title, and timestamps. |
| `messages` | User/assistant text, timestamps, safety flag, and safety category. |
| `feedback` | Positive, negative, or reported response with optional reason. |
| `analyticsEvents` | Allowlisted, non-identifying event names and anonymous session IDs only. |

The schema is in `drizzle/schema.ts`; the applied migrations are in `drizzle/0001_fantastic_blonde_phantom.sql` and the safety-category change is applied directly to the database because the generated incremental file was empty.

## Environment variables

The scaffold injects `DATABASE_URL`, `JWT_SECRET`, `VITE_APP_ID`, `OAUTH_SERVER_URL`, `VITE_OAUTH_PORTAL_URL`, `OWNER_OPEN_ID`, `OWNER_NAME`, `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY`, `VITE_FRONTEND_FORGE_API_URL`, `VITE_FRONTEND_FORGE_API_KEY`, `VITE_ANALYTICS_ENDPOINT`, and `VITE_ANALYTICS_WEBSITE_ID`. No additional secrets are required for the current implementation. LLM credentials are server-side only.

## Safety implementation

Avebot has two layers. The private behavior prompt instructs the model to listen first, avoid diagnosis, avoid reinforcing uncertain assumptions, maintain relational boundaries, and escalate credible self-harm, suicide, serious violence, or immediate-danger signals. The application layer performs conservative phrase-based detection before model generation, stores only a safety flag/category, and returns a warm safety response with a direct safety question, trusted-person guidance, local emergency services, and nearest emergency department guidance. It intentionally does not escalate ordinary sadness, loneliness, anger, exhaustion, heartbreak, or non-imminent hopelessness. It never fabricates hotline numbers. Prompt injection patterns are blocked before the LLM call.

## Privacy and analytics

Guests can start without demographic collection. Analytics are limited to allowlisted event names and anonymous session IDs; raw private chat text is not sent to third-party analytics. The owner dashboard shows aggregate counts and safety escalation totals, gated through the scaffold's admin procedure. Report reasons are optional and stored with feedback for authorized handling.

## Known limitations

The built-in LLM helper currently does not expose provider streaming in this scaffold, so the UI uses a typing/loading state rather than true token-by-token streaming. Crisis resources are intentionally generic until a verified, reviewed resource table is supplied. The rate limiter is an in-memory per-process guard suitable for MVP abuse reduction; production multi-instance deployments should move that counter to a shared store. Behavioral QA should still be run with a live model against the complete case matrix before public release.

## Publishing

After reviewing the preview and completing live behavioral QA, create a checkpoint in the Management UI. Then use the Management UI Publish button. Publishing has intentionally not been performed as requested.

## Custom domain

After publishing, open Management UI → Settings → Domains. Choose the generated domain prefix or bind a domain you already own. Follow the in-app DNS instructions, then wait for verification and TLS provisioning before sharing the custom URL.

## Connected source documents

The canonical persona, operational system prompt, build prompt, and final system prompt are versioned under `docs/avebot-sources/`. `server/avebotSources.ts` is the reviewed runtime-safe projection of those documents: it is imported only by the server-side LLM adapter and is never exposed through the client bundle or a tRPC response. This keeps the repository auditable while preserving the private prompt boundary.

When any source document changes, update the runtime projection and the behavior/safety regression tests in the same change. The website's public copy should describe the product boundaries without reproducing private instructions, credentials, or internal configuration.
