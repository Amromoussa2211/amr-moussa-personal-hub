import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Noto_Kufi_Arabic } from "next/font/google";

import { MagicCodeStory } from "@/components/magic-code-story";

const bodyFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-arabic",
  display: "swap",
});

const displayFont = Noto_Kufi_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Magic Code — قصتي",
  description:
    "The whole story in one scrolling page: QA since 2012, automation since 2023, the products, the tools, and the roles Amr Moussa takes on.",
};

export default function MagicCodePage() {
  return (
    <div className={`${bodyFont.variable} ${displayFont.variable}`} dir="rtl" lang="ar">
      <MagicCodeStory />
    </div>
  );
}
