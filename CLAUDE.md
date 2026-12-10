# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hoppy Hour (formerly Papa's Picolo) — a collection of drinking games. Version 1 has two games: Pick & Choose (the card game) and Imposter (one secret word; the imposters get no word). The app collects no user data.

## Documentation Standard

Write all documentation (files in `docs/`, README, guides, code comments meant as docs) to the ASD-STE100 (Simplified Technical English) standard: short sentences (max 20 words for procedures, 25 for descriptions), one instruction per sentence, imperative and active voice, one meaning per term, and WARNING/CAUTION/NOTE labels. The current roadmap is `docs/MOBILE_PLAN.md`.

## Status

Phases 1–5 complete. Core game logic, UI, Claude AI integration, and polish/PWA implemented.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 — NO `tailwind.config.ts`. All theme customisation lives in `app/globals.css` inside `@theme inline {}`.
- **AI**: Claude API via `@anthropic-ai/sdk` (model: claude-opus-4-5)
- **Runtime**: Node.js

## Dev Commands

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build + type-check
npm run lint     # ESLint
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your key:

```
ANTHROPIC_API_KEY=your-api-key-here
```

`.env.local` is excluded from git via `.gitignore` (`.env*` rule). Never commit it.

## Repository layout (December 2026)

| Folder | Contents |
|---|---|
| `packages/game-core/` | Shared game logic, pure TypeScript, no dependencies: types, reducer, deck builder, fair name rotation, rule tracker, card formats, card data. `imposter.ts` has the Imposter logic; `data/imposter-words.ts` has the words. Tests: `npm test` (Vitest) from the repo root. |
| `apps/mobile/` | The iPhone app (Expo SDK 58, Expo Router, Reanimated 4, Gesture Handler 3). It imports the core as `@game-core/*` (see `apps/mobile/metro.config.js`). Read `apps/mobile/AGENTS.md` first. |
| Repo root (`app/`, `components/`, `lib/`) | The Next.js web app. It also imports the core as `@game-core/*`. Use it for quick tests in a browser. |
| `content/review/` | Card review files and `imposter-words.md`. `npm run cards` makes `data/approved-cards.ts` from the Approve marks and `data/imposter-words.ts` from the words that are not rejected. |
| `docs/` | Plan, card style guide, design brief, and the Claude Design screens (`docs/design/`). |

### Run the iPhone app

1. From the repo root, run `npm run mobile`. (Or: `cd apps/mobile`, then `npx expo start`.)
2. On the iPhone, open the Camera app and scan the QR code. Expo Go opens the app.

### Web beta (EAS Hosting)

The beta is the iPhone app's web version at `https://hoppy-hour.expo.app` (Expo project `@cmmitchem/hoppy-hour`).

1. Set the beta password in your own terminal: `npm run beta-password`. The script writes only a SHA-256 hash to `apps/mobile/.env.local` (git-ignored). `npm run beta-password -- --off` removes the lock.
2. Export: `npm run web:export`. This adds the link preview tags (`scripts/web-head.js`) to `apps/mobile/dist/index.html`.
3. Deploy: `cd apps/mobile`, then `npx eas-cli@latest deploy --prod`.

NOTE: If the site address is not `hoppy-hour.expo.app`, set `EXPO_PUBLIC_SITE_URL` before the export. The preview image needs the full address.

CAUTION: The password lock keeps casual visitors out only. The app code and the card text are public to a person who downloads the code.

### iPhone app structure (`apps/mobile/src/`)

```
app/            Routes only: index (Home), players, play, game-over,
                imposter/ (own stack: index = setup, play = pass, discuss, reveal)
screens/        Screen bodies. play/ holds the card face, the flip, and the round transition.
                rules-sheet and add-player-sheet open over the card screen.
                imposter/ holds the Imposter setup and play screens
components/     bottom-sheet.tsx (the design's sheet: scrim, grabber, swipe down, above keyboard)
                papa.tsx (the frog, 4 poses), icon.tsx, ui.tsx (buttons, press feedback, glow)
beta/           beta-gate.tsx (password lock; on only when EXPO_PUBLIC_BETA_PASSWORD_SHA256 is set)
state/          game-provider.tsx (Pick & Choose), imposter-provider.tsx (Imposter, in memory only)
games.ts        The game menu list on Home
theme.ts        Design tokens from docs/design/DesignSystem.dc.html. imposterColor is a placeholder red
```

## Web app structure (repo root)

```
app/
  globals.css                      # Tailwind v4 @theme inline tokens + global body styles
  layout.tsx                       # Root layout — metadata, fonts, GameProvider wrapper
  page.tsx                         # Phase switch: Start / PlayerEntry / Playing / GameOver
  api/
    generate-cards/
      route.ts                     # POST endpoint — calls Claude to generate AI cards

types/
  game.ts                          # All TypeScript enums and interfaces

lib/
  data/
    cards.ts                       # Static deck of ~70 CardTemplate objects
  card-engine.ts                   # hydrateCard() + NameBalancer — fills {player1} etc. with names, evenly across players
  deck-builder.ts                  # buildDeck() + buildHybridDeck() + rehydrateUpcoming() + shuffle<T>()
  rule-tracker.ts                  # Detects rule/curse cards and their duration; expires them as cards advance
  game-reducer.ts                  # gameReducer() + createInitialState() + GameAction types
  game-context.tsx                 # GameProvider + useGame() + startGameWithAI() + loading
  ai-cards.ts                      # generateAICards() — client-side fetch wrapper, never throws

components/
  StartScreen.tsx
  PlayerEntry.tsx                  # Shows spinner + "Generating…" while AI is in flight
  GameCard.tsx                     # Card screen; bottom bar opens Rules list and Add player
  BottomSheet.tsx                  # Slide-up panel used by RulesSheet and AddPlayerSheet
  RulesSheet.tsx                   # Rules and curses in play, with time left
  AddPlayerSheet.tsx               # Adds a player mid-game (re-hydrates upcoming cards)
  GameOver.tsx
```

## Key Conventions

- `{player1}`, `{player2}`, `{player3}` are the placeholder tokens in card templates. They are slots, not seat numbers. `NameBalancer` (`lib/card-engine.ts`) fills them so that each player is named an equal number of times (difference of 1 or less), and avoids naming the same player on back-to-back cards. Templates that need more players than the game has are left out of the deck.
- `playerCount: 0` on a CardTemplate means "addresses everyone" — no substitution.
- Card categories: truth, confess, challenge, group, vote, rule (NO dare category).
- Card IDs follow the pattern `w-truth-01` (w=heating up, h=crazy, c=welcome to hell). AI cards use `ai-r{round}-{timestamp}-{index}`.
- Rule duration: set `duration` on a CardTemplate, or write "for N cards", "until the next round", or "until the end" in the card text. `lib/rule-tracker.ts` reads the text when `duration` is not set.
- All client components that consume game state must use `useGame()` inside `<GameProvider>`.
- The app is always dark-themed — no light mode / no `prefers-color-scheme` media query.

## AI Integration (Phase 4)

### Flow

1. Player taps "Start Game" in `PlayerEntry`.
2. `startGameWithAI()` (from context) fires `generateAICards()` for all 3 rounds in parallel.
3. A shared `AbortController` enforces an 8-second timeout across all three requests.
4. Results are combined and passed to `START_GAME_WITH_AI_CARDS`, which calls `buildHybridDeck()`.
5. If AI returns zero cards (all failed / timed out), falls back to `START_GAME` (pure static deck).

### Hybrid Deck

`buildHybridDeck()` in `lib/deck-builder.ts`:
- For each round: hydrate static templates + collect AI cards for that round, then shuffle together.
- Guarantees round order is preserved (Heating Up → Crazy → Welcome to Hell) while cards within each round are randomised.
- 5 AI cards are requested per round (constant `AI_CARDS_PER_ROUND` in `game-context.tsx`).

### API Route

`app/api/generate-cards/route.ts` — POST `{ players: string[], round: number, count: number }`:
- Builds a system prompt with round-specific intensity instructions and player names.
- Asks Claude to return a raw JSON array: `[{ text, category }]`.
- Strips optional markdown fences from Claude's response before parsing.
- Returns `{ cards: GeneratedCard[] }` on success or an error JSON with appropriate HTTP status.

## Phase 5 — Polish & PWA

### PWA Files
- `public/manifest.json` — Web App Manifest (standalone, portrait, theme #0d0d12)
- `public/icon-192.svg` and `public/icon-512.svg` — SVG icons with brand gradient "P"
- `app/layout.tsx` — exports `manifest` + `appleWebApp` metadata; `themeColor` in Viewport export

### New CSS Animations (`app/globals.css`)
- `animate-card-exit` / `card-exit-left` — swipe-out departing card (translateX + rotate)
- `animate-card-press` / `card-press` — tactile scale-down on tap
- `animate-shake` / `shake` — invalid/duplicate name input feedback
- `animate-pulse-glow` / `pulse-glow` — pulsing glow behind Start button
- `animate-tap-pulse` / `tap-pulse` — subtle "Tap anywhere" text pulse
- `animate-slide-in` / `slide-in-right` — player list item entrance
- `confetti-particle` class + 4 `confetti-fall-*` keyframes for GameOver screen

### Component Polish
- `StartScreen` — pulsing glow layer behind CTA; "18+ Adults Only" badge
- `PlayerEntry` — shake animation on empty/duplicate add; slide-in for player rows
- `GameCard` — full-width progress bar at top (color interpolates teal→orange→pink); inline press scale; tap-pulse footer
- `GameOver` — 28 deterministic CSS confetti particles; "N cards played" stat

### Deployment
- `next.config.ts` — `reactStrictMode: true`; security headers (X-Content-Type-Options, X-Frame-Options, Referrer-Policy); cache headers for manifest and icons
- No hardcoded localhost URLs anywhere in the codebase
- Deploy to Vercel: `ANTHROPIC_API_KEY` env var required; API route is a serverless function (dynamic)
