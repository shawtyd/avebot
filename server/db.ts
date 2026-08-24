import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, analyticsEvents, conversations, feedback, messages, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); }
    catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = values[field]; }
  }
  values.lastSignedIn = user.lastSignedIn ?? new Date();
  updateSet.lastSignedIn = values.lastSignedIn;
  if (user.role !== undefined || user.openId === ENV.ownerOpenId) {
    values.role = user.role ?? "admin";
    updateSet.role = values.role;
  }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function ownerFilter(userId?: number, anonymousSessionId?: string) {
  return userId ? eq(conversations.userId, userId) : eq(conversations.anonymousSessionId, anonymousSessionId ?? "");
}

export async function createConversation(userId?: number, anonymousSessionId?: string) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  const result = await db.insert(conversations).values({ userId: userId ?? null, anonymousSessionId: userId ? null : anonymousSessionId ?? null }).$returningId();
  return result[0]?.id;
}

export async function listConversations(userId?: number, anonymousSessionId?: string) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(conversations).where(ownerFilter(userId, anonymousSessionId)).orderBy(desc(conversations.updatedAt));
}

export async function getConversation(conversationId: number, userId?: number, anonymousSessionId?: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(conversations).where(and(eq(conversations.id, conversationId), ownerFilter(userId, anonymousSessionId))).limit(1);
  return result[0];
}

export async function getMessages(conversationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
}

export async function addMessage(input: { conversationId: number; role: "user" | "assistant"; message: string; safetyFlag?: "none" | "high_risk"; safetyCategory?: string }) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  const result = await db.insert(messages).values(input).$returningId();
  return result[0]?.id;
}

export async function deleteConversation(conversationId: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(messages).where(eq(messages.conversationId, conversationId));
  await db.delete(feedback).where(eq(feedback.conversationId, conversationId));
  await db.delete(conversations).where(eq(conversations.id, conversationId));
}

export async function addFeedback(input: { conversationId: number; messageId: number; feedbackType: "positive" | "negative" | "report"; reportReason?: string }) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.insert(feedback).values(input);
}

export const allowedAnalyticsEvents = ["landing_page_view", "chat_started", "message_sent", "response_generated", "feedback_positive", "feedback_negative", "report_submitted"] as const;
export function isAllowedAnalyticsEvent(eventName: string): eventName is typeof allowedAnalyticsEvents[number] { return allowedAnalyticsEvents.includes(eventName as typeof allowedAnalyticsEvents[number]); }

export function buildAnalyticsPayload(eventName: string, anonymousSessionId?: string) { return { eventName, anonymousSessionId: anonymousSessionId ?? null }; }

export async function trackEvent(eventName: string, anonymousSessionId?: string) {
  const db = await getDb(); if (!db) return;
  if (!isAllowedAnalyticsEvent(eventName)) return;
  await db.insert(analyticsEvents).values(buildAnalyticsPayload(eventName, anonymousSessionId));
}

export async function getAdminReports() {
  const db = await getDb(); if (!db) return [];
  return db.select({ id: feedback.id, conversationId: feedback.conversationId, messageId: feedback.messageId, reportReason: feedback.reportReason, createdAt: feedback.createdAt, message: messages.message }).from(feedback).innerJoin(messages, eq(feedback.messageId, messages.id)).where(eq(feedback.feedbackType, "report")).orderBy(desc(feedback.createdAt)).limit(50);
}

export async function getSafetyBreakdown() {
  const db = await getDb(); if (!db) return [];
  return db.select({ category: messages.safetyCategory, count: sql<number>`count(*)` }).from(messages).where(eq(messages.safetyFlag, "high_risk")).groupBy(messages.safetyCategory);
}

export async function getAdminMetrics() {
  const db = await getDb(); if (!db) return { conversations: 0, messages: 0, returningUsers: 0, positive: 0, negative: 0, reports: 0, safetyEscalations: 0 };
  const [conversationCount] = await db.select({ count: sql<number>`count(*)` }).from(conversations);
  const [messageCount] = await db.select({ count: sql<number>`count(*)` }).from(messages);
  const [returning] = await db.select({ count: sql<number>`count(*)` }).from(sql`(select ${analyticsEvents.anonymousSessionId} from ${analyticsEvents} where ${analyticsEvents.eventName} = 'chat_started' and ${analyticsEvents.anonymousSessionId} is not null group by ${analyticsEvents.anonymousSessionId} having count(*) > 1) as repeat_sessions`);
  const [positive] = await db.select({ count: sql<number>`count(*)` }).from(feedback).where(eq(feedback.feedbackType, "positive"));
  const [negative] = await db.select({ count: sql<number>`count(*)` }).from(feedback).where(eq(feedback.feedbackType, "negative"));
  const [reports] = await db.select({ count: sql<number>`count(*)` }).from(feedback).where(eq(feedback.feedbackType, "report"));
  const [safety] = await db.select({ count: sql<number>`count(*)` }).from(messages).where(eq(messages.safetyFlag, "high_risk"));
  return { conversations: Number(conversationCount?.count ?? 0), messages: Number(messageCount?.count ?? 0), returningUsers: Number(returning?.count ?? 0), positive: Number(positive?.count ?? 0), negative: Number(negative?.count ?? 0), reports: Number(reports?.count ?? 0), safetyEscalations: Number(safety?.count ?? 0) };
}
