# Hoppy Hour 🐸

Hoppy Hour is a collection of party drinking games for adults (18+). One phone goes around the group. Papa the frog is the host.

Version 1 has one game, **Pick & Choose**. Each card gives the group a question, a vote, a challenge, a rule, or a curse. The game has three rounds: Heating Up, Crazy, and Welcome to Hell. An **Imposter** game comes later.

The app collects no user data. Player names stay on the phone.

## Features

- Cards written for the group. Each player is named an equal number of times.
- Rules and curses that last for a number of cards, a round, or the full game. A Rules list shows each one and the time left.
- Add a player during a game. The new player appears in the next cards.
- Card flip with haptics, round transitions, and Reduce Motion support.
- Dark theme, large text, and controls within thumb reach.

## Repository

| Folder | Contents |
|---|---|
| `apps/mobile/` | The iPhone app: Expo SDK 58, Expo Router, Reanimated 4. |
| `packages/game-core/` | The game logic, shared by both apps. TypeScript with no dependencies. |
| Repo root | A Next.js web version, for quick tests in a browser. |
| `content/review/` | Card review files (approve or reject). |
| `docs/` | Plan, card style guide, and screen designs. |

## Requirements

- Node.js 20 or later
- An iPhone with **Expo Go** (free in the App Store)

## Run the iPhone app

```bash
cd apps/mobile
npm install
npx expo start
```

Scan the QR code with the iPhone camera. The phone and the computer must be on the same Wi-Fi network.

## Run the web version

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Test

```bash
npm test                         # game logic tests (repo root)
cd apps/mobile && npx tsc --noEmit && npx expo lint
```

## Cards

The game deals only cards that were approved in review.

1. Mark each card in `content/review/*.md` as Approve or Reject.
2. Run `npm run cards` from the repo root.
3. The script writes `packages/game-core/src/data/approved-cards.ts`. Both apps use this file.

Card rules (voice, length, penalties, and content limits) are in [`docs/card-style-guide.md`](docs/card-style-guide.md).

## Documentation

- [`docs/MOBILE_PLAN.md`](docs/MOBILE_PLAN.md): the roadmap to the App Store, and the decision log
- [`docs/card-style-guide.md`](docs/card-style-guide.md): how to write cards
- [`docs/claude-design-brief.md`](docs/claude-design-brief.md) and [`docs/design/`](docs/design/): screen designs
- [`CLAUDE.md`](CLAUDE.md): notes for Claude Code

All documentation follows ASD-STE100 (Simplified Technical English).

## Responsible use

Hoppy Hour is for adults of legal drinking age. Penalties are small (5 sips at most). Players can take any penalty with a non-alcoholic drink. Drink responsibly. Never drink and drive.
