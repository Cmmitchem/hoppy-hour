import { describe, expect, it } from "vitest";
import {
  clampImposters,
  createImposterState,
  dealImposterRound,
  ImposterPhase,
  imposterReducer,
  ImposterState,
  ImposterWord,
  isImposter,
  maxImposters,
  suggestedImposters,
} from "./imposter";
import { imposterWords } from "./data/imposter-words";

const words: ImposterWord[] = ["Pizza", "Tacos", "Sushi"].map((word) => ({ word, category: "Food" }));

describe("imposter counts", () => {
  it("suggests 1 for 3–6 players, 2 for 7–10, 3 for 11+", () => {
    expect([3, 6, 7, 10, 11, 20].map(suggestedImposters)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("keeps imposters fewer than half of the players", () => {
    for (let n = 3; n <= 20; n++) {
      expect(maxImposters(n) * 2).toBeLessThan(n);
      expect(suggestedImposters(n)).toBeLessThanOrEqual(maxImposters(n));
    }
    expect(clampImposters(4, 3)).toBe(1);
    expect(clampImposters(9, 0)).toBe(1);
  });
});

describe("dealImposterRound", () => {
  it("picks the right number of imposters and a starter who is not one", () => {
    for (let i = 0; i < 200; i++) {
      const round = dealImposterRound({ playerCount: 8, imposterCount: 2, words });
      expect(round.imposters).toHaveLength(2);
      expect(new Set(round.imposters).size).toBe(2);
      round.imposters.forEach((p) => expect(p).toBeGreaterThanOrEqual(1));
      round.imposters.forEach((p) => expect(p).toBeLessThanOrEqual(8));
      expect(isImposter(round, round.starter)).toBe(false);
    }
  });

  it("does not repeat a recent word while other words are left", () => {
    for (let i = 0; i < 50; i++) {
      const round = dealImposterRound({ playerCount: 4, imposterCount: 1, words, recent: ["Pizza", "Tacos"] });
      expect(round.word).toBe("Sushi");
    }
    // All words are recent: it still deals one.
    expect(words.map((w) => w.word)).toContain(
      dealImposterRound({ playerCount: 4, imposterCount: 1, words, recent: ["Pizza", "Tacos", "Sushi"] }).word,
    );
  });

  it("gives every seat a chance to be the imposter", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(dealImposterRound({ playerCount: 5, imposterCount: 1, words }).imposters[0]);
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("imposterReducer", () => {
  const run = (state: ImposterState, ...types: ("SHOW" | "HIDE" | "REVEAL" | "NEW_ROUND" | "RESET")[]) =>
    types.reduce((s, type) => imposterReducer(s, { type }, words), state);

  it("passes the phone: show, hide, next player, then discuss and reveal", () => {
    let s = imposterReducer(createImposterState(), { type: "START", playerCount: 3, imposterCount: 1 }, words);
    expect(s.phase).toBe(ImposterPhase.Pass);
    expect(s.currentPlayer).toBe(1);

    s = run(s, "SHOW");
    expect(s.showing).toBe(true);
    s = run(s, "SHOW"); // a second tap while showing changes nothing
    expect(s.currentPlayer).toBe(1);

    s = run(s, "HIDE");
    expect(s).toMatchObject({ currentPlayer: 2, showing: false, phase: ImposterPhase.Pass });

    s = run(s, "REVEAL"); // no reveal before everyone has looked
    expect(s.phase).toBe(ImposterPhase.Pass);

    s = run(s, "SHOW", "HIDE", "SHOW", "HIDE");
    expect(s.phase).toBe(ImposterPhase.Discuss);
    s = run(s, "REVEAL");
    expect(s.phase).toBe(ImposterPhase.Reveal);
  });

  it("deals a new word for the same players and remembers recent words", () => {
    let s = imposterReducer(createImposterState(), { type: "START", playerCount: 6, imposterCount: 2 }, words);
    const first = s.round!.word;
    s = run(s, "NEW_ROUND");
    expect(s.phase).toBe(ImposterPhase.Pass);
    expect(s.playerCount).toBe(6);
    expect(s.round!.imposters).toHaveLength(2);
    expect(s.round!.word).not.toBe(first);
    expect(s.recentWords).toEqual([first, s.round!.word]);
  });

  it("keeps the category setting off by default, and keeps it after RESET and NEW_ROUND", () => {
    expect(createImposterState().showCategory).toBe(false);
    let s = imposterReducer(createImposterState(), { type: "START", playerCount: 4, imposterCount: 1, showCategory: true }, words);
    expect(s.showCategory).toBe(true);
    s = run(s, "NEW_ROUND", "RESET");
    expect(s.showCategory).toBe(true);
    s = imposterReducer(s, { type: "START", playerCount: 4, imposterCount: 1 }, words);
    expect(s.showCategory).toBe(true);
  });

  it("clamps bad settings and keeps them after RESET", () => {
    let s = imposterReducer(createImposterState(), { type: "START", playerCount: 99, imposterCount: 50 }, words);
    expect(s.playerCount).toBe(20);
    expect(s.imposterCount).toBe(maxImposters(20));
    s = run(s, "RESET");
    expect(s).toMatchObject({ phase: ImposterPhase.Setup, round: null, playerCount: 20 });
  });
});

describe("imposter word list", () => {
  it("has no duplicate words and no empty entries", () => {
    const lower = imposterWords.map((w) => w.word.toLowerCase());
    expect(new Set(lower).size).toBe(lower.length);
    imposterWords.forEach((w) => expect(w.word.trim() && w.category.trim()).toBeTruthy());
  });
});
