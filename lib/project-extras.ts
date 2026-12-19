export type ProjectScreen = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** The same screen captured in the product's dark theme; the light one is shown otherwise. */
  darkSrc?: string;
  darkAlt?: string;
};

/** Screens captured from the running product — real UI, not mockups. */
export const PROJECT_SCREENS: Record<
  string,
  { note: string; screens: ProjectScreen[] }
> = {
  touch: {
    note: "Captured from the live app at a phone viewport, running on its seeded demo data — each screen in the theme the site is using.",
    screens: [
      {
        src: "/images/touch/home.png",
        alt: "Touch customer home screen",
        darkSrc: "/images/touch/home-dark.png",
        darkAlt: "Touch customer home screen in dark mode",
        caption:
          "The customer home: search, the nearest free slot in a nearby salon, the product shop, and a spin-the-wheel way in when she can't decide.",
        width: 780,
        height: 1688,
      },
      {
        src: "/images/touch/provider-card.png",
        alt: "Touch provider card for a salon",
        darkSrc: "/images/touch/provider-card-dark.png",
        darkAlt: "Touch provider card for a salon in dark mode",
        caption:
          "The provider card: live rating, services with prices and durations, the flip side for contact and offers, and the salon on the map.",
        width: 780,
        height: 1688,
      },
      {
        src: "/images/touch/booking.png",
        alt: "Touch booking screen with service, stylist and day",
        darkSrc: "/images/touch/booking-dark.png",
        darkAlt: "Touch booking screen with service, stylist and day, in dark mode",
        caption:
          "Booking: pick a service, a stylist and a day. The confirmation goes out as one WhatsApp message the salon can answer.",
        width: 780,
        height: 1688,
      },
      {
        // the console is its own fixed dark chrome in the product, so one capture serves both themes
        src: "/images/touch/platform-console.png",
        alt: "Touch platform console for the super admin",
        caption:
          "The platform console: provider subscriptions, the 1% commission on card payments only, and the revenue ledger across every provider.",
        width: 780,
        height: 1688,
      },
    ],
  },
};

/** Projects with a live product behind them, not only a repository. */
export const PROJECT_LIVE: Record<string, { label: string; href: string }> = {
  touch: { label: "Open the live app", href: "https://touch-eight-orpin.vercel.app" },
};

/** A caption for the structure diagram when the default testing note does not fit. */
export const PROJECT_STRUCTURE_NOTE: Record<string, string> = {
  touch:
    "Taken from the repository's own architecture notes: one deployable, three sides, server actions instead of an API layer.",
};
