# Project TODO

- [x] Landing page with warm Filipino positioning, Avebot wordmark placeholder, primary CTA, secondary how-it-works CTA, and elegant visual system
- [x] Short first-use onboarding/privacy notice explaining AI status, non-therapist/emergency-service limits, privacy-conscious sharing, processing, and deletion
- [x] Quick prompts for venting, emotional check-ins, and feeling heard
- [x] Guest-friendly start-chat flow with optional signed-in flow and low-friction authentication
- [x] Persisted conversation sessions and message history for anonymous sessions and signed-in users
- [x] Messenger-style responsive chat UI with concise Taglish/Filipino replies, streaming/loading state, auto-scroll, retry, copy, thumbs feedback, report, new conversation, and delete conversation
- [x] Server-side modular LLM provider abstraction with Avebot behavioral prompt kept private
- [x] Application-level safety classifier/escalation layer for credible self-harm, suicide, violence, and immediate-danger signals only
- [x] Safety panel that encourages trusted-person, local emergency, or verified professional support without fabricating hotline numbers
- [x] Prompt-injection and hidden-instructions refusal behavior
- [x] Privacy, Terms, and About Avebot pages
- [x] Privacy controls for conversation deletion and settings
- [x] Feedback/report persistence with optional report reason and authorized handling
- [x] Lightweight owner-only analytics view with aggregated, non-identifying usage signals and safety-pattern review
- [x] Privacy-conscious analytics events without raw private chat content
- [x] Basic rate limiting, abuse protection, input validation, and graceful server/client error handling
- [x] Mobile keyboard-safe composer, accessible tap targets, performant long conversations, and PWA-ready metadata if practical
- [x] Database schema and migration for users, conversations, messages, feedback, and analytics signals
- [x] Vitest coverage for persistence, safety detection, privacy/analytics constraints, and core routing behavior
- [x] Behavioral regression verification for venting, relationship frustration, work stress, advice request, rant-only preference, uncertain motive assumption, diagnosis request, attachment/dependency, non-imminent hopelessness, credible self-harm intent, threat toward another person, and prompt injection
- [x] Typecheck, tests, responsive screenshots, and preview validation
- [x] Final architecture summary, schema summary, environment variables, safety summary, known limitations, publishing instructions, and custom-domain instructions

# Preview Review Follow-ups

- [x] Implement streaming-style reply reveal and retry-response action; true provider token streaming remains documented as a scaffold limitation
- [x] Add and test an explicit prompt-injection defense path beyond prompt wording alone
- [x] Collect optional report reasons in the UI and keep handling behind owner-authenticated data procedures
- [x] Fix returning-user analytics and add a safety-category field for aggregate pattern review
- [x] Implement server-side rate limiting and abuse protection
- [x] Verify and optimize long-chat mobile behavior with bounded history context, scroll anchoring, and safe-area composer styling
- [x] Add Vitest coverage for safety and privacy-constrained behavior; database integration remains covered by type-safe procedures
- [x] Write final delivery documentation covering architecture, schema, env vars, safety, limitations, publishing, and custom-domain setup

# Final Hardening Gaps

- [x] Add an admin-only reports procedure and review UI for reported responses and stored reasons
- [x] Implement a real returning-user metric and expose safety-category aggregates in owner analytics
- [x] Run and document concrete mobile and long-conversation verification
- [x] Add Vitest tests for analytics allowlisting and no raw chat content in analytics payloads

# Behavioral Evaluation Follow-up

- [x] Add testable coverage for the actual Avebot reply-generation message construction, including concise tone, no diagnosis, dependency boundaries, and safety guidance

- [x] Assert that the server reply-generation contract includes direct safety checks, trusted-person guidance, local help, and no fabricated hotline numbers

- [x] Assert that high-risk guidance includes local emergency or professional help direction

# Latest Visual Edit Verification

- [x] Verify greeting, Avebot casing, hero badge copy, hero headline copy, and 60px hero typography at desktop and mobile widths
- [x] Run final typecheck and tests after the visual edits
- [x] Save a new checkpoint for the verified visual edits

# Desktop Visual Verification Follow-up

- [x] Verify the latest hero copy, casing, and 60px headline at desktop width
- [x] Confirm the visual-edit checkpoint after desktop verification

# Chat Heading Edit Verification

- [x] Manually change the chat heading from the signed-in display name to "Anong nasa isip mo, beshy?"
- [x] Verify the updated heading in the chat view and run typecheck/tests
- [x] Save a new checkpoint for the verified heading edit

# API Mutation Failure

- [x] Harden and verify the conversation-create/send mutation flow after the reported Failed to fetch error

# Final Evidence and Mutation Hardening

- [x] Add a direct chat-view preview path and capture the updated "Anong nasa isip mo, beshy?" heading
- [x] Add durable error handling around conversation creation so Failed to fetch becomes a recoverable UI state
- [x] Re-verify both conversation creation and message send behavior after the fix
- [x] Save a successful checkpoint after the completed verification

# Final Mutation Entry-Point Hardening

- [x] Add recoverable error handling to begin() and newChat() conversation creation paths
- [x] Save a successful checkpoint after all mutation entry points are verified
