# Hoppy Hour — Mobile App Plan

| Item | Value |
|---|---|
| Documentation standard | ASD-STE100 (Simplified Technical English) |
| Date | 2026-12-10 |
| Status | Draft |

---

## 1. Purpose

This document gives the procedure to change Hoppy Hour (formerly Papa's Picolo) from a Next.js web app into a React Native app for the Apple App Store.

This document also gives the procedures to:

- Improve the card text.
- Make a better user interface (UI) with Claude Code.
- Make the app fast.
- Make the backend ready for many users.
- Send the app to Apple for review.

---

## 2. Terms

This document uses these terms with one meaning only.

| Term | Meaning |
|---|---|
| Card text | The text that the players read on a card. |
| AI instruction | The text that the server sends to Claude to make new cards (the "system prompt"). |
| Static card | A card that you write and approve. The app keeps it in the app bundle. |
| AI card | A card that Claude makes. |
| Gold set | 40 to 60 cards that you approve as the best examples of the game voice. |
| Format | The game mechanic of a card (for example: vote, duel, rule). |
| Penalty | The number of sips (or points, in alcohol-free mode) that a card gives. |
| Game core | The TypeScript code that controls the game: types, reducer, deck builder, card engine, static cards. |
| Eval | A script that makes cards and gives them a score. You use it to compare two versions of the AI instruction. |

---

## 3. Order of work

Do Phase 1 first. Phase 1 does not need React Native. You can do Phase 1 and Phase 2 in parallel.

| Phase | Subject | Completion criteria |
|---|---|---|
| 0 | Decisions and setup | You have a new app name. Your Apple Developer account is active. |
| 1 | Card text | The gold set is approved. The eval score is better than the baseline. The static deck has 200 or more approved cards. |
| 2 | Architecture | The game core is a shared package. The Expo app shows a card. The web app continues to work. |
| 3 | UI | All screens are complete in the Expo app. You tested them on a real iPhone. |
| 4 | Performance | The first card shows in less than 1 second. The swipe animation runs at 60 fps. |
| 5 | Scale and cost | You know the cost of one game. Rate limits and a feedback database are active. |
| 6 | App Store | Apple approves the app. |

---

## 4. Phase 0 — Decisions and setup

### 4.1 Procedure

1. Select a new app name.
   - Reason: "Picolo" is the name of a drinking game app that is already on the App Store.
   - Apple can reject an app name that is similar to the name of an existing app (Guidelines 4.1 and 5.2).
   - The owner of the name can also send a legal complaint.
2. Enroll in the Apple Developer Program. The cost is 99 USD each year.
   - To publish as a company, get a D-U-N-S number first.
   - Enrollment can take 1 to 2 weeks. Start it now.
3. Install Xcode from the Mac App Store. Xcode includes the iOS Simulator.
4. Make an Expo account at expo.dev.
5. Install the EAS command-line tool: `npm install -g eas-cli`.

### 4.2 Decisions

| Decision | Recommendation | Reason |
|---|---|---|
| Framework | Expo (React Native) with Expo Router | EAS Build and EAS Submit build and send the iOS app from the cloud. You do not have to manage the Xcode project for most features. |
| Platform | iOS first. Android later. | One platform is less work to test. Expo can build Android later from the same code. |
| Alcohol-free mode | Yes | It decreases App Store risk (Guideline 1.4.3). More people can play. |
| Money | Decide before Phase 5 | Digital content (for example, card packs) must use Apple In-App Purchase (Guideline 3.1.1). Your choice controls the AI cost limits. |

---

## 5. Phase 1 — Card text

### 5.1 Problems in the current cards

These problems come from a review of `lib/data/cards.ts` and `app/api/generate-cards/route.ts`.

1. **The cards are too long.** Many cards have 30 to 45 words. Players read cards aloud in loud rooms. Use a maximum of 20 words. Rule cards can have 25 words.
2. **The cards have too many conditions.** For example, card `w-truth-02` ends with "If {player2} has a worse one, you switch — they drink 2 instead." Players do not remember these conditions.
3. **Many cards have no choice.** Many cards say "answer, then drink." A good card gives a choice: do the action, or drink.
4. **Most cards are questions about one player.** Few cards make players act against each other. Use more votes, duels, pairs, and categories.
5. **The AI instruction uses adjectives, not examples.** It uses "unhinged," "out of pocket," and "wild" many times. It gives no examples of good cards. Claude copies the adjectives, not the quality. The result is cards that try too hard and sound the same.
6. **The AI instruction has many "do not" rules.** These rules remove good formats, for example short physical challenges and impressions. Change the rules into a list of permitted formats.
7. **Round 3 asks for "finish-your-drink" penalties.** This is a safety risk. It is also an App Store risk (Guideline 1.4.3). Remove it.
8. **The feedback loop does not work in production.** The file `data/feedback.json` does not stay on Vercel serverless functions.
9. **The model is old, and the JSON parse can fail.** The route uses `claude-opus-4-5` and parses text by hand. Bad JSON causes an empty round.
10. **Prompt caching cannot work.** Player names, a random seed, and feedback are at the start of the AI instruction. A cache needs the same text at the start of each request.

**Examples:**

| Card | Before | After |
|---|---|---|
| `w-truth-04` | 38 words, three penalties, one condition | "{player1}, say your worst food opinion. Everyone who agrees drinks 1. If nobody agrees, you drink 3." (17 words) |
| `w-truth-02` | Two players, a "switch" condition | "{player1} and {player2}: tell your worst autocorrect fail. The group votes. The loser drinks 2." (15 words) |

### 5.2 Procedure

#### Step 1 — Write the card style guide

Make the file `docs/card-style-guide.md`. Put these sections in it:

1. **Voice.** Write 3 to 5 sentences about the voice. Name 2 or 3 shows, comedians, or group chats that have the voice that you want.
2. **Form rules.**
   - Use a maximum of 20 words.
   - Give one action and one penalty.
   - Give a choice: do it, or drink.
   - Use specific details. "The last person you texted" is better than "someone."
3. **Format list.** Use this table as a start:

   | Format | Mechanic | Example |
   |---|---|---|
   | Never have I ever | Players who did it drink. | "Never have I ever left a group chat on purpose. Guilty players drink 1." |
   | Most likely to | Count to 3. Everyone points. The person with the most points drinks. | "Most likely to cry at a commercial? Point on 3." |
   | Would you rather | The smaller group drinks. | "Would you rather lose your phone or your wallet for a week? The minority drinks 2." |
   | Hot seat | The group asks {player1} one question. | "{player1} is in the hot seat. Each player asks one question. Skip = drink 1." |
   | Categories | Go around the circle. The first player who fails drinks. | "Categories: bad first-date locations. {player1} starts." |
   | Duel | Two players compete. The group judges. | "{player1} vs {player2}: best excuse to leave a party. The group picks. Loser drinks 2." |
   | Rule | A rule that lasts for a number of cards. | "New rule for 10 cards: no first names. Each mistake = 1 sip." |
   | Confession | Answer, or drink. | "{player1}, what is your most expensive mistake? Answer or drink 3." |
   | Pair | Two players are a team for a time. | "{player1} picks a drinking buddy. When one drinks, both drink. 10 cards." |

4. **Escalation.** Increase the stakes in each round. Do not increase the penalty size.
   - Round 1: Low stakes. Topics about the present and about strangers.
   - Round 2: Opinions about the other players in the room.
   - Round 3: High-stakes honesty and roasts.
5. **Limits.**
   - Keep penalties at 1 to 5 sips. Do not use "finish your drink."
   - Do not write sexual content (your current choice).
   - Do not write content about race, religion, disability, or other protected characteristics.
   - Do not write dangerous actions.

#### Step 2 — Make the gold set

1. Ask Claude Code: *"Read docs/card-style-guide.md. Write 150 candidate cards, about 15 for each format. Put them in content/candidates.md with a checkbox for each card."*
2. Read the candidates. Mark the cards that you like. Write a short reason for 10 of them.
3. Keep 40 to 60 cards. Keep 4 to 8 cards for each format.
4. Save them as `content/gold-set.json`.

NOTE: The gold set is the most important part of Phase 1. Claude copies the quality of the examples that it sees.

#### Step 3 — Build an eval

1. In Claude Code, type `/claude-api build-eval`. Claude Code asks you questions about the eval.
2. Use these inputs: player lists with fictional names, all 3 rounds, and the alcohol-free mode.
3. Use these grades:
   - **Code checks:** word count, one penalty, valid player names, valid format, no unknown tokens.
   - **AI judge:** a score from 1 to 5 for fun, clarity, fit to the round, and difference from the gold set.
   - **Your score:** a 1 to 5 score on a sample of 20 cards.
4. Run the eval on the current AI instruction. Record this score as the baseline.

CAUTION: Each eval run costs money. Claude Code shows the cost and asks for your approval before each run.

#### Step 4 — Write the new AI instruction

1. Put the text that does not change at the start of the AI instruction:
   - The role.
   - The style guide.
   - The format list.
   - The gold set examples.
2. Put the text that changes at the end, in the user message:
   - The player names.
   - The round.
   - The format mix for this request.
   - The cards that the players saw recently (to prevent repeats).
3. Remove the lists of adjectives. The examples show the voice.
4. Select the format mix in code, not in the AI instruction. For example: "2 vote, 1 rule, 1 duel, 1 confession." Code gives better variety than "vary the categories."
5. Use structured outputs (`output_config.format` with a JSON schema). Then remove the manual JSON parse.
6. Use a penalty token. Ask Claude to write `{sips:2}`, not "drink 2." The card engine changes the token to "drink 2" or "take 2 points."
7. Treat player names as data. Accept a maximum of 20 characters: letters, numbers, and spaces only.
   - Reason: a player can type instructions into a name field. This is "prompt injection."
8. In Claude Code, type `/claude-api hillclimb`. Claude Code changes the AI instruction, runs the eval, and keeps the changes that increase the score.

#### Step 5 — Change the model

1. Change the model to `claude-opus-5-5` (the current Opus model).
2. Set `output_config.effort` to a value. Start with `"low"` for speed. Use the eval to compare `"low"` and `"medium"`.
   - NOTE: You cannot turn off thinking on Opus 5.5. Effort is the only control.
3. Examine `stop_reason` before you read the cards. If the value is `"refusal"`, use the static deck for that round.
4. A smaller model (Sonnet 5.5 or Haiku 5.5) is faster and costs less. Test it with the eval before you change. This decision is yours.

#### Step 6 — Make a new static deck

1. Use the new AI instruction to make 600 candidate cards with `{player1}` tokens.
   - Use the Message Batches API. It costs 50% less, and speed is not important here.
2. Run the code checks from the eval. Remove the cards that fail.
3. Read the remaining cards. Approve 200 to 300 cards, about 70 to 100 for each round.
4. Replace the cards in `lib/data/cards.ts`.

Reason: A large static deck lets the game start at once and work without a network.

#### Step 7 — Repair the feedback loop

1. Move the feedback to a database (see Phase 5).
2. Each month, read the cards with low scores. Find the patterns. Update the style guide yourself.
3. Add cards with high scores to the gold set.

WARNING: Do not put player comments directly into the AI instruction. Players can type instructions into comments (prompt injection).

### 5.3 Completion criteria

- [ ] `docs/card-style-guide.md` is complete.
- [ ] `content/gold-set.json` has 40 to 60 approved cards.
- [ ] The eval runs. You recorded the baseline score.
- [ ] The new AI instruction has a better score than the baseline.
- [ ] The static deck has 200 or more approved cards.

---

## 6. Phase 2 — Architecture

### 6.1 Target structure

```
hoppy-hour/
  apps/
    mobile/        Expo app (iOS first)
    web/           The current Next.js app. It keeps the API routes.
  packages/
    game-core/     Types, reducer, deck builder, card engine, static cards
```

### 6.2 Procedure

1. Write unit tests for the game core before you move it. Use Vitest. Test `gameReducer`, `buildHybridDeck`, and `hydrateCard`.
2. Change the repository to npm workspaces.
3. Move these files into `packages/game-core`:
   - `types/game.ts`
   - `lib/game-reducer.ts`
   - `lib/deck-builder.ts`
   - `lib/card-engine.ts`
   - `lib/data/cards.ts`
4. Run the tests again. Make sure that they pass.
5. Make the Expo app: `npx create-expo-app@latest apps/mobile`. Use the TypeScript template with Expo Router.
6. Add these libraries to the Expo app:
   - `react-native-reanimated` and `react-native-gesture-handler` (swipe and animation)
   - `expo-haptics` (vibration on each new card)
   - `@react-native-async-storage/async-storage` (saved player lists and settings)
7. Put the API address in `EXPO_PUBLIC_API_URL`.
8. Add a version to the API path: `/api/v1/generate-cards`.
   - Reason: Some users do not update the app. Old app versions must continue to work after you change the API.

WARNING: Do not put the Anthropic API key in the mobile app. Any person can extract it from the app bundle. Keep the key on the server only.

### 6.3 Completion criteria

- [ ] The game core tests pass.
- [ ] The Expo app shows a hydrated card in the iOS Simulator.
- [ ] The web app continues to work.

---

## 7. Phase 3 — UI with Claude Code

### 7.1 Procedure

1. **Write a design brief.** Make the file `docs/design-brief.md`. Put these items in it:
   - Three words for the feel of the app.
   - Three to five apps with a look that you like. Put screenshots in `docs/references/`.
   - The conditions of use: dark rooms, loud parties, one hand, a phone that players pass around.
2. **Make design tokens.** Make `apps/mobile/theme.ts` with: colors for each format, a type scale, spacing, corner radius, and animation durations.
3. **List the screens:**
   - Home (the game menu: one tile for each game; version 1 shows only the "pick and choose" card game)
   - Players
   - Settings (intensity, alcohol-free mode, content limits)
   - Card
   - Round change
   - Active rules bar
   - Pause menu
   - Game over
4. **Use this loop for each screen:**
   1. Ask Claude Code to build the screen from the brief and the tokens.
   2. Start the app: `npx expo start --ios`.
   3. Ask Claude Code to take a screenshot: `xcrun simctl io booted screenshot <path>`. Claude Code can read the image and compare it to the brief.
   4. Give specific feedback. "The card text is too small at arm's length" is better than "make it pop."
   5. Do the loop again until you like the screen. Then commit.
5. Each week, test on a real iPhone with a development build.

### 7.2 UI rules for this app

- Make card text 28 pt or larger. Players read it at arm's length.
- Make all tap targets 44 × 44 pt or larger (Apple Human Interface Guidelines).
- Use a swipe or a tap to show the next card. Give haptic feedback on each new card.
- Show the active rules on the screen. Players forget rules.
- Support Dynamic Type, VoiceOver labels, and Reduce Motion.
- Keep the app dark only (the current decision).

### 7.3 Example request for Claude Code

> Read docs/design-brief.md and apps/mobile/theme.ts. Build the Card screen. The card fills 80% of the screen. A swipe left shows the next card with a Reanimated animation on the UI thread. Show the format name at the top and the active rules at the bottom. Take a screenshot in the simulator when you finish, and tell me three things that do not match the brief.

### 7.4 Completion criteria

- [ ] All screens in 7.1 step 3 are complete.
- [ ] You played one full game on a real iPhone.
- [ ] VoiceOver reads each card.

---

## 8. Phase 4 — Performance

### 8.1 Targets

| Metric | Target | How to measure |
|---|---|---|
| Time from "Start" to the first card | Less than 1 second | Timestamps in the app log |
| Swipe animation | 60 fps (120 fps on ProMotion screens) | Expo Performance Monitor |
| App cold start | Less than 2 seconds on an iPhone 12 | Xcode Instruments |
| AI generation for one round (95th percentile) | Less than 6 seconds | Server logs |
| AI JSON failures | 0% | Server logs |

### 8.2 Procedure

1. **Start the game with static cards at once.** The current code waits up to 8 seconds for AI cards. Do not wait.
   - Request the AI cards in the background.
   - Add them to the deck when they arrive.
   - If the request fails, the game continues with static cards.
2. **Request the cards for Rounds 2 and 3 during Round 1.**
3. **Use prompt caching.** Put a cache breakpoint after the text that does not change.
   - Examine `usage.cache_read_input_tokens` in the response. The value must be more than 0 on the second request.
   - NOTE: The API does not cache a short prefix. The gold set examples make the prefix long enough.
4. **Run animations on the UI thread** with Reanimated. Do not animate with React state.
5. **Prevent extra renders.** Use `React.memo` on the card component. Keep the game state in the reducer.
6. **Load fonts and images before the first screen.** Keep the splash screen visible until they load.

### 8.3 Completion criteria

- [ ] All targets in 8.1 are true on a real iPhone.

---

## 9. Phase 5 — Scale and cost

### 9.1 Cost model

Thinking tokens are output tokens. One game (3 rounds, 5 AI cards each) can use 1,500 to 4,000 output tokens. At the Opus 5.5 price (20 USD for each million output tokens), one game costs about 3 to 10 US cents.

At 10,000 games each month, the cost is about 300 to 1,000 USD. Measure the real numbers with `response.usage` before you decide.

### 9.2 Recommendation: a card pool

1. Each night, make new AI cards with `{player1}` tokens. Use the Message Batches API (50% less cost).
2. Run the eval code checks. Keep the cards that pass.
3. Save them in the database.
4. The app gets cards from the pool and puts in the player names on the phone.
5. Use live AI cards (with real names) as a premium feature only.

Result: the cost per game decreases to almost zero. The time to get cards decreases to almost zero.

### 9.3 Procedure

1. **Add a database.** Use Postgres (for example, Supabase or Neon). Make these tables:
   - `cards`: id, text, format, round, penalty, source (static, pool, live), status, version
   - `feedback`: card_id, rating, comment, created_at, app_version
2. **Add rate limits.** Limit each device and each IP address. For example: 10 AI requests each hour. Use Upstash Redis.
3. **Make sure that requests come from your app.** Use Apple App Attest.
4. **Set a spend limit** in the Claude Console. Set alerts at 50% and 80%.
5. **Record errors.** Use Sentry for app crashes and API errors.
6. **Send card packs from the API.** Give each pack a version number. The app keeps a local copy. You can then change cards without a new App Store release.
7. **Protect player names.**
   - Do not save player names on the server.
   - Do not write player names to logs.
   - Send names to Claude only after the user agrees (see Phase 6).

### 9.4 Completion criteria

- [ ] You know the real cost of one game.
- [ ] Feedback goes into the database.
- [ ] Rate limits and the spend limit are active.

---

## 10. Phase 6 — App Store

WARNING: Apple names "drinking games" as a saturated category in Guideline 4.3(b). Apple rejects these apps unless they give a unique, high-quality experience. Show your unique features clearly in the app and in the review notes: AI cards with player names, an alcohol-free mode, and high card quality.

### 10.1 Risks

| Guideline | Risk | Action |
|---|---|---|
| 4.3(b) Spam | Too similar to other drinking games | Show the unique features. Explain them in the review notes. |
| 1.4.3 Physical harm | The app encourages too much alcohol | Keep penalties at 1 to 5 sips. Remove "finish your drink." Add an alcohol-free mode. Show a "drink responsibly" message. |
| 4.1 and 5.2 | The name is similar to "Picolo" | Use a new name (Phase 0). |
| 5.1.1 Privacy | No privacy policy | Write a privacy policy. Put it on a public web page. |
| 5.1.2(i) Data to AI | The app sends player names to a third-party AI | Show a consent screen before the first AI request. Let users play without AI. |
| 1.2 Objectionable content | AI cards can be offensive | Keep the content limits in the AI instruction. Keep the thumbs-down button. |
| Age rating | Frequent references to alcohol | Answer the questionnaire correctly. Expect an 18+ rating. |
| 3.1.1 Payments | Card packs sold outside Apple | Use In-App Purchase. |
| 2.1 Completeness | Crashes or broken links | Test on TestFlight first. |

NOTE: Apple changes the guidelines frequently. Read the current App Review Guidelines before you send the app. The guideline numbers in this document were correct at the time of writing.

### 10.2 Procedure

1. In App Store Connect, make the app record. Select a bundle ID, for example `com.yourname.appname`.
2. In `apps/mobile/app.json`, set the name, bundle ID, version, build number, icon (1024 × 1024 px), and splash screen.
3. Build the app: `eas build --platform ios --profile production`.
4. Send the build to TestFlight: `eas submit --platform ios`.
5. Test with internal testers (up to 100 people). Then test with external testers (Apple reviews the first external build).
6. Play real games with friends. Collect feedback. Repair the problems.
7. Prepare the App Store page:
   - Name (30 characters maximum) and subtitle (30 characters maximum)
   - Description and keywords (100 characters maximum)
   - Screenshots for each iPhone size that App Store Connect asks for
   - Privacy policy URL and support URL
8. Complete the App Privacy section. Declare all data that you collect and all data that you send to Claude.
9. Complete the age rating questionnaire.
10. Write the review notes:
    - Explain the AI feature.
    - Explain how to start a game.
    - Tell the reviewer that no account is necessary.
11. Send the app for review.
12. If Apple rejects the app, read the guideline in the message. Repair the problem. Reply in the Resolution Center.

### 10.3 Completion criteria

- [ ] Apple approves the app.

---

## 11. How to work with Claude Code on this plan

1. Start each phase in plan mode (press Shift+Tab). Ask for a plan for that phase only.
2. Give one task in each request. Small tasks give better results.
3. Tell Claude Code to read the documents in `docs/` at the start of each task.
4. Run `/code-review` before each commit.
5. Use these example requests:
   - Phase 1: *"Read docs/card-style-guide.md and content/gold-set.json. Rewrite the AI instruction in app/api/generate-cards/route.ts to follow docs/MOBILE_PLAN.md section 5.2 step 4."*
   - Phase 2: *"Write Vitest tests for lib/game-reducer.ts and lib/deck-builder.ts. Do not change the source files."*
   - Phase 4: *"Change startGameWithAI so the game starts with static cards at once and adds AI cards when they arrive."*

---

## 12. Open decisions

| Decision | Options | Needed before |
|---|---|---|
| App name | — | Phase 6 |
| Money | Free, paid app, or In-App Purchase packs | Phase 5 |
| AI cards | Card pool only, live only, or pool with live as premium | Phase 5 |
| Model | Opus 5.5, or a smaller model after an eval | Phase 1, step 5 |
| Maximum penalty | 3, 4, or 5 sips | Phase 1, step 1 |
| Android | Now or later | Phase 6 |

---

## 13. Decision log

| Date | Decision | Effect on this plan |
|---|---|---|
| 2026-12-10 | The app collects no user data. The app sends no player names to Claude or to any server. | Live AI cards are muted (`AI_CARDS_ENABLED = false` in `lib/game-context.tsx`). Phase 1 steps 4–5 apply to offline card writing only. Phase 5 needs no card API, no rate limits, and no consent screen. The App Store privacy label can be "Data Not Collected." |
| 2026-12-10 | Claude pre-writes a card pool (target: 10,000 cards) with `{player1}` tokens. You approve or reject each card in `content/review/`. | This replaces live AI cards. Start with the 150-card pilot (`content/review/pilot-001.md`). |
| 2026-12-10 | The app name is **Hoppy Hour**. The mascot is a cartoon frog named "Papa." | Phase 0 step 1. No App Store app has this exact name. A live US trademark "HOPPY HOUR" (reg. 7980443) exists for beverages (Class 32). Get a trademark check for software and games (Classes 9 and 41) before you submit. |
| 2026-12-10 | No "finish your drink" penalties. The maximum is 5 sips. Social penalties make the high stakes. | See `docs/card-style-guide.md` section 6. |

| 2026-12-10 | Hoppy Hour is a collection of drinking games. The home screen is a game menu. Version 1 has one game: the "pick and choose" card game. An imposter game comes later. | Phase 2: keep each game in its own folder (for example, `games/pick-and-choose/`) so a new game does not change the others. Phase 3: the Home screen is the game menu. |
| 2026-12-10 | Phase 2 started. The game logic is in `packages/game-core` with 23 tests. The Expo app is in `apps/mobile` and has all screens from Claude Design. | The web app stays at the repo root (not `apps/web`), so the Vercel setup does not change. |
| 2026-12-10 | The game uses only approved cards (`npm run cards`). A game deals 18 cards in each round (54 cards). | Old static cards (`data/cards.ts`) are no longer dealt. |
| 2026-12-10 | Rules and Add player use the design's custom bottom sheet (`apps/mobile/src/components/bottom-sheet.tsx`). "End the game?" and "Reshuffle?" are native iOS alerts. | The first build used native iOS form sheets. Their layout broke at the bottom of the screen on a real iPhone, so they were replaced. |
| 2026-12-10 | The Imposter game is built (`apps/mobile/src/screens/imposter/`, logic in `packages/game-core/src/imposter.ts`). Players enter a number of players, not names. The app suggests 1 imposter for 3–6 players, 2 for 7–10, and 3 for 11 or more. The host can change it. A "Show category" switch (off by default) shows the category on every card as a hint for the imposter. A "Reveal" button ends the round. The group votes out loud. | The word list is in `content/review/imposter-words.md` (264 words in 9 categories after review; Pop culture removed). `npm run cards` builds the cards and the words. The red theme is a placeholder until Claude Design sends the screens (`docs/prompts/imposter-design.md`). |
| 2026-12-10 | The first beta is a web version on EAS Hosting (`hoppy-hour.expo.app`), not TestFlight. The Apple Developer account is pending. A password lock and a link preview card are added. The app icon is Papa. | TestFlight stays the next step after Apple approves the account. `eas.json` has a `beta` profile, and the bundle ID is `com.cmmitchem.hoppyhour`. See `CLAUDE.md`, "Web beta". |

NOTE: The web app feedback buttons (`/api/feedback`) send card text with player names to the server. Remove them in the mobile app.
