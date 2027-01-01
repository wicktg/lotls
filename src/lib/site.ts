export const SITE = {
  name: "Lotls",
  tagline: "1,234 doodle axolotls on Ink Chain.",
  chain: "Ink Chain",
  supply: "1,234",
  traits: "136",
  heroSets: "9",
  // Official X account (ONLY social link allowed)
  xUrl: "https://x.com/lotlsonink",
  xHandle: "@lotlsonink",
  // Replace with your exact pinned tweet URL when live
  pinnedTweetUrl: "https://x.com/lotlsonink/status/2138935136620274166?s=20",
} as const;

export const ROADMAP_STEPS = [
  {
    pct: "Phase 1",
    title: "Whitelist & FCFS",
    desc: "WL and FCFS spots roll out through community giveaways, partner collabs, and applications via @lotlsonink.",
    image: "/assets/lotls/152.svg",
    alt: "Lotls #152 Royal Velvet",
    showXLink: true,
  },
  {
    pct: "Phase 2",
    title: "The Lotls mint",
    desc: "1,234 Obsidian Black axolotls launch on Ink Chain.",
    image: "/assets/lotls/380.svg",
    alt: "Lotls #380 Cyberpunk",
    showXLink: false,
  },
  {
    pct: "Phase 3",
    title: "Holder rewards & prep",
    desc: "Holder snapshot and prep ahead of $LOTLS. Holders receive a share of $LOTLS trading fees, with more surprises to come.",
    image: "/assets/lotls/211.svg",
    alt: "Lotls #211 Mecha",
    showXLink: false,
  },
  {
    pct: "Phase 4",
    title: "$LOTLS token launch",
    desc: "Official launch of $LOTLS on Ink Chain. Launch date and token details will be announced on X (TBA).",
    image: "/assets/lotls/374.svg",
    alt: "Lotls #374 Imperial Koi",
    showXLink: false,
  },
  {
    pct: "Phase 5",
    title: "Ecosystem expansion",
    desc: "Lotls expands beyond the NFTs with games, new Ink Chain partnerships, and ongoing community experiences.",
    image: "/assets/lotls/502.svg",
    alt: "Lotls #502 Knight",
    showXLink: false,
  },
] as const;

export const FAQS = [
  {
    q: "What makes Lotls unique?",
    a: "Every Lotl is crafted as a clean, flat pure-vector doodle with no AI noise, no gradients, and zero duplicate combinations. Each piece pairs our signature Obsidian Black axolotl body with six separated feathery gills across 136 curated traits, including 9 one-of-one Epic and Legendary full sets.",
  },
  {
    q: "How many Lotls are available?",
    a: "The total supply is strictly capped at 1,234 unique Lotls: 610 Common, 445 Uncommon, 170 Rare, 5 one-of-one Epic full sets, and 4 one-of-one Legendary full sets.",
  },
  {
    q: "Which blockchain are Lotls on?",
    a: "Lotls are built natively for Ink Chain. Fast, low-cost, and designed for creators and onchain collectors.",
  },
  {
    q: "How much will it cost to mint?",
    a: "WL (5%) and FCFS (35%) are free mints. Public mint (55%) costs 0.0001 ETH. The remaining 5% is reserved for the team.",
  },
  {
    q: "When is the launch?",
    a: "Very soon. Follow our official X account for the exact mint date, sneak peeks, and verified launch link.",
  },
] as const;
