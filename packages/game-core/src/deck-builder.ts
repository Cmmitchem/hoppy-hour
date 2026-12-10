import { CardTemplate, HydratedCard, Player, Round } from "./types";
import { hydrateCard, NameBalancer } from "./card-engine";

/**
 * Builds a deck that interleaves AI-generated cards with hydrated static cards.
 *
 * For each round:
 *   1. Hydrate the static templates for that round.
 *   2. Collect AI cards for that round (already hydrated — player names are
 *      baked in by the API).
 *   3. Shuffle the combined pool and concatenate into the final deck.
 *
 * If `aiCards` is empty, the result is identical to `buildDeck`.
 */
export function buildHybridDeck(
  players: Player[],
  templates: CardTemplate[],
  aiCards: HydratedCard[]
): HydratedCard[] {
  const rounds: Round[] = [Round.HeatingUp, Round.Crazy, Round.WelcomeToHell];
  const balancer = new NameBalancer(players);
  const usable = playableTemplates(templates, players);

  return rounds.flatMap((round) => {
    // Static templates and AI cards for this round, shuffled together
    const roundTemplates = selectSubset(usable.filter((t) => t.round === round));
    const roundAI = aiCards.filter((c) => c.round === round);
    const combined = shuffle<CardTemplate | HydratedCard>([...roundTemplates, ...roundAI]);

    // Hydrate in final deck order so names are spread evenly card by card
    return combined.map((item) =>
      "template" in item ? hydrateCard(item, players, balancer) : item
    );
  });
}

/** Cards dealt per round. 3 rounds × 18 = a 54-card game. */
export const CARDS_PER_ROUND = 18;

/**
 * Picks the cards for one round: a random selection of up to CARDS_PER_ROUND
 * templates, so each game feels different.
 */
function selectSubset(templates: CardTemplate[], count = CARDS_PER_ROUND): CardTemplate[] {
  return shuffle([...templates]).slice(0, count);
}

/**
 * In-place Fisher-Yates shuffle. Returns the same array reference.
 */
export function shuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Builds a fully hydrated, shuffled deck ordered by round (Warmup → Heated → Crazy).
 *
 * Each round's cards are independently shuffled before being concatenated,
 * so the overall round order is preserved while cards within each round
 * are randomised.
 */
export function buildDeck(
  players: Player[],
  templates: CardTemplate[]
): HydratedCard[] {
  const rounds: Round[] = [Round.HeatingUp, Round.Crazy, Round.WelcomeToHell];
  const balancer = new NameBalancer(players);
  const usable = playableTemplates(templates, players);

  return rounds.flatMap((round) => {
    const roundTemplates = selectSubset(usable.filter((t) => t.round === round));
    shuffle(roundTemplates);
    return roundTemplates.map((template) => hydrateCard(template, players, balancer));
  });
}

/**
 * Re-hydrates every card after `currentIndex` with the current player list,
 * so a player added mid-game appears in the cards that are still to come.
 * Cards with no matching template (for example, AI cards) stay as they are.
 */
export function rehydrateUpcoming(
  deck: HydratedCard[],
  currentIndex: number,
  players: Player[],
  templates: CardTemplate[]
): HydratedCard[] {
  const byId = new Map(templates.map((t) => [t.id, t]));

  // Count names on cards already shown
  const shownCounts = new Map<string, number>();
  for (const card of deck.slice(0, currentIndex + 1)) {
    for (const id of card.playerIds ?? []) shownCounts.set(id, (shownCounts.get(id) ?? 0) + 1);
  }

  // A player added mid-game starts level with the least-named player, so they
  // get a fair share from now on instead of every card at once.
  const known = players.filter((p) => shownCounts.has(p.id));
  const floor = known.length ? Math.min(...known.map((p) => shownCounts.get(p.id)!)) : 0;
  const initial = new Map(players.map((p) => [p.id, shownCounts.get(p.id) ?? floor]));

  const balancer = new NameBalancer(players, initial);
  const current = deck[currentIndex];
  balancer.setLastPicked(current?.playerIds ?? []);

  return deck.map((card, index) => {
    if (index <= currentIndex) return card;
    const template = byId.get(card.id);
    if (!template || template.playerCount > players.length) return card;
    return hydrateCard(template, players, balancer);
  });
}

/** Templates that need more named players than the game has are left out. */
function playableTemplates(templates: CardTemplate[], players: Player[]): CardTemplate[] {
  return templates.filter((t) => t.playerCount <= players.length);
}
