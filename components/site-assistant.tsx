"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import arContent from "@/content/assistant/ar.json";
import enContent from "@/content/assistant/en.json";
import {
  entryById,
  resolve,
  resolveHref,
  type AssistantCard,
  type AssistantContent,
  type AssistantEntry,
} from "@/lib/assistant";

type Lang = "en" | "ar";

type Message = {
  key: number;
  role: "bot" | "user";
  text: string;
  card?: AssistantCard;
  chips?: string[];
};

const CONTENT: Record<Lang, AssistantContent> = {
  en: enContent as AssistantContent,
  ar: arContent as AssistantContent,
};

const AR_FONT = '"Noto Sans Arabic", "Geeza Pro", "Segoe UI", Tahoma, sans-serif';
const LANG_KEY = "assistant-lang";

function ChatIcon({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.8L3 21l1.9-5.2A8.4 8.4 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5Z" />
    </svg>
  );
}

export function SiteAssistant() {
  const [lang, setLang] = useState<Lang>("en");
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [keyboardBox, setKeyboardBox] = useState<{ height: number; bottom: number } | null>(null);

  const seq = useRef(0);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const content = CONTENT[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "ar" || saved === "en") setLang(saved);
    } catch {
      /* private mode */
    }
  }, []);

  const nextKey = () => {
    seq.current += 1;
    return seq.current;
  };

  const push = useCallback((message: Omit<Message, "key">) => {
    seq.current += 1;
    const key = seq.current;
    setMessages((current) => [...current, { ...message, key }]);
  }, []);

  const reset = useCallback(
    (nextLang: Lang) => {
      seq.current = 0;
      const copy = CONTENT[nextLang];
      setMessages([{ key: 1, role: "bot", text: copy.ui.greeting, chips: copy.startChips }]);
      seq.current = 1;
    },
    [],
  );

  useEffect(() => {
    if (open) reset(lang);
  }, [open, lang, reset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        window.setTimeout(() => launcherRef.current?.focus(), 0);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // The on-screen keyboard shrinks the visual viewport, not the layout viewport,
  // so `dvh` alone leaves the input row sitting behind the keyboard. Track the
  // visual viewport while the panel is open and size/lift the panel from it.
  useEffect(() => {
    if (!open) return;
    const vv = window.visualViewport;
    const sync = () => {
      if (!vv) return;
      setKeyboardBox({
        height: Math.min(714, Math.round(vv.height)),
        bottom: Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)),
      });
      // Keep the last answer in view when the keyboard opens or closes.
      const node = bodyRef.current;
      if (node) node.scrollTop = node.scrollHeight;
    };
    sync();
    if (!vv) return;
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [open]);

  // Keep the page behind the panel still while it is open.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const htmlOverflow = html.style.overflow;
    const bodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = htmlOverflow;
      body.style.overflow = bodyOverflow;
    };
  }, [open]);

  useEffect(() => {
    const node = bodyRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages]);

  const answerWith = (entry: AssistantEntry) => {
    push({ role: "bot", text: entry.answer, card: entry.card, chips: entry.chips });
  };

  const pick = (id: string) => {
    const entry = entryById(content, id);
    if (!entry) return;
    push({ role: "user", text: entry.label });
    answerWith(entry);
  };

  const ask = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    push({ role: "user", text: question });
    const result = resolve(content, question);
    if (result.kind === "entry") {
      answerWith(result.entry);
    } else if (result.kind === "refusal") {
      push({
        role: "bot",
        text: content.refusal.answer,
        card: content.refusal.card,
        chips: content.refusal.chips,
      });
    } else {
      push({
        role: "bot",
        text: content.fallback.answer,
        card: content.fallback.card,
        chips: content.fallback.chips,
      });
    }
    setDraft("");
  };

  const switchLang = () => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* private mode */
    }
  };

  const onPanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
  };

  return (
    <div dir={dir} style={lang === "ar" ? { fontFamily: AR_FONT } : undefined}>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={content.ui.openLabel}
          aria-expanded={false}
          className="fixed bottom-4 end-4 z-40 inline-flex items-center gap-3 rounded-full bg-ink p-0 text-paper shadow-[0_18px_40px_-16px_rgba(24,28,25,0.45),0_2px_6px_rgba(24,28,25,0.08)] transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:end-6 sm:h-14 sm:gap-[11px] sm:ps-[9px] sm:pe-[22px] dark:shadow-[0_18px_44px_-14px_rgba(0,0,0,0.75),0_0_0_1px_rgba(236,235,230,0.1)]"
        >
          <span className="relative block h-16 w-16 sm:h-[38px] sm:w-[38px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/amr-portrait.jpg"
              alt=""
              className="h-full w-full rounded-full object-cover sm:shadow-[0_0_0_1.5px_rgba(255,255,255,0.16)]"
            />
            <span className="absolute -bottom-1 -end-1 grid h-[22px] w-[22px] place-items-center rounded-full bg-accent text-white ring-2 ring-ink sm:-bottom-[3px] sm:-end-[3px] sm:h-[18px] sm:w-[18px]">
              <ChatIcon size={11} />
            </span>
          </span>
          <span className="hidden pe-1 text-[15px] font-semibold leading-none sm:inline">{content.ui.launcher}</span>
        </button>
      )}

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          dir={dir}
          aria-modal="true"
          aria-label={content.ui.launcher}
          tabIndex={-1}
          onKeyDown={onPanelKeyDown}
          className="fixed inset-x-0 bottom-0 z-50 flex h-[min(714px,88dvh)] flex-col overflow-hidden rounded-t-[20px] border border-b-0 border-hairline-strong bg-surface text-ink shadow-[0_34px_74px_-22px_rgba(24,28,25,0.34)] outline-none sm:inset-x-auto sm:end-6 sm:bottom-6 sm:h-auto sm:max-h-[min(660px,calc(100dvh-3rem))] sm:w-[400px] sm:rounded-[18px] sm:border-b dark:shadow-[0_34px_74px_-22px_rgba(0,0,0,0.85)]"
          style={
            isMobile && keyboardBox
              ? { height: `${keyboardBox.height}px`, bottom: `${keyboardBox.bottom}px` }
              : undefined
          }
        >
          <div className="mx-auto mt-2 h-1 w-[38px] rounded-full bg-hairline-strong sm:hidden" />

          <div className="flex items-center gap-[10px] border-b border-hairline bg-surface px-[15px] py-[13px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/amr-portrait.jpg" alt="" className="h-9 w-9 flex-none rounded-full border border-hairline object-cover" />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold leading-tight tracking-[-0.005em]">{content.ui.name}</div>
              <div className="mt-[3px] flex items-center gap-[5px] text-[11px] leading-tight text-muted">
                <span className="h-[6px] w-[6px] flex-none rounded-full bg-accent" />
                <span className="truncate">{content.ui.subtitle}</span>
              </div>
            </div>
            <div className="ms-auto flex items-center gap-1">
              <button
                type="button"
                onClick={switchLang}
                aria-label={content.ui.switchLabel}
                className="rounded-[7px] px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-paper hover:text-ink"
              >
                {lang === "ar" ? "EN" : "عربي"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  window.setTimeout(() => launcherRef.current?.focus(), 0);
                }}
                aria-label={content.ui.closeLabel}
                className="grid h-7 w-7 place-items-center rounded-[7px] text-[15px] leading-none text-muted transition-colors hover:bg-paper hover:text-ink"
              >
                &#215;
              </button>
            </div>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-[9px] overflow-y-auto bg-paper px-[13px] py-[14px]">
            <div aria-live="polite" className="space-y-[9px]">
              {messages.map((message) => (
                <div key={message.key}>
                  <div className={message.role === "user" ? "flex justify-end" : "flex"}>
                    <div
                      className={
                        message.role === "user"
                          ? "max-w-[87%] rounded-[14px] rounded-ss-[5px] bg-accent-soft px-3 py-[9px] text-[13.2px] leading-[1.52] text-accent-ink rtl:leading-[1.62]"
                          : "max-w-[87%] rounded-[14px] rounded-se-[5px] border border-hairline bg-surface px-3 py-[9px] text-[13.2px] leading-[1.52] text-ink-soft rtl:leading-[1.62]"
                      }
                    >
                      {message.text}
                      {message.card && (
                        <Link
                          href={resolveHref(content, message.card.href)}
                          className="mt-[9px] block rounded-[10px] border border-hairline bg-paper px-[11px] py-[10px] no-underline"
                        >
                          <div className="mb-[5px] font-mono text-[9px] uppercase tracking-[0.12em] text-accent rtl:font-sans rtl:tracking-normal rtl:text-[10px]">
                            {message.card.eyebrow}
                          </div>
                          <div className="text-[12.8px] font-semibold leading-[1.35] text-ink">{message.card.title}</div>
                          {message.card.meta && (
                            <div className="mt-1 text-[11.5px] leading-[1.5] text-muted rtl:leading-[1.65]">{message.card.meta}</div>
                          )}
                          <div className="mt-2 text-[11.5px] font-medium text-accent-ink">
                            {message.card.action} {dir === "rtl" ? "\u2190" : "\u2192"}
                          </div>
                        </Link>
                      )}
                    </div>
                  </div>
                  {message.chips && message.chips.length > 0 && (
                    <div className="mt-[9px] flex flex-wrap gap-[6px]">
                      {message.chips.map((chipId) => {
                        const entry = entryById(content, chipId);
                        if (!entry) return null;
                        return (
                          <button
                            key={`${message.key}-${chipId}`}
                            type="button"
                            onClick={() => pick(chipId)}
                            className="rounded-full border border-hairline-strong bg-surface px-[11px] py-[6px] text-[12px] leading-tight text-ink-soft transition-colors hover:border-accent hover:text-ink"
                          >
                            {entry.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
            className="border-t border-hairline bg-surface px-3 pb-[max(11px,env(safe-area-inset-bottom))] pt-[10px]"
          >
            <div className="flex min-h-11 items-center gap-2 rounded-full border border-hairline-strong py-[5px] pe-[5px] ps-[14px]">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={content.ui.placeholder}
                aria-label={content.ui.placeholder}
                className="min-w-0 flex-1 bg-transparent py-2 text-[16px] text-ink outline-none placeholder:text-faint sm:py-0 sm:text-[12.5px]"
              />
              <button
                type="submit"
                aria-label={content.ui.sendLabel}
                className="grid h-11 w-11 flex-none place-items-center rounded-full bg-ink text-[13px] text-paper transition-opacity hover:opacity-90"
              >
                {dir === "rtl" ? "\u2190" : "\u2192"}
              </button>
            </div>
            <div className="mt-2 text-center text-[10px] text-faint">{content.ui.privacy}</div>
          </form>
        </div>
      )}
    </div>
  );
}
