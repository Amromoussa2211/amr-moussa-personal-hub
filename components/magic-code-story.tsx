"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Magic Code — one long scroll-driven story page in Arabic (RTL).
 *
 * Motion is deliberately plain: no canvas, no animation library. Sections
 * reveal through an IntersectionObserver, and a light rAF parallax shifts
 * each block a few pixels. Everything is readable with JS off or reduced
 * motion on: sections are visible unless the observer has told us otherwise.
 */

type ChipGroup = { group: string; items: string[] };

type Section = {
  id: string;
  kicker: string;
  title: string;
  body?: string;
  chips?: ChipGroup[];
  roles?: string[];
  contact?: boolean;
};

const SECTIONS: Section[] = [
  {
    id: "start",
    kicker: "البداية",
    title: "بختبر البرمجيات من ٢٠١٢.",
    body: "أربعتاشر سنة في ضمان الجودة: حداشر سنة اختبار يدوي، ومن ٢٠٢٣ أتمتة. من أول سكريبت لحد فريمورك كامل بيشتغل في الـCI، ومن تليفون على جهاز حقيقي لحد API بيغذي منصة كاملة.",
  },
  {
    id: "y2012",
    kicker: "٢٠١٢",
    title: "بدأت في Back&Front.",
    body: "أنظمة ERP وتجارة تجزئة، حداشر سنة في نفس النوع من الأنظمة — اللي بتعلّمك إن رقم غلط بيسرب من غير ما حد ياخد باله بيكلف أكتر بكتير من رليز متأخر.",
  },
  {
    id: "y2023",
    kicker: "٢٠٢٣",
    title: "وفي ٢٠٢٣ دخلت الأتمتة.",
    body: "WebdriverIO و Appium على الويب والموبايل: في Nadsoft (ترفيه، عن بُعد من الأردن)، وبعدها Wilma (صحة ولياقة)، وبعدها Vast (فينتك في السعودية). من ساعتها الشغل بقى فريموركات: Page Object Model، انتظارات مستقرة، وتشغيل في الـCI بدل ما حد يفضل يضغط بنفسه.",
  },
  {
    id: "now",
    kicker: "دلوقتي",
    title: "QA وأتمتة في Park Technology.",
    body: "شركة في لندن، وأنا عن بُعد. مسؤول عن الجودة في منتجين: Magic Stamp، برنامج ولاء ومكافآت، و Mawared، منصة توظيف عمالة منزلية في السعودية.",
  },
  {
    id: "touch",
    kicker: "لمسة",
    title: "وشريك مؤسس في Touch.",
    body: "ماركت بليس للصالونات والسبا ومصففي الشعر في البيت، مبنية ويب PWA — من تجربة الحجز لحد الاختبار قبل أي رليز.",
  },
  {
    id: "tools",
    kicker: "التقنيات",
    title: "الأدوات اللي بشتغل بيها فعلًا.",
    chips: [
      { group: "أتمتة الويب", items: ["Playwright", "Selenium", "Cypress", "WebdriverIO"] },
      { group: "أتمتة الموبايل", items: ["Appium", "WebdriverIO", "Robot Framework", "أجهزة حقيقية"] },
      { group: "API والباك إند", items: ["REST", "GraphQL", "Kafka", "microservices", "SQL", "التحقق من الداتا"] },
      { group: "الأداء", items: ["JMeter", "اختبار حمل وضغط", "تحليل اختناقات الأداء"] },
      { group: "المنصة والـCI", items: ["GitHub", "GitLab", "Docker", "CI/CD", "بوابات الجودة"] },
      { group: "AI في الـQA", items: ["agentic QA", "self-healing locators", "توليد تيستات بالذكاء الاصطناعي"] },
    ],
  },
  {
    id: "roles",
    kicker: "الأدوار",
    title: "الأدوار اللي بقبلها.",
    body: "الريموت أولوية، والكونتراكتور ماشي.",
    roles: ["Senior QA Engineer", "QA Automation Engineer", "SDET", "QC Lead / Test Manager"],
  },
  {
    id: "contact",
    kicker: "كلمني",
    title: "لو عندك شغل، أو منتج محتاج حد يراجع جودته.",
    contact: true,
  },
];

const CONTACTS = [
  { label: "الإيميل", value: "amro_kaza@hotmail.com", href: "mailto:amro_kaza@hotmail.com" },
  { label: "GitHub", value: "Amromoussa2211", href: "https://github.com/Amromoussa2211" },
  { label: "LinkedIn", value: "amr-moussa-88a9676b", href: "https://linkedin.com/in/amr-moussa-88a9676b/" },
  { label: "X", value: "@amro_kaza", href: "https://x.com/amro_kaza" },
  { label: "YouTube", value: "@Amro_kaza", href: "https://www.youtube.com/@Amro_kaza" },
];

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toArabicNumber = (n: number) =>
  String(n)
    .split("")
    .map((d) => AR_DIGITS[Number(d)] ?? d)
    .join("");

const DISPLAY_FONT = "var(--font-arabic-display), var(--font-arabic), system-ui, sans-serif";
const BODY_FONT = "var(--font-arabic), system-ui, sans-serif";

export function MagicCodeStory() {
  const [intro, setIntro] = useState<"shown" | "leaving" | "gone">("shown");
  const [hydrated, setHydrated] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const barRef = useRef<HTMLDivElement>(null);
  const entered = intro !== "shown";

  // Content is server-rendered visible; the reveal only starts once we can
  // actually observe it, so the page still reads with JS off.
  useEffect(() => setHydrated(true), []);

  const dismiss = useCallback(() => {
    setIntro((s) => (s === "shown" ? "leaving" : s));
  }, []);

  // Hold the page still behind the intro, then let it go.
  useEffect(() => {
    if (intro !== "shown") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [intro]);

  useEffect(() => {
    if (intro !== "leaving") return;
    const t = window.setTimeout(() => setIntro("gone"), 520);
    return () => window.clearTimeout(t);
  }, [intro]);

  // Any key, wheel or touch also counts as "tap anywhere".
  useEffect(() => {
    if (intro !== "shown") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " " || e.key === "Spacebar") dismiss();
    };
    const onWheel = () => dismiss();
    const onTouch = () => dismiss();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [intro, dismiss]);

  // Reveal sections as they come into view.
  useEffect(() => {
    if (!entered) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-mc-section]"));
    const observer = new IntersectionObserver(
      (entries) => {
        setRevealed((current) => {
          const next = { ...current };
          let changed = false;
          for (const entry of entries) {
            const id = entry.target.id;
            if (entry.isIntersecting && !next[id]) {
              next[id] = true;
              changed = true;
            }
          }
          return changed ? next : current;
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -12% 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [entered]);

  // Reading progress line + a gentle parallax on each block.
  useEffect(() => {
    if (!entered) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-mc-parallax]"));
    let frame = 0;

    const draw = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;

      if (reduce) return;
      const middle = window.innerHeight / 2;
      for (const block of blocks) {
        const rect = block.getBoundingClientRect();
        const distance = (rect.top + rect.height / 2 - middle) / window.innerHeight;
        const shift = Math.max(-1, Math.min(1, distance)) * -16;
        block.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [entered]);

  return (
    <div style={{ fontFamily: BODY_FONT }} className="relative overflow-x-hidden">
      <div
        ref={barRef}
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-accent"
        style={{ transformOrigin: "right", transform: "scaleX(0)" }}
      />

      {intro !== "gone" && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center px-6 transition-opacity duration-500"
          style={{
            opacity: intro === "leaving" ? 0 : 1,
            background:
              "radial-gradient(120% 90% at 70% 10%, var(--accent-soft) 0%, transparent 55%), var(--paper)",
          }}
        >
          <button
            type="button"
            onClick={dismiss}
            autoFocus
            aria-label="ابدأ القصة"
            className="absolute inset-0 h-full w-full cursor-pointer"
          />
          <div className="pointer-events-none relative text-center">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent-ink"
              style={{ fontFamily: BODY_FONT }}
            >
              Magic Code
            </p>
            <h1
              className="mt-6 text-[clamp(2.75rem,12vw,6rem)] font-extrabold leading-[1.05] text-ink"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              عمرو موسى
            </h1>
            <p className="mt-5 text-base text-muted sm:text-lg">مهندس ضمان جودة وأتمتة اختبارات</p>
            <p className="mt-14 animate-pulse text-sm font-medium tracking-[0.2em] text-accent">
              اضغط في أي مكان
            </p>
          </div>
        </div>
      )}

      <div className="relative">
        {SECTIONS.map((section, index) => {
          const shown = !hydrated || revealed[section.id] || index === 0;
          return (
            <section
              key={section.id}
              id={section.id}
              data-mc-section
              className="relative flex min-h-[78vh] flex-col justify-center px-5 py-20 sm:px-8 sm:py-24"
              style={{
                opacity: shown ? 1 : 0,
                transform: shown ? "none" : "translateY(26px)",
                transition: "opacity 700ms ease, transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1)",
              }}
            >
              <div data-mc-parallax className="mx-auto w-full max-w-4xl will-change-transform">
                <div className="flex items-center gap-3">
                  <span
                    className="text-[11px] font-semibold tabular-nums text-accent"
                    style={{ fontFamily: BODY_FONT }}
                  >
                    {toArabicNumber(index + 1)}
                  </span>
                  <span className="h-px w-10 bg-hairline-strong" aria-hidden />
                  <span
                    className="text-[11px] font-semibold uppercase tracking-[0.22em] text-faint"
                    style={{ fontFamily: BODY_FONT }}
                  >
                    {section.kicker}
                  </span>
                </div>

                <h2
                  className="mt-6 text-[clamp(1.9rem,6.2vw,3.9rem)] font-bold leading-[1.2] text-ink"
                  style={{ fontFamily: DISPLAY_FONT }}
                >
                  {section.title}
                </h2>

                {section.body && (
                  <p className="mt-7 max-w-2xl text-[15px] leading-[1.95] text-ink-soft sm:text-lg">
                    {section.body}
                  </p>
                )}

                {section.chips && (
                  <div className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                    {section.chips.map((group) => (
                      <div key={group.group}>
                        <p className="text-[13px] font-semibold text-ink">{group.group}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.items.map((item) => (
                            <span
                              key={item}
                              dir="auto"
                              className="rounded-full border border-hairline bg-surface px-3 py-1 text-[12.5px] text-muted"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {section.roles && (
                  <ul className="mt-9 divide-y divide-hairline border-y border-hairline">
                    {section.roles.map((role) => (
                      <li key={role} className="flex items-center gap-3 py-4">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                        <span dir="auto" className="text-[15px] font-medium text-ink">
                          {role}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.contact && (
                  <div className="mt-10 grid gap-3 sm:grid-cols-2">
                    {CONTACTS.map((c) => (
                      <a
                        key={c.label}
                        href={c.href}
                        target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-hairline bg-surface px-5 py-4 transition-colors hover:border-accent"
                      >
                        <span className="text-[13px] font-semibold text-ink">{c.label}</span>
                        <span dir="auto" className="truncate text-[12.5px] text-muted transition-colors group-hover:text-accent-ink">
                          {c.value}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mx-auto max-w-4xl px-5 pb-24 sm:px-8">
        <p className="border-t border-hairline pt-6 text-[12.5px] text-faint">
          ماجيك كود — صفحة واحدة من قصة عمرو موسى. باقي الموقع فيه مقالات وTIL ومشاريع.
        </p>
      </div>
    </div>
  );
}
