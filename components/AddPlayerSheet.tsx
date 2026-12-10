"use client";

import { useGame } from "@/lib/game-context";
import { MAX_PLAYERS } from "@game-core/game-reducer";
import { useRef, useState } from "react";
import BottomSheet from "./BottomSheet";

/** Adds a player during a game. The new player appears in the cards still to come. */
export default function AddPlayerSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [name, setName] = useState("");
  const [shake, setShake] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const atMax = state.players.length >= MAX_PLAYERS;

  function reject() {
    setShake(true);
    setTimeout(() => setShake(false), 400);
    inputRef.current?.focus();
  }

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed || atMax) return reject();
    const duplicate = state.players.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) return reject();

    dispatch({ type: "ADD_PLAYER", payload: { name: trimmed } });
    setAdded(trimmed);
    setName("");
    inputRef.current?.focus();
  }

  return (
    <BottomSheet title="Add a player" onClose={onClose}>
      <div className="flex items-center gap-2 pb-3">
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setAdded(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={atMax ? "Max players reached" : "Enter a name…"}
          disabled={atMax}
          maxLength={20}
          autoFocus
          aria-label="New player name"
          className={`flex-1 rounded-xl border border-zinc-700 bg-zinc-800/70 px-4 py-3 text-base text-white placeholder-zinc-500 outline-none transition-colors focus:border-fuchsia-600 focus:ring-2 focus:ring-fuchsia-600/30 disabled:opacity-40${shake ? " animate-shake" : ""}`}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!name.trim() || atMax}
          aria-label="Add player"
          style={!name.trim() || atMax ? {} : { background: "linear-gradient(135deg, #c026d3, #7c3aed)" }}
          className="h-12 w-12 flex-shrink-0 rounded-xl text-xl font-bold text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          +
        </button>
      </div>

      <p className="pb-3 text-sm text-zinc-400" aria-live="polite">
        {added
          ? `${added} is in! They'll show up in the next cards.`
          : `${state.players.length}/${MAX_PLAYERS} players`}
      </p>

      <ul className="flex flex-wrap gap-2 pb-3">
        {state.players.map((p) => (
          <li key={p.id} className="rounded-full bg-zinc-800 px-3 py-1.5 text-sm font-semibold text-zinc-200">
            {p.name}
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
