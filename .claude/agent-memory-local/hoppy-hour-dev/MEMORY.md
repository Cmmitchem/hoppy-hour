# Hoppy Hour — Agent Memory

| Item | Value |
|---|---|
| Documentation standard | ASD-STE100 (Simplified Technical English) |
| Updated | 2026-12-10 |

## 1. Project

- Name: Hoppy Hour (formerly Papa's Picolo). Repository and folder name: `hoppy-hour`.
- Paths in this file are relative to the repository root. Do not write absolute paths here.
- Read `CLAUDE.md` first. It has the full layout and the conventions.

## 2. Layout

| Folder | Contents |
|---|---|
| `packages/game-core/src/` | Shared game logic: `types.ts`, `game-reducer.ts`, `deck-builder.ts`, `card-engine.ts` (`NameBalancer`), `rule-tracker.ts`, `formats.ts`, `data/approved-cards.ts`. Tests: `game.test.ts`. |
| `apps/mobile/` | The iPhone app (Expo SDK 58). Read `apps/mobile/AGENTS.md` before you change it. |
| Repo root | The Next.js web app. Tailwind v4: tokens are in `app/globals.css` inside `@theme inline {}`. There is no `tailwind.config` file. Do not make one. |
| `content/review/` | Card review files. `npm run cards` makes `data/approved-cards.ts`. Do not edit that file by hand. |

## 3. Rules that are easy to break

1. The app collects no user data. Do not send player names to any server. Live AI cards are off (`AI_CARDS_ENABLED = false` in `lib/game-context.tsx`).
2. Rounds: `Round.HeatingUp = 1`, `Round.Crazy = 2`, `Round.WelcomeToHell = 3`. The round on screen is the round of the current card.
3. A game deals 18 cards in each round (`CARDS_PER_ROUND` in `deck-builder.ts`).
4. Placeholders `{player1}`, `{player2}`, `{player3}` are slots. `NameBalancer` fills them so that each player is named an equal number of times.
5. A rule, curse, or pair card must say how long it lasts: "for N cards", "until the next round", or "until the end of the game". `rule-tracker.ts` reads these words.
6. Write cards to `docs/card-style-guide.md`. Maximum penalty: 5 sips. Never "finish your drink" or shots.
7. Write all documentation to ASD-STE100.

## 4. Checks before you finish

1. `npm test` (repo root)
2. `npm run build` (repo root)
3. `cd apps/mobile && npx tsc --noEmit && npx expo lint`
