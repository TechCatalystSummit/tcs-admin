/** Member tiers from the 2027 Offerings Playbook. Fallback only — live values come from GET /api/membership/tiers. */
export const TIERS = [
  {
    id: "community",
    label: "Community",
    annualPrice: 0,
    available: true,
    features: ["Buy tickets to any event ($100 each)", "Event calendar and recaps", "Your TCS profile"],
  },
  {
    id: "member",
    label: "TCS Member",
    annualPrice: 1200,
    available: true,
    features: [
      "Entry to 18 events per year",
      "Member-only gated areas",
      "The Rolodex: connect, then chat",
      "Points and perks",
      "Referral earnings",
    ],
  },
  {
    id: "inner_circle",
    label: "Inner Circle",
    annualPrice: 3000,
    available: false,
    features: ["Everything in TCS Member", "Private quarterly dinners", "Travel-city events", "Double points"],
  },
  {
    id: "founders_table",
    label: "Founders Table",
    annualPrice: 6000,
    available: false,
    features: ["Everything in Inner Circle", "By application", "Gala, retreats, advisory input", "Concierge"],
  },
] as const;

export type TierId = (typeof TIERS)[number]["id"];
