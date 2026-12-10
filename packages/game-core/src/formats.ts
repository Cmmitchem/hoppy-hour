import { CardCategory, CardFormat, FormatFamily, HydratedCard } from "./types";

/** Which badge color family each format uses (design system: "Card format families"). */
export const FORMAT_FAMILY: Record<CardFormat, FormatFamily> = {
  Rule: "inPlay",
  Curse: "inPlay",
  Pair: "inPlay",
  "Most likely to": "pointVote",
  Vote: "pointVote",
  "Would you rather": "pointVote",
  Ranking: "pointVote",
  Confession: "spotlight",
  "Hot seat": "spotlight",
  "Double or nothing": "spotlight",
  "Host intro": "spotlight",
  Categories: "groupPlay",
  Group: "groupPlay",
  "Give out": "giveOut",
  "Never have I ever": "groupPlay",
  Duel: "pointVote",
  Read: "spotlight",
  Impression: "spotlight",
  Confessional: "spotlight",
  Reunion: "spotlight",
  Tagline: "groupPlay",
  Alliance: "giveOut",
  Receipts: "spotlight",
  Rename: "inPlay",
  Apology: "spotlight",
  Finale: "spotlight",
  "Plot twist": "inPlay",
  "Hot take": "spotlight",
};

/** Badge label and family for older cards that have a category but no format. */
const CATEGORY_FALLBACK: Record<CardCategory, { label: string; family: FormatFamily }> = {
  [CardCategory.Truth]: { label: "Truth", family: "spotlight" },
  [CardCategory.Confess]: { label: "Confession", family: "spotlight" },
  [CardCategory.Challenge]: { label: "Challenge", family: "groupPlay" },
  [CardCategory.Group]: { label: "Group", family: "groupPlay" },
  [CardCategory.Vote]: { label: "Vote", family: "pointVote" },
  [CardCategory.Rule]: { label: "Rule", family: "inPlay" },
};

/** The badge to show on a card: its label (upper-case it in the UI) and color family. */
export function cardBadge(card: Pick<HydratedCard, "format" | "category">): {
  label: string;
  family: FormatFamily;
} {
  if (card.format) return { label: card.format, family: FORMAT_FAMILY[card.format] };
  return CATEGORY_FALLBACK[card.category];
}
