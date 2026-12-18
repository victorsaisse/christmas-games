"use client";

// Host remote. Keep it on your phone. Add a password before a real party.
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function Host() {
  const state = useQuery(api.game.state);
  const reveal = useMutation(api.game.reveal);
  const next = useMutation(api.game.next);
  const reset = useMutation(api.game.reset);

  if (!state) return <main>Loading…</main>;

  return (
    <main>
      <h1>Host</h1>
      <div className="card grid">
        <p>
          {state.question ? `Q${state.questionIndex + 1}: ${state.question.text}` : "Game over"}
          <br />
          <span className="muted">{state.players.filter((p) => p.answered).length} / {state.players.length} answered</span>
        </p>
        <button onClick={() => reveal()} disabled={!state.question || state.revealed}>Reveal answer</button>
        <button onClick={() => next()} disabled={!state.question}>Next question</button>
        <button onClick={() => confirm("Wipe players and scores?") && reset()} style={{ background: "#444" }}>Reset game</button>
      </div>
    </main>
  );
}
