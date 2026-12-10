import { CardTemplate, HydratedCard, Player } from "./types";

/**
 * Picks players for cards so that every player is named about the same
 * number of times across the game.
 *
 * Rules, in order:
 *   1. Pick the players who have been named the fewest times so far.
 *   2. Among equals, avoid the players named on the previous card.
 *   3. Break any remaining tie at random.
 *
 * {player1}, {player2}, {player3} are slots, not seat numbers: any player can
 * fill any slot.
 */
export class NameBalancer {
  private counts = new Map<string, number>();
  private lastPicked = new Set<string>();

  constructor(private players: Player[], initialCounts?: Map<string, number>) {
    for (const p of players) this.counts.set(p.id, initialCounts?.get(p.id) ?? 0);
  }

  /** Records names already used (for example, on cards already shown). */
  record(playerIds: string[]): void {
    for (const id of playerIds) this.counts.set(id, (this.counts.get(id) ?? 0) + 1);
    this.lastPicked = new Set(playerIds);
  }

  /** Marks who was named on the card just before, without counting them again. */
  setLastPicked(playerIds: string[]): void {
    this.lastPicked = new Set(playerIds);
  }

  pick(count: number): Player[] {
    if (count <= 0) return [];
    const ranked = this.players
      .map((p) => ({
        p,
        key:
          (this.counts.get(p.id) ?? 0) +
          (this.lastPicked.has(p.id) ? 0.5 : 0) +
          Math.random() * 0.1,
      }))
      .sort((a, b) => a.key - b.key)
      .slice(0, Math.min(count, this.players.length))
      .map((x) => x.p);

    // Shuffle the chosen players so the least-named player is not always {player1}
    for (let i = ranked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ranked[i], ranked[j]] = [ranked[j], ranked[i]];
    }

    this.record(ranked.map((p) => p.id));
    return ranked;
  }

  countFor(playerId: string): number {
    return this.counts.get(playerId) ?? 0;
  }
}

/**
 * Hydrates a card template by substituting {player1}, {player2}, etc.
 * with player names. Pass a NameBalancer to spread names evenly across a
 * deck; without one, a fresh balancer is used (names picked at random).
 *
 * If playerCount is 0 (group card), the template text is returned as-is.
 */
export function hydrateCard(
  template: CardTemplate,
  players: Player[],
  balancer: NameBalancer = new NameBalancer(players)
): HydratedCard {
  let text = template.template;
  let playerIds: string[] = [];

  if (template.playerCount > 0 && players.length > 0) {
    const selected = balancer.pick(template.playerCount);
    playerIds = selected.map((p) => p.id);

    selected.forEach((player, index) => {
      const placeholder = new RegExp(`\\{player${index + 1}\\}`, "g");
      text = text.replace(placeholder, player.name);
    });
  }

  return {
    id: template.id,
    text,
    category: template.category,
    round: template.round,
    ...(playerIds.length ? { playerIds } : {}),
    ...(template.duration ? { duration: template.duration } : {}),
    ...(template.format ? { format: template.format } : {}),
  };
}
