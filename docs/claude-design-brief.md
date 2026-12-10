# Hoppy Hour — Screen Design Brief

Design the iPhone screens for **Hoppy Hour**, an adults-only (18+) party drinking game. Keep every feature in this brief. Improve the look, the layout, and the feel.

---

## 1. The product

- **App name:** Hoppy Hour
- **Mascot:** "Papa," a cartoon frog. Use Papa on the home screen, on the round transitions, and on the game over screen. Papa is cheeky and confident, not childish.
- **App structure:** Hoppy Hour is a collection of drinking games. The home screen is a game menu. Version 1 has one game: **Pick & Choose** (the card game in this brief). An "Imposter" game comes later. Show it as a locked "Coming soon" tile.
- **Voice:** a funny friend in the group chat. Light shade, pop culture, reality-TV energy. Not a loud game-show host.

## 2. How people use it

- 2 to 10 friends sit together at a party or a bar. One phone goes around the group.
- A player reads the card on the screen aloud. Then they tap to show the next card.
- The room is often dark and loud. Players hold the phone at arm's length and use one hand.
- No accounts and no sign-in. The app collects no user data.

## 3. Platform rules

- iPhone first, portrait only. The app will be built in React Native (Expo).
- Dark theme only. No light mode.
- Respect the safe areas (notch, Dynamic Island, home indicator).
- Make every tap target 44 × 44 pt or larger.
- Make card text 28 pt or larger. It must be readable at arm's length.
- Put the most-used controls in the bottom half of the screen, within thumb reach.
- Support Dynamic Type, VoiceOver labels, and Reduce Motion.

## 4. Brand

- Current colors: a magenta-to-violet gradient (#c026d3 → #7c3aed) on a near-black background (#0d0d12), with cards in #18181f. You can change the palette to fit the frog theme (for example, pond greens with neon accents). Keep enough contrast to read in a dark room.
- The three rounds get hotter. Each round needs its own color. Current colors: Round 1 teal (#0d9488), Round 2 orange (#ea580c), Round 3 pink (#db2777).
- Keep the "18+ Adults Only" label on the home screen.

## 5. Screens

### 5.1 Home (game menu)

- Hoppy Hour logo and Papa the frog.
- Game tiles: **Pick & Choose** (active) and **Imposter** (locked, "Coming soon").
- "18+ Adults Only" badge.
- Tapping Pick & Choose opens the Players screen.

### 5.2 Players

- Back button to Home.
- Title "Add Players" and a counter ("3/10").
- A text field ("Enter a name…", 20 characters max) and a large + button. Enter also adds the player.
- When a name is empty or a duplicate, the field shakes.
- A list of players. Each row has a number avatar, the name, and an × to remove the player. New rows slide in.
- Empty state: "Add at least 2 players to get started."
- A large **Start Game** button at the bottom. It is off until there are 2 players. It ends at 10 players.

### 5.3 Card screen (the main screen)

This is the most important screen. Players look at it for the whole game.

**Top area**
- A thin progress bar across the full width. Its color moves from the Round 1 color to the Round 3 color as the game goes on.
- The round name ("Round 1: Heating Up").
- The card counter ("12/52").
- A **Reshuffle** button: makes a new deck and starts again from Round 1.
- An **End game** button (×). Please design a short confirmation for it ("End the game?"), because a wrong tap now ends the game at once.

**The card**
- A large card in the center of the screen.
- A format badge at the top of the card (for example, "RULE" or "MOST LIKELY TO"). Each format group has its own color. See section 6.
- The card text, large and centered. Player names appear inside the text. Please make the names stand out (for example, bold or in the round color), so the group sees at once who the card is for.
- **Card flip:** tap anywhere on the card, or swipe left, to flip to the next card. Design the flip so it feels physical and fast (under 0.4 s), with a short press-down on tap. Give a haptic tap on each new card.
- A subtle pulsing hint below the card: "Tap anywhere to continue."

**Bottom bar (thumb reach)**
- Left: **Rules** button with an info icon. A badge shows how many rules and curses are in play right now (for example, a yellow "3"). The badge pops when a new rule starts.
- Right: **Add player** button with a person-plus icon.

### 5.4 Rules & curses sheet

Opens from the Rules button. It slides up from the bottom over the card screen.

- Title: "Rules & curses in play."
- One row for each active rule or curse:
  - The full rule text (with player names).
  - The time left: "8 more cards," "Ends after this card," "Until this round ends," or "Until the end of the game."
  - An × to end the rule early ("End this rule now").
- Rules leave the list on their own when they expire.
- Empty state: "No rules or curses yet. When a card starts one, it shows up here."
- Close with the ×, a tap on the backdrop, or a swipe down. The card under the sheet must not advance.

### 5.5 Add player sheet

Opens from the Add player button. Same slide-up style as the Rules sheet.

- Title: "Add a player."
- A name field (20 characters max) and a + button. It shakes on an empty or duplicate name.
- A confirmation line after an add: "Ana is in! They'll show up in the next cards."
- The current players as small chips, and a counter ("4/10").
- At 10 players, the field turns off and shows "Max players reached."

### 5.6 Round transition

When a new round starts, a full-screen moment shows for about 1.6 seconds:
- "Next up"
- "Round 2 — Crazy" (or "Round 3 — Welcome to Hell"), in the new round's color.
- Papa reacts to the round (for example, Papa looks more mischievous each round).

### 5.7 Game over

- Confetti in the brand colors.
- Papa with a trophy (this replaces the current trophy emoji).
- "Game Over!" and "Hope you had a blast!"
- A stat: "52 cards played."
- Buttons: **Play Again** (back to Home) and **New Players** (back to the Players screen).

## 6. Card formats

The game has these card formats. Group them into 4 to 6 color families so the badge colors are easy to learn.

| Format | Example card |
|---|---|
| Rule | "New rule for 10 cards: start every sentence with 'Respectfully.' Each mistake = 1 sip." |
| Curse | "Frog curse: Ana says 'ribbit' before every sentence for 10 cards. Each miss = drink 1." |
| Pair | "Ben, pick a drinking buddy. When one of you drinks, both drink. Lasts 10 cards." |
| Most likely to | "Who is most likely to cry at an animated movie on a plane? Point on 3. Most points drinks 2." |
| Vote | "Who here would be the worst on a road trip? Vote on 3. Winner drinks 3 and picks the music." |
| Confession | "Cam, tell us one lie you told in a job interview. Answer or drink 2." |
| Hot seat | "Dee is in the hot seat. Everyone asks one yes-or-no question. Each skip = drink 1." |
| Categories | "Categories: first-date red flags. Ana starts. Freeze or repeat = drink 2." |
| Double or nothing | "Ben, drink 2 now, or answer any question Cam asks." |
| Give out | "Dee, give out 5 sips. Explain each one." |
| Ranking | "Ana, rank everyone by who would survive a horror movie. Last place drinks 2." |
| Group | "Everyone with more than 1,000 unread emails drinks 1." |
| Would you rather | "Would you rather be famous for one terrible viral video or never be known at all? Minority drinks 2." |
| Host intro | "Ben, greet each player like a talk-show host who knows too much. Each greeted player drinks 1." |

Rules, curses, and pairs are the cards that go into the Rules sheet. They are the most important cards in the game.

## 7. Test the design with these cases

- The longest card: 25 words with two player names.
- The longest name: 20 characters (for example, "Alexandria-Josephine").
- 10 players in the Players list and in the Add player sheet.
- 0 active rules, and 6 active rules (the sheet must scroll).
- Round 3 colors on the card screen and in the Rules sheet.
- iPhone SE (small screen) and iPhone 17 Pro Max (large screen).

## 8. Do not include

- Thumbs up/down or other feedback buttons. The app collects no data.
- Loading screens for AI card generation. AI cards are off.
- A light mode.

## 9. Deliverables

1. All screens in section 5, including the empty and full states.
2. The card flip and the round transition as motion specs (timing and easing).
3. A small design system: colors (with the round and format colors), type scale, spacing, corner radius, and the bottom-sheet component.
4. Papa the frog: 4 poses (home, Round 2, Round 3, game over).
