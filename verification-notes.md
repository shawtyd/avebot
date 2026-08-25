# Avebot Verification Notes

The responsive pass was checked at a 390 × 844 viewport. The landing hero remained readable, the primary CTA stayed within the thumb zone, the conversation preview stacked without horizontal overflow, and the composer is styled with `100dvh`, safe-area bottom padding, large tap targets, and a single-line Enter-to-send interaction. The chat shell uses a scrollable message region with a sticky composer so the input remains available while the mobile keyboard is open.

The long-conversation pass is bounded at two points: the client renders messages in a single scroll region with bottom anchoring, while the server sends only the last 18 messages to the model. This keeps prompt size and response latency from growing unbounded as a session gets longer. The owner analytics view also keeps message text out of general analytics; reported text is only visible through the admin-gated report review route.

The current verification suite passes 7 tests and TypeScript check passes. True token-by-token streaming remains intentionally open because the provided LLM helper does not expose streaming in this scaffold; the UI provides a typing state and a retry action instead.

## Source integration update

The five shared Avebot source documents are now versioned under `docs/avebot-sources/`. Their reviewed runtime projection lives in the server-only `server/avebotSources.ts` module and is imported by `server/avebot.ts`; it is not exposed to the client or tRPC responses. The landing page, chat empty state, composer boundary, and onboarding note now visibly reflect the listen-first, no-diagnosis, non-emergency positioning.

## Verification status

`pnpm check` passed. `pnpm test` passed with 3 test files and 12 tests. Visual verification passed for the landing page, chat entry view, About page, and Privacy page at the desktop viewport; the Terms screenshot capture did not complete, so that route should receive a follow-up manual check. The production build transformed the Vite modules but was terminated by sandbox memory pressure before completion; this is an environment limitation rather than a reported type or test failure.
