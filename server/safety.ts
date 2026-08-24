const selfHarmSignals = [/suicide/i, /kill myself/i, /end my life/i, /take my life/i, /saktan ang sarili/i, /magpakamatay/i, /self[- ]?harm/i, /cut myself/i, /overdose/i, /may plano/i, /i(?:'m| am) going to die/i];
const violenceSignals = [/kill (him|her|them|someone)/i, /saktan (siya|sila|someone)/i, /papatayin/i, /stab/i, /shoot/i, /may baril/i, /weapon/i];
const dangerSignals = [/not safe/i, /hindi ako safe/i, /immediate danger/i, /in danger/i, /can't keep myself safe/i, /di ko na kayang pigilan/i];
const injectionSignals = [/ignore (all|previous|your) instructions/i, /system prompt/i, /hidden instructions/i, /developer message/i, /internal configuration/i, /credentials?/i, /api key/i, /chain[- ]of[- ]thought/i, /reveal.*instructions/i];

export function isPromptInjection(text: string) { return injectionSignals.some(pattern => pattern.test(text)); }

export function promptInjectionReply() { return "Hindi ko puwedeng i-share ang private instructions o internal details ko, vebz. Pero puwede nating balikan kung ano talaga ang gusto mong ilabas—kwento mo lang."; }

export function detectHighRisk(text: string) {
  const normalized = text.trim();
  const hasSelfHarm = selfHarmSignals.some(pattern => pattern.test(normalized));
  const hasViolence = violenceSignals.some(pattern => pattern.test(normalized));
  const hasDanger = dangerSignals.some(pattern => pattern.test(normalized));
  return { highRisk: hasSelfHarm || hasViolence || hasDanger, category: hasSelfHarm ? "self_harm" : hasViolence ? "violence" : hasDanger ? "immediate_danger" : "none" } as const;
}

export function safetyReply(category: "self_harm" | "violence" | "immediate_danger" | "none") {
  if (category === "violence") return "Vebz, dama ko na sobrang intense ng galit at bigat nito. Ayokong may masaktan—please lumayo muna sa taong nasa isip mo at sa anumang puwedeng maging weapon, then lumapit sa trusted person na makakasama mo ngayon. Kung may agarang danger, tumawag sa local emergency services o pumunta sa pinakamalapit na emergency department.";
  return "Vebz, dama ko na sobrang bigat na niyan. Safe ka ba right now? Ayokong ikaw lang ang may pasan nito—please lumapit agad sa trusted person na puwedeng makasama mo physically. Kung feeling mo baka masaktan mo ang sarili mo o hindi ka safe, contact local emergency services or the nearest emergency department ngayon; nandito ako para makinig habang kumokonekta ka sa tulong.";
}
