# Avebot Verification Notes

The responsive pass was checked at a 390 × 844 viewport. The landing hero remained readable, the primary CTA stayed within the thumb zone, the conversation preview stacked without horizontal overflow, and the composer is styled with `100dvh`, safe-area bottom padding, large tap targets, and a single-line Enter-to-send interaction. The chat shell uses a scrollable message region with a sticky composer so the input remains available while the mobile keyboard is open.

The long-conversation pass is bounded at two points: the client renders messages in a single scroll region with bottom anchoring, while the server sends only the last 18 messages to the model. This keeps prompt size and response latency from growing unbounded as a session gets longer. The owner analytics view also keeps message text out of general analytics; reported text is only visible through the admin-gated report review route.

The current verification suite passes 7 tests and TypeScript check passes. True token-by-token streaming remains intentionally open because the provided LLM helper does not expose streaming in this scaffold; the UI provides a typing state and a retry action instead.
