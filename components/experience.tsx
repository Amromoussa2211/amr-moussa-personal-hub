export type Role = {
  role: string;
  company: string;
  detail: string;
  dates: string;
  current?: boolean;
};

export const EXPERIENCE: Role[] = [
  {
    role: "QA & Automation Engineer",
    company: "Park Technology",
    detail: "London, UK — remote · Magic Stamp and Mawared",
    dates: "Nov 2026 – Present",
    current: true,
  },
  {
    role: "Co-Founder",
    company: "Touch (لمسة)",
    detail: "Egypt — remote · salon and home-visit styling marketplace",
    dates: "Dec 2026 – Present",
    current: true,
  },
  {
    role: "Senior QA Engineer",
    company: "Vast Group",
    detail: "FinTech · remote, Saudi Arabia",
    dates: "Jan 2026 – Nov 2026",
  },
  {
    role: "Senior QC Tester",
    company: "Willma.life",
    detail: "Health & fitness · hybrid",
    dates: "Dec 2024 – Dec 2025",
  },
  {
    role: "Senior QA Automation Engineer",
    company: "Nadsoft",
    detail: "Entertainment · Jordan, remote",
    dates: "Jan 2023 – Aug 2024",
  },
  {
    role: "Quality Control Engineer",
    company: "Back&Front",
    detail: "ERP / retail · Egypt",
    dates: "2012 – 2023",
  },
];

export function Experience() {
  return (
    <ol className="divide-y divide-hairline border-t border-hairline">
      {EXPERIENCE.map((r) => (
        <li key={`${r.company}-${r.role}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
          <span
            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${r.current ? "bg-accent" : "bg-hairline-strong"}`}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">
              {r.role} · {r.company}
            </p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{r.detail}</p>
          </div>
          <p className="whitespace-nowrap text-[12px] font-semibold text-accent-ink">{r.dates}</p>
        </li>
      ))}
    </ol>
  );
}
