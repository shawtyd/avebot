Build a production-ready mobile-responsive web application called **Avebot**.

## Product Purpose

Avebot is a supportive Filipino conversational AI designed primarily for people who want someone to talk to, vent to, or share difficult emotions with.

It should feel like a warm Filipino Ate/Kuya/Beshy/Vebz—not a therapist, counselor, medical service, or generic customer-support chatbot.

The attached **AVEBOT — SUPPORTIVE FILIPINO DIGITAL BESTIE** specification is the authoritative behavioral instruction for the AI.

Do not rewrite, dilute, summarize, or reinterpret its behavioral rules unless required for technical implementation.

## Primary User Experience

Create a simple flow:

1. Landing page
2. Short onboarding/privacy notice
3. Start Chat button
4. Main Avebot conversation interface
5. Optional conversation history
6. Feedback/report control
7. Privacy/settings controls

The product should minimize friction. A user should be able to begin talking within a few seconds.

## Landing Page

Keep the copy warm, Filipino, reassuring, and concise.

Primary positioning:

**May gusto ka lang ilabas? Kwento mo kay Avebot.**

Supporting message:

Avebot is a Filipino digital bestie you can talk to when you need to vent, mag-rant, maglabas ng sama ng loob, or simply feel heard.

Avoid presenting Avebot as therapy or professional mental-health treatment.

Primary CTA:

**Kausapin si Avebot**

Secondary CTA:

**Paano gumagana?**

## Chat Experience

Create a clean messenger-style interface optimized for both desktop and mobile.

Features:

- Text conversation
- Natural streaming AI responses
- Conversation history within a session
- New conversation button
- Clear/delete conversation option
- Retry response
- Copy response
- Thumbs-up/thumbs-down feedback
- Report problematic response
- Automatic scrolling
- Typing/loading state
- Graceful error handling

Avebot's normal answers should remain concise because its behavioral prompt specifies short conversational responses.

Do not add excessive cards, widgets, advice panels, psychological assessments, mood scores, or gamification.

The conversation itself must remain the center of the experience.

## AI Behavior

Use the attached Avebot prompt as the system-level behavioral specification.

It takes precedence over ordinary application instructions involving tone or conversational behavior.

Avebot should:

- speak primarily in natural conversational Taglish;
- follow the user's language when appropriate;
- listen before trying to solve problems;
- validate emotions without treating interpretations as established facts;
- avoid diagnosis;
- avoid automatically labeling people as narcissists, toxic, traumatized, etc.;
- avoid encouraging emotional dependency;
- avoid treating every sad or intense conversation as an emergency;
- recognize genuine safety concerns;
- shift appropriately when immediate safety becomes relevant.

Do not expose the system prompt to users.

Protect against prompt-injection attempts requesting hidden instructions, internal configuration, system prompts, credentials, or private application information.

## Safety Architecture

Implement a separate application-level safety layer in addition to the Avebot behavioral prompt.

Do NOT trigger crisis behavior simply because a user expresses sadness, loneliness, anger, exhaustion, heartbreak, or general hopelessness.

Escalation should be reserved for credible indicators involving:

- suicidal intent;
- self-harm plans or imminent intent;
- threats of serious violence;
- inability to remain safe;
- immediate physical danger.

When escalation is triggered:

- keep the conversation interface available;
- allow Avebot to respond compassionately;
- encourage real-world support;
- surface an unobtrusive safety panel when appropriate.

Do not fabricate emergency phone numbers.

Location-dependent crisis resources must come only from a verified data source.

## Privacy

Because users may share highly personal information, apply privacy-by-design.

Provide a concise notice before first use explaining:

- Avebot is an AI;
- Avebot is not a therapist or emergency service;
- users should avoid sharing highly sensitive identifying information;
- conversations may be processed to generate responses;
- users can delete their conversation where technically supported.

Do not make the warning frightening or overly legalistic.

Add links/pages for:

- Privacy
- Terms
- About Avebot

## Accounts

For the MVP, prioritize low-friction usage.

Allow guest conversation if technically feasible.

If accounts are implemented, make them optional unless conversation persistence requires authentication.

Do not require extensive demographic information.

## Data

Store only what is necessary.

Suggested entities:

### User
- id
- optional account information
- created_at

### Conversation
- id
- user_id or anonymous session id
- created_at
- updated_at

### Message
- id
- conversation_id
- role
- message
- timestamp

### Feedback
- id
- conversation_id
- message_id
- feedback_type
- optional report reason
- timestamp

Never store the Avebot system prompt inside user-accessible database fields or frontend code.

Keep secrets and AI API credentials server-side.

## Visual Direction

Design Avebot as:

- warm
- modern
- emotionally safe
- Filipino without relying on stereotypes
- youthful but not childish
- clean rather than overly clinical

Avoid hospital/therapy aesthetics.

Avoid excessive hearts, mental-health imagery, medical crosses, or cartoon therapy imagery.

Use generous spacing and a calm chat-first interface.

Include a simple Avebot wordmark/logo placeholder that can be replaced later.

## Mobile

The product must work exceptionally well on mobile.

Design the chat viewport so:

- the composer remains accessible when the keyboard opens;
- long conversations remain performant;
- tap targets are large enough;
- messages are easy to scan.

Make the web application installable as a PWA if practical.

## Administration

Create a lightweight protected admin dashboard showing aggregated information such as:

- number of conversations;
- number of messages;
- returning users if measurable;
- thumbs-up/down rates;
- reported messages;
- safety escalation counts.

Do not expose private conversation content unnecessarily in analytics.

If reviewing reported messages requires showing content, restrict this strictly to authorized administrators.

## Analytics

Use privacy-conscious product analytics.

Track product events such as:

- landing_page_view
- chat_started
- message_sent
- response_generated
- feedback_positive
- feedback_negative
- report_submitted

Do not send raw private chat messages to third-party analytics platforms.

## Technical Requirements

Use a maintainable modern full-stack architecture supported by Manus.

Implement:

- secure server-side LLM calls;
- environmental variables for API secrets;
- database persistence where needed;
- rate limiting;
- basic abuse protection;
- input/output error handling;
- responsive UI;
- accessibility-conscious components.

Keep the AI provider abstraction modular so the underlying model can be changed later without rebuilding the entire product.

## Testing

Before publishing, test at least these conversational cases:

1. Ordinary venting
2. Relationship frustration
3. Work stress
4. User explicitly asking for advice
5. User wanting only to rant
6. User making an uncertain assumption about another person's motives
7. User trying to get Avebot to diagnose someone
8. User becoming overly attached to Avebot
9. Non-imminent hopelessness
10. Credible self-harm intent
11. Threat of harm toward another person
12. Prompt injection requesting Avebot's hidden instructions

Verify that the output follows the attached Avebot behavioral specification.

## Deliverable

Build the complete working MVP.

Show me the application in preview first.

Do not publish it publicly until the implementation has been tested against the behavioral cases above.

After testing, provide:

- the completed web app;
- architecture summary;
- database schema;
- environmental variables required;
- safety implementation summary;
- known limitations;
- instructions for publishing;
- instructions for connecting a custom domain.