export enum CardCategory {
  Truth = "truth",
  Confess = "confess",
  Challenge = "challenge",
  Group = "group",
  Vote = "vote",
  Rule = "rule",
}

export enum Round {
  HeatingUp = 1,
  Crazy = 2,
  WelcomeToHell = 3,
}

export enum GamePhase {
  Start = "start",
  PlayerEntry = "playerEntry",
  Playing = "playing",
  GameOver = "gameOver",
}

/**
 * How long a rule, curse, or pair card stays active.
 * - cards: for the next `count` cards after the card that created it
 * - round: until the current round ends
 * - game:  until the game ends
 */
export type RuleDuration =
  | { kind: "cards"; count: number }
  | { kind: "round" }
  | { kind: "game" };

/** The game mechanic of a card. Shown as the badge on the card. */
export type CardFormat =
  | "Rule" | "Curse" | "Pair"
  | "Most likely to" | "Vote" | "Would you rather" | "Ranking"
  | "Confession" | "Hot seat" | "Double or nothing" | "Host intro"
  | "Categories" | "Group"
  | "Give out"
  // Formats from the pilot reviews (kept so approved pilot cards show their own badge)
  | "Never have I ever" | "Duel" | "Read" | "Impression" | "Confessional"
  | "Reunion" | "Tagline" | "Alliance" | "Receipts" | "Rename" | "Apology"
  | "Finale" | "Plot twist" | "Hot take";

/** Badge color families from the design system (5 families for 14 formats). */
export type FormatFamily = "inPlay" | "pointVote" | "spotlight" | "groupPlay" | "giveOut";

export interface CardTemplate {
  id: string;
  template: string;
  category: CardCategory;
  round: Round;
  /** Number of distinct players referenced via {player1}, {player2}, etc. 0 = addresses everyone */
  playerCount: number;
  /** Set for cards that create a lasting rule or curse. If omitted, it is read from the card text. */
  duration?: RuleDuration;
  /** Card mechanic for the badge. Older cards have none and use `category`. */
  format?: CardFormat;
}

export interface HydratedCard {
  id: string;
  text: string;
  category: CardCategory;
  round: Round;
  duration?: RuleDuration;
  format?: CardFormat;
  /** Players named on this card, in slot order ({player1} first) */
  playerIds?: string[];
}

/** A rule or curse created by a card that is still in effect. */
export interface ActiveRule {
  /** Unique per occurrence: `${cardId}@${startedAtIndex}` */
  id: string;
  text: string;
  round: Round;
  /** Deck index of the card that created the rule */
  startedAtIndex: number;
  duration: RuleDuration;
}

export interface Player {
  id: string;
  name: string;
}

export interface GameState {
  phase: GamePhase;
  players: Player[];
  currentRound: Round;
  deck: HydratedCard[];
  currentCardIndex: number;
  cardsPerRound: number;
  roundCardCount: number;
  /** Rules and curses from cards already shown that have not expired */
  activeRules: ActiveRule[];
}

export interface CardFeedback {
  cardId: string;
  cardText: string;
  category: CardCategory;
  round: Round;
  rating: "up" | "down";
  comment?: string;
  timestamp: number;
}
