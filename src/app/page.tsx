"use client";

// Phone screen. Guests land here from the QR code.
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { getToken } from "@/lib/token";

export default function Phone() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(getToken()), []);

  const me = useQuery(api.game.me, token ? { token } : "skip");
  const state = useQuery(api.game.state);
  const join = useMutation(api.game.join);
  const answer = useMutation(api.game.answer);
  const heartbeat = useMutation(api.game.heartbeat);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!token) return;
    heartbeat({ token });
    const id = setInterval(() => heartbeat({ token }), 10_000);
    return () => clearInterval(id);
  }, [token, heartbeat]);

  if (!token || me === undefined || state === undefined) return <main>Loading…</main>;

  if (me === null) {
    return (
      <main>
        <h1>🎄 Christmas Games</h1>
        <form
          className="grid"
          onSubmit={(e) => {
            e.preventDefault();
            join({ token, name });
          }}
        >
          <input placeholder="Your name (e.g. John Doe)" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <button disabled={!name.trim()}>Join</button>
        </form>
      </main>
    );
  }

  const q = state.question;
  return (
    <main>
      <div className="row">
        <strong>{me.name}</strong>
        <span>{me.score} pts</span>
      </div>
      {q ? (
        <div className="card grid">
          <h2>{q.text}</h2>
          {q.choices.map((c) => (
            <button
              key={c}
              className={[me.choice === c && "picked", q.answer === c && "right"].filter(Boolean).join(" ")}
              disabled={state.revealed}
              onClick={() => answer({ token, choice: c })}
            >
              {c}
            </button>
          ))}
          {state.revealed && <p>{me.choice === q.answer ? "Correct! +1" : `Answer: ${q.answer}`}</p>}
        </div>
      ) : (
        <div className="card">That's all! Look at the TV for the final scores.</div>
      )}
    </main>
  );
}
