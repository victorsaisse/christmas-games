"use client";

// Big screen. Open on the TV / laptop everyone can see.
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import QRCode from "qrcode";
import { api } from "../../../convex/_generated/api";

export default function Tv() {
  const state = useQuery(api.game.state);
  const [qr, setQr] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    const u = window.location.origin;
    setUrl(u);
    QRCode.toDataURL(u, { width: 320, margin: 1 }).then(setQr);
  }, []);

  if (!state) return <main className="wide">Loading…</main>;
  const q = state.question;

  return (
    <main className="wide">
      <h1>🎄 Christmas Games</h1>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="card" style={{ flex: 2 }}>
          {q ? (
            <>
              <p className="muted">Question {state.questionIndex + 1} of {state.total}</p>
              <h2 style={{ fontSize: 40 }}>{q.text}</h2>
              <p>{state.players.filter((p) => p.answered).length} / {state.players.length} answered</p>
              {q.answer && <h2 style={{ color: "var(--gold)" }}>Answer: {q.answer}</h2>}
            </>
          ) : (
            <h2 style={{ fontSize: 40 }}>Final scores</h2>
          )}
        </div>
        <div className="card" style={{ flex: 1, textAlign: "center" }}>
          {qr && <img src={qr} alt="Join QR code" width={240} height={240} />}
          <p>{url}</p>
        </div>
      </div>
      <div className="card grid">
        {state.players.map((p) => (
          <div key={p.id} className="row">
            <span><span className={`dot ${p.online ? "on" : ""}`} />{p.name} {p.answered && !q?.answer ? "✅" : ""}</span>
            <strong>{p.score}</strong>
          </div>
        ))}
        {state.players.length === 0 && <p className="muted">Scan the QR code to join.</p>}
      </div>
    </main>
  );
}
