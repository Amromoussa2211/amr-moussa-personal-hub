import Image from "next/image";

import type { ProjectScreen } from "@/lib/project-extras";

/** Phone-shaped screens captured from the running product. */
export function ProjectScreens({
  screens,
  note,
}: {
  screens: ProjectScreen[];
  note?: string;
}) {
  return (
    <figure>
      <div className="grid gap-4 sm:grid-cols-2">
        {screens.map((s) => (
          <div key={s.src} className="rounded-2xl border border-hairline bg-surface p-2.5">
            <div className="overflow-hidden rounded-xl border border-hairline-strong bg-paper">
              <Image
                src={s.src}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(min-width: 640px) 320px, 90vw"
                className={`${s.darkSrc ? "screen-light " : ""}h-auto w-full`}
              />
              {s.darkSrc && (
                <Image
                  src={s.darkSrc}
                  alt={s.darkAlt ?? s.alt}
                  width={s.width}
                  height={s.height}
                  sizes="(min-width: 640px) 320px, 90vw"
                  className="screen-dark h-auto w-full"
                />
              )}
            </div>
            <p className="px-1 pb-1 pt-3 text-[12px] leading-relaxed text-muted">{s.caption}</p>
          </div>
        ))}
      </div>
      {note && <figcaption className="mt-4 text-center text-[12px] text-faint">{note}</figcaption>}
    </figure>
  );
}
