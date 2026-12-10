Build the Hoppy Hour landing screen: Papa the frog welcomes the players, and they choose which game to play. The screen must work for every future game, not only Pick & Choose.

## Read first

1. `CLAUDE.md` — project rules (Tailwind v4 tokens in `app/globals.css`, dark only, ASD-STE100 for documentation).
2. `docs/claude-design-brief.md` — sections 1, 3, 4, and 5.1 describe the brand, Papa, and the game menu.
3. `docs/MOBILE_PLAN.md` — section 13 (decision log). The app collects no user data.
4. If `docs/design/` has screens from Claude Design, follow them. If not, use the brief.

## What to build

1. **Game registry** — `lib/games.ts`. One entry for each game: `id`, `name`, `tagline`, `players` (for example "2–10 players"), `status` (`"available"` or `"coming-soon"`), and an accent color.
   - Pick & Choose: available. Tagline example: "Rules, curses, and questionable choices."
   - Imposter: coming soon.
   - The landing screen must render from this list. To add a game later, I add one entry and its screens. The landing screen does not change.
2. **Papa component** — `components/Papa.tsx`. An original, simple cartoon frog in inline SVG, with a `pose` prop (`"home" | "round2" | "round3" | "gameOver"`). Only the `"home"` pose needs to look finished now. The other poses can reuse it. The final art from Claude Design will replace this file later, so keep the props stable.
3. **Landing screen** — `components/LandingScreen.tsx`. It replaces `StartScreen` as the first screen.
   - Hoppy Hour logo text and Papa at the top.
   - A short greeting from Papa (one line, in the card voice — a funny friend, not a game-show host).
   - One large tile for each game from the registry: name, tagline, player count, accent color.
   - Available tile: tap opens that game. For Pick & Choose, open the existing Players screen.
   - Coming-soon tile: shows a lock and "Coming soon." It does not respond to taps, and it has `aria-disabled="true"`.
   - "18+ Adults Only" badge.
   - Put the tiles in the lower half of the screen, within thumb reach.
4. **Navigation**
   - Back on the Players screen, Play Again on Game Over, and End game on the card screen all return to the landing screen.
   - Keep all current Pick & Choose features unchanged: player entry, card flow, rounds, the Rules sheet, Add player mid-game, Reshuffle, and Game Over.
5. **Rename** "Papa's Picolo" to "Hoppy Hour" in `app/layout.tsx` metadata and `public/manifest.json`.

## Rules

- No new npm packages.
- No network calls and no AI calls. The app sends no data anywhere.
- Dark theme only. Put new colors in `app/globals.css` inside `@theme inline {}`.
- Tap targets 44 × 44 px or larger. Respect safe areas. Respect `prefers-reduced-motion` for any new animation.
- Do not move or restructure the existing Pick & Choose files in this task.
- Papa must be an original drawing. Do not copy any existing frog character.

## When you finish

1. Run `npm run build`. It must pass.
2. Run `npm run lint`. Add no new errors. (`components/GameCard.tsx` has 4 older errors. Leave them.)
3. Start the dev server and check this flow: landing → Pick & Choose → add 2 players → play a few cards → End game → landing. Also check that the Imposter tile does nothing on tap.
4. Update the project structure list in `CLAUDE.md` with the new files. Write it in ASD-STE100.
5. Tell me what you built, what you checked, and anything you could not check.
