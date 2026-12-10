# Claude Design prompt — Imposter screens

| Item | Value |
|---|---|
| Documentation standard | ASD-STE100 |
| Date | 2026-12-10 |
| Status | Ready to send |

NOTE: Copy the text below the line into Claude Design. Attach `docs/design/DesignSystem.dc.html` and `docs/design/Home.dc.html` so that the new screens match the current "Pop Glam" system.

---

Design the iPhone screens for **Imposter**, the second game in **Hoppy Hour**. Hoppy Hour is an adults-only (18+) party app with a game menu. The mascot is Papa, a cheeky cartoon frog. Use the attached design system for type, spacing, radius, and components. Give Imposter its own **red theme**. Keep the near-black background.

## 1. The game

1. The group enters the number of players (3 to 20) and the number of imposters. The app suggests 1 imposter for 3–6 players, 2 for 7–10, and 3 for 11 or more. The host can change it.
2. All players get the same secret word. The imposters get no word. A setting ("Show category", off by default) shows the category on every card as a hint.
3. One phone goes around the circle. Players have numbers, not names. Player 1 looks first.
4. Each player uses two taps. Tap 1 flips a cover to show the word, or "You are the imposter. Try to blend in." Tap 2 flips back to the cover for the next player.
5. When all players have looked, the group asks questions and votes out loud.
6. A player taps "Reveal the imposter." The app shows the imposter player numbers and the word.

## 2. Screens

| # | Screen | Contents |
|---|---|---|
| 1 | Home tile | Update the locked Imposter tile to an active tile: "Imposter", "One of you is faking it.", "3–20 players". Use the red accent. |
| 2 | Setup | Back button. Title. "How to play" in 5 short steps. Players stepper (− 4 +). Imposters stepper with "Suggested for this group". "Show category" switch. Button "Deal the words" in thumb reach. |
| 3 | Cover | "Pass the phone to", "Player 3" (very large), "Only Player 3 looks. Everyone else, eyes off the screen.", "Tap to see your word". Header: close, "Player 3 of 6". |
| 4 | Word face | "Your secret word", the word (very large), a "Category: Food" chip (only when the setting is on), "Don't say it out loud. Somebody here doesn't know it.", "Tap to hide it, then pass the phone". |
| 5 | Imposter face | "Shhh…", "You are the imposter.", the same category chip (only when the setting is on), "Try to blend in. Listen for clues and work out the word.", same tap hint. |
| 6 | Discuss | Papa. "Everyone has looked." "Player 2 asks the first question." Short instructions. Button "Reveal the imposter". |
| 7 | Reveal | "The imposter was" + "Player 4" (or "The imposters were" + 2–3 player numbers). "The word was" + the word. A one-line drink rule. Buttons "New word" and "Change players". |

## 3. Rules for the design

1. **The word face and the imposter face must look the same from across the room.** Use the same color, the same layout, and the same size of text block. Only the words change. If the faces look different, the players can see who the imposter is.
2. The cover must look different from both faces. Then the holder knows that the screen is safe to pass.
3. Make the player number and the word readable at arm's length (40 pt or larger).
4. Make every tap target 44 × 44 pt or larger. Put the main buttons in the bottom half of the screen.
5. Dark theme only. Respect the safe areas. Support Dynamic Type, VoiceOver, and Reduce Motion.
6. Keep the red different from the danger red that the app uses for destructive actions.

## 4. Test the design with these cases

- The longest word: "Wedding photographer".
- 20 players ("Player 20 of 20").
- 3 imposters on the Reveal screen.
- The category chip on and off, on both faces.
- iPhone SE (small screen) and iPhone 17 Pro Max (large screen).

## 5. Deliverables

1. Screens 1 to 7.
2. The two-tap flip as a motion spec (timing and easing). The content must change while the card is edge-on.
3. The red theme tokens. Use these names: `main`, `soft`, `deep`, `surface`, `line`, `onMain`.
4. (Optional) A new Papa pose for Imposter, for example Papa in sunglasses and a trench coat.

## 6. Do not include

- Player name entry. Players are numbers.
- An in-app vote.
- Feedback buttons, accounts, or anything that collects data.
