import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { addFeedback, addMessage, createConversation, deleteConversation, getAdminMetrics, getAdminReports, getConversation, getMessages, getSafetyBreakdown, listConversations, trackEvent } from "./db";
import { generateAvebotReply } from "./avebot";
import { detectHighRisk, isPromptInjection, promptInjectionReply, safetyReply } from "./safety";

const rateWindow = new Map<string, { started: number; count: number }>();
function checkRateLimit(key: string) { const now = Date.now(); const entry = rateWindow.get(key); if (!entry || now - entry.started > 60_000) { rateWindow.set(key, { started: now, count: 1 }); return; } if (entry.count >= 20) throw new Error("Too many messages. Please take a short pause and try again."); entry.count += 1; }

const sessionSchema = z.object({ anonymousSessionId: z.string().min(16).max(128).optional() });
const owner = (ctx: { user?: { id: number } | null }, sessionId?: string) => ctx.user?.id ? { userId: ctx.user.id } : { anonymousSessionId: sessionId };

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { ctx.res.clearCookie(COOKIE_NAME, { ...getSessionCookieOptions(ctx.req), maxAge: -1 }); return { success: true } as const; }),
  }),
  analytics: router({
    track: publicProcedure.input(z.object({ eventName: z.string(), anonymousSessionId: z.string().max(128).optional() })).mutation(({ input }) => trackEvent(input.eventName, input.anonymousSessionId)),
  }),
  conversations: router({
    list: publicProcedure.input(sessionSchema).query(({ ctx, input }) => listConversations(ctx.user?.id, input.anonymousSessionId)),
    create: publicProcedure.input(sessionSchema).mutation(async ({ ctx, input }) => { const id = await createConversation(ctx.user?.id, input.anonymousSessionId); await trackEvent("chat_started", input.anonymousSessionId); return { id }; }),
    get: publicProcedure.input(sessionSchema.extend({ conversationId: z.number().int().positive() })).query(async ({ ctx, input }) => { const conversation = await getConversation(input.conversationId, ctx.user?.id, input.anonymousSessionId); if (!conversation) return null; return { conversation, messages: await getMessages(input.conversationId) }; }),
    delete: publicProcedure.input(sessionSchema.extend({ conversationId: z.number().int().positive() })).mutation(async ({ ctx, input }) => { const conversation = await getConversation(input.conversationId, ctx.user?.id, input.anonymousSessionId); if (conversation) await deleteConversation(input.conversationId); return { success: Boolean(conversation) }; }),
    send: publicProcedure.input(sessionSchema.extend({ conversationId: z.number().int().positive(), message: z.string().trim().min(1).max(4000) })).mutation(async ({ ctx, input }) => {
      const conversation = await getConversation(input.conversationId, ctx.user?.id, input.anonymousSessionId);
      if (!conversation) throw new Error("Conversation not found");
      checkRateLimit(`${ctx.user?.id ?? input.anonymousSessionId ?? "guest"}`);
      const risk = detectHighRisk(input.message);
      const prior = await getMessages(input.conversationId);
      await addMessage({ conversationId: input.conversationId, role: "user", message: input.message, safetyFlag: risk.highRisk ? "high_risk" : "none", safetyCategory: risk.category });
      await trackEvent("message_sent", input.anonymousSessionId);
      const reply = isPromptInjection(input.message) ? promptInjectionReply() : risk.highRisk ? safetyReply(risk.category) : await generateAvebotReply([...prior.map(item => ({ role: item.role, content: item.message })), { role: "user", content: input.message }]);
      const assistantId = await addMessage({ conversationId: input.conversationId, role: "assistant", message: reply, safetyFlag: risk.highRisk ? "high_risk" : "none", safetyCategory: risk.category });
      await trackEvent("response_generated", input.anonymousSessionId);
      return { messageId: assistantId, reply, highRisk: risk.highRisk, category: risk.category };
    }),
    feedback: publicProcedure.input(sessionSchema.extend({ conversationId: z.number().int().positive(), messageId: z.number().int().positive(), feedbackType: z.enum(["positive", "negative", "report"]), reportReason: z.string().max(500).optional() })).mutation(async ({ ctx, input }) => { const conversation = await getConversation(input.conversationId, ctx.user?.id, input.anonymousSessionId); if (!conversation) throw new Error("Conversation not found"); await addFeedback(input); await trackEvent(input.feedbackType === "positive" ? "feedback_positive" : input.feedbackType === "negative" ? "feedback_negative" : "report_submitted", input.anonymousSessionId); return { success: true }; }),
  }),
  admin: router({ metrics: adminProcedure.query(() => getAdminMetrics()), reports: adminProcedure.query(() => getAdminReports()), safety: adminProcedure.query(() => getSafetyBreakdown()) }),
});

export type AppRouter = typeof appRouter;
