"use client";

import { useGame } from "@/lib/game-context";
import { cardsRemaining } from "@game-core/rule-tracker";
import { ActiveRule } from "@game-core/types";
import BottomSheet from "./BottomSheet";

function durationLabel(rule: ActiveRule, currentIndex: number): string {
  switch (rule.duration.kind) {
    case "game":
      return "Until the end of the game";
    case "round":
      return "Until this round ends";
    case "cards": {
      const left = cardsRemaining(rule, currentIndex) ?? 0;
      if (left === 0) return "Ends after this card";
      return `${left} more card${left === 1 ? "" : "s"}`;
    }
  }
}

/** Lists the rules and curses still in effect. Players can end one early. */
export default function RulesSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const rules = state.activeRules;

  return (
    <BottomSheet title="Rules & curses in play" onClose={onClose}>
      {rules.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">
          No rules or curses yet. When a card starts one, it shows up here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2 pb-2">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className="flex items-start gap-3 rounded-2xl px-4 py-3"
              style={{ background: "#1e1e28" }}
            >
              <div className="flex-1">
                <p className="text-base font-semibold leading-snug text-white">{rule.text}</p>
                <p className="mt-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "#eab308" }}>
                  {durationLabel(rule, state.currentCardIndex)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dispatch({ type: "REMOVE_RULE", payload: { id: rule.id } })}
                aria-label="End this rule now"
                title="End this rule now"
                className="-mr-2 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200 active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
