import { describe, expect, it } from "vitest";
import { buildDeck, rehydrateUpcoming } from "./deck-builder";
import { createInitialState, gameReducer } from "./game-reducer";
import { advanceActiveRules, cardsRemaining, getRuleDuration } from "./rule-tracker";
import { cardBadge } from "./formats";
import { CardCategory, CardTemplate, GamePhase, GameState, HydratedCard, Player, Round } from "./types";

const card = (text: string, category = CardCategory.Group, round = Round.HeatingUp): HydratedCard => ({
  id: `t-${Math.random()}`,
  text,
  category,
  round,
});

const players = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));

/** 60 templates per round: a mix of 0-, 1-, 2- and 3-player cards. */
const templates: CardTemplate[] = [Round.HeatingUp, Round.Crazy, Round.WelcomeToHell].flatMap((round) =>
  Array.from({ length: 60 }, (_, i) => {
    const playerCount = i % 4;
    const tokens = ["{player1}", "{player2}", "{player3}"].slice(0, playerCount).join(" and ");
    return {
      id: `r${round}-${i}`,
      template: `${tokens || "Everyone"} drinks 1.`,
      category: CardCategory.Group,
      round,
      playerCount,
    };
  })
);

function withPlayers(names: string[]): GameState {
  return names.reduce(
    (s, name) => gameReducer(s, { type: "ADD_PLAYER", payload: { name } }),
    createInitialState()
  );
}

describe("rule duration from card text", () => {
  it.each([
    ["Frog curse: A says ribbit for 10 cards. Each miss = drink 1.", { kind: "cards", count: 10 }],
    ["Pick a drinking buddy. Lasts 10 cards.", { kind: "cards", count: 10 }],
    ["Hold the diamond, then hand it over. 10 cards.", { kind: "cards", count: 10 }],
    ["New rule until the end of the game: A and B drink together.", { kind: "game" }],
    ["Toad curse: A speaks only in questions until the next round.", { kind: "round" }],
  ])("%s", (text, expected) => {
    expect(getRuleDuration(card(text))).toEqual(expected);
  });

  it("treats a rule card with no length as lasting the round", () => {
    expect(getRuleDuration(card("New rule: A is the Vibe Checker.", CardCategory.Rule))).toEqual({ kind: "round" });
  });

  it("ignores ordinary cards", () => {
    expect(getRuleDuration(card("Who texts like a 60-year-old? Vote on 3.", CardCategory.Vote))).toBeNull();
  });
});

describe("active rules", () => {
  it("expires a 2-card rule after 2 more cards", () => {
    const deck = [card("Curse for 2 cards."), card("a"), card("b"), card("c")];
    let rules = advanceActiveRules([], deck, 0, 1, 1);
    expect(cardsRemaining(rules[0], 0)).toBe(2);
    rules = advanceActiveRules(rules, deck, 2, 1, 1);
    expect(rules).toHaveLength(1);
    rules = advanceActiveRules(rules, deck, 3, 1, 1);
    expect(rules).toHaveLength(0);
  });

  it("drops round rules when the round changes", () => {
    const deck = [card("x until the next round"), card("a"), card("b")];
    let rules = advanceActiveRules([], deck, 0, 1, 1);
    rules = advanceActiveRules(rules, deck, 1, 1, 1);
    expect(rules).toHaveLength(1);
    rules = advanceActiveRules(rules, deck, 2, 1, 2);
    expect(rules).toHaveLength(0);
  });

  it("removes a rule on REMOVE_RULE", () => {
    const s: GameState = {
      ...createInitialState(),
      activeRules: [{ id: "r1", text: "t", round: 1, startedAtIndex: 0, duration: { kind: "game" } }],
    };
    expect(gameReducer(s, { type: "REMOVE_RULE", payload: { id: "r1" } }).activeRules).toHaveLength(0);
  });
});

describe("players", () => {
  it("rejects duplicate names, any case", () => {
    expect(withPlayers(["Ana", "Ben", "ana"]).players).toHaveLength(2);
  });

  it("stops at 10 players", () => {
    expect(withPlayers(Array.from({ length: 12 }, (_, i) => `N${i}`)).players).toHaveLength(10);
  });
});

describe("fair names", () => {
  it.each([2, 3, 4, 6, 8, 10])("names %i players within 1 of each other", (n) => {
    const p = players(n);
    for (let game = 0; game < 50; game++) {
      const counts = new Map(p.map((x) => [x.id, 0]));
      for (const c of buildDeck(p, templates)) for (const id of c.playerIds ?? []) counts.set(id, counts.get(id)! + 1);
      const values = [...counts.values()];
      expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1);
    }
  });

  it("leaves no unfilled tokens, even with 2 players and 3-player cards", () => {
    for (const c of buildDeck(players(2), templates)) expect(c.text).not.toMatch(/\{player\d\}/);
  });

  it("gives a mid-game player a fair share without changing shown cards", () => {
    const p4 = players(4);
    const deck = buildDeck(p4, templates);
    const shown = 30;
    const p5 = [...p4, { id: "new", name: "Zed" }];
    const next = rehydrateUpcoming(deck, shown, p5, templates);
    expect(next.slice(0, shown + 1)).toEqual(deck.slice(0, shown + 1));
    const counts = new Map(p5.map((x) => [x.id, 0]));
    for (const c of next.slice(shown + 1)) for (const id of c.playerIds ?? []) counts.set(id, counts.get(id)! + 1);
    const values = [...counts.values()];
    expect(Math.min(...values)).toBeGreaterThan(0);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(2);
  });
});

describe("full game", () => {
  it("plays from start to game over and keeps rule list consistent", () => {
    let s = gameReducer(withPlayers(["Ana", "Ben", "Cam"]), { type: "START_GAME" });
    expect(s.phase).toBe(GamePhase.Playing);
    let guard = 0;
    while (s.phase === GamePhase.Playing && guard++ < 1000) {
      for (const r of s.activeRules) {
        const left = cardsRemaining(r, s.currentCardIndex);
        if (left !== null) expect(left).toBeGreaterThanOrEqual(0);
      }
      s = gameReducer(s, { type: "NEXT_CARD" });
    }
    expect(s.phase).toBe(GamePhase.GameOver);
  });
});

describe("badges", () => {
  it("uses the format family when a card has a format", () => {
    expect(cardBadge({ format: "Curse", category: CardCategory.Group })).toEqual({ label: "Curse", family: "inPlay" });
  });
  it("falls back to the category for older cards", () => {
    expect(cardBadge({ category: CardCategory.Vote })).toEqual({ label: "Vote", family: "pointVote" });
  });
});
