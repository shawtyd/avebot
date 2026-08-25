import { invokeLLM, listLLMModels } from "./_core/llm";
import { AVEBOT_SYSTEM_PROMPT } from "./avebotSources";

let selectedModel: string | undefined;
async function modelId() {
  if (selectedModel) return selectedModel;
  try {
    const { data } = await listLLMModels();
    selectedModel = data.find(model => model.id === "gpt-5-mini")?.id ?? data.find(model => model.id.startsWith("gpt-5"))?.id ?? data[0]?.id;
  } catch { selectedModel = undefined; }
  return selectedModel;
}

export function buildAvebotMessages(history: Array<{ role: "user" | "assistant"; content: string }>) { return [{ role: "system" as const, content: AVEBOT_SYSTEM_PROMPT }, ...history.slice(-18)]; }

export async function generateAvebotReply(history: Array<{ role: "user" | "assistant"; content: string }>) {
  const response = await invokeLLM({
    model: await modelId(),
    messages: buildAvebotMessages(history),
    reasoning: { effort: "minimal" },
    maxTokens: 300,
  });
  const content = response.choices?.[0]?.message?.content;
  const text = typeof content === "string" ? content : Array.isArray(content) ? content.filter((part): part is { type: "text"; text: string } => part.type === "text" && typeof part.text === "string").map(part => part.text).join(" ") : "";
  if (!text.trim()) throw new Error("Avebot could not generate a reply");
  return text.trim();
}

export const privatePromptSentinel = "[private prompt protected]";
