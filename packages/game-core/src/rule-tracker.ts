import { ActiveRule, CardCategory, HydratedCard, Round, RuleDuration } from "./types";

// Phrases that card writers use to say how long a rule lasts.
const GAME_PATTERN =
  /\b(until the end|until the game ends|rest of the game|for the whole game)\b/i;
const ROUND_PATTERN =
  /\b(until the next round|rest of (this|the) round|until the round ends|until the next rule card)\b/i;
// "for 10 cards", "Lasts 10 cards", "lasts for 10 cards"
const CARDS_PATTERN = /\b(?:for|lasts?(?:\s+for)?)\s+(\d+)\s+cards?\b/i;
// "... hand it over. 10 cards." — a bare count at the very end of the card
const TRAILING_CARDS_PATTERN = /\b(\d+)\s+cards?\.?\s*$/i;

/**
 * Returns how long a card's rule or curse lasts, or null if the card does not
 * create a lasting rule. An explicit `duration` on the card wins over the text.
 * Rule-category cards with no duration in the text last until the round ends.
 */
export function getRuleDuration(card: HydratedCard): RuleDuration | null {
  if (card.duration) return card.duration;

  const text = card.text;
  if (GAME_PATTERN.test(text)) return { kind: "game" };
  if (ROUND_PATTERN.test(text)) return { kind: "round" };

  const cardsMatch = text.match(CARDS_PATTERN) ?? text.match(TRAILING_CARDS_PATTERN);
  if (cardsMatch) {
    const count = parseInt(cardsMatch[1], 10);
    if (count > 0) return { kind: "cards", count };
  }

  if (card.category === CardCategory.Rule) return { kind: "round" };
  return null;
}

/** Cards left after the current one before the rule expires (cards-kind only). */
export function cardsRemaining(rule: ActiveRule, currentIndex: number): number | null {
  if (rule.duration.kind !== "cards") return null;
  return Math.max(0, rule.startedAtIndex + rule.duration.count - currentIndex);
}

/** Starts tracking the card at `index` if it creates a lasting rule. */
function withRuleFromCard(
  rules: ActiveRule[],
  deck: HydratedCard[],
  index: number
): ActiveRule[] {
  const card = deck[index];
  if (!card) return rules;

  const duration = getRuleDuration(card);
  if (!duration) return rules;

  const id = `${card.id}@${index}`;
  if (rules.some((r) => r.id === id)) return rules;

  return [
    ...rules,
    { id, text: card.text, round: card.round, startedAtIndex: index, duration },
  ];
}

/** Active rules at the start of a game: only the first card can have created one. */
export function initialActiveRules(deck: HydratedCard[]): ActiveRule[] {
  return withRuleFromCard([], deck, 0);
}

/**
 * Moves the rule list forward to `newIndex`: drops rules that expired, then
 * adds the new card's rule if it has one.
 */
export function advanceActiveRules(
  rules: ActiveRule[],
  deck: HydratedCard[],
  newIndex: number,
  previousRound: Round,
  newRound: Round
): ActiveRule[] {
  const roundChanged = newRound !== previousRound;

  const stillActive = rules.filter((rule) => {
    switch (rule.duration.kind) {
      case "game":
        return true;
      case "round":
        return !roundChanged;
      case "cards":
        return newIndex <= rule.startedAtIndex + rule.duration.count;
    }
  });

  return withRuleFromCard(stillActive, deck, newIndex);
}
