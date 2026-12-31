export type AssistantCard = {
  eyebrow: string;
  title: string;
  meta?: string;
  action: string;
  href: string;
};

export type AssistantEntry = {
  id: string;
  label: string;
  questions: string[];
  keywords: string[];
  answer: string;
  card: AssistantCard;
  chips: string[];
};

export type AssistantReply = {
  answer: string;
  chips: string[];
  card?: AssistantCard;
};

/**
 * A question the assistant should answer but cannot yet: the facts live with Amr.
 * These are not matched, so they fall through to the fallback until they are
 * written up and moved into `entries`.
 */
export type AssistantPending = {
  id: string;
  label: string;
  questions: string[];
  keywords: string[];
  todo: string;
};

export type AssistantContent = {
  ui: Record<string, string>;
  startChips: string[];
  fallback: AssistantReply;
  refusal: AssistantReply & { keywords: string[] };
  entries: AssistantEntry[];
  pending?: AssistantPending[];
  cvUrl: string;
};

const AR_MARKS = /[\u064B-\u0652\u0670\u0640]/g;

/** Lowercase, drop Arabic diacritics and tatweel, fold alef/ya/ta-marbuta, keep letters and digits. */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(AR_MARKS, "")
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isLatin(keyword: string): boolean {
  return /^[a-z0-9 ]+$/.test(keyword);
}

/** How many of these keywords the question contains. Latin keywords match whole words, Arabic ones as substrings. */
function countHits(question: string, keywords: string[]): number {
  let hits = 0;
  for (const raw of keywords) {
    const keyword = normalize(raw);
    if (!keyword) continue;
    if (isLatin(keyword)) {
      const pattern = new RegExp(`(^|\\s)${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`);
      if (pattern.test(question)) hits += 1;
    } else if (keyword.length <= 4) {
      // Short Arabic words ("بيت", "سن") must not fire inside longer words ("بيتزا").
      if (question.split(" ").includes(keyword)) hits += 1;
    } else if (question.includes(keyword)) {
      hits += 1;
    }
  }
  return hits;
}

export type Resolution =
  | { kind: "refusal" }
  | { kind: "fallback" }
  | { kind: "entry"; entry: AssistantEntry };

/** Refusals win, then the best scoring entry, otherwise the fallback. */
export function resolve(content: AssistantContent, question: string): Resolution {
  const q = normalize(question);
  if (!q) return { kind: "fallback" };
  if (countHits(q, content.refusal.keywords) > 0) return { kind: "refusal" };

  let best: AssistantEntry | undefined;
  let bestScore = 0;
  for (const entry of content.entries) {
    const score = countHits(q, [entry.label, ...entry.questions, ...entry.keywords]);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best ? { kind: "entry", entry: best } : { kind: "fallback" };
}

export function entryById(content: AssistantContent, id: string): AssistantEntry | undefined {
  return content.entries.find((entry) => entry.id === id);
}

/** Card hrefs may point at the CV, which lives in the content file so it can be swapped in one line. */
export function resolveHref(content: AssistantContent, href: string): string {
  if (href === "@cvUrl") return content.cvUrl || "/contact";
  return href;
}
