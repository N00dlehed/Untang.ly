"use client";

import { useState } from "react";
import { Sprout } from "../Sprout";

interface SetupScreenProps {
  onPlant: (text: string) => void;
  pending?: boolean;
  error?: string | null;
}

export function SetupScreen({ onPlant, pending, error }: SetupScreenProps) {
  const [value, setValue] = useState("");

  function plant() {
    if (pending) return;
    const v = value.trim();
    if (!v) return;
    onPlant(v);
  }

  return (
    <div className="setup">
      <Sprout className="sprout" />
      <div className="lead">What&rsquo;s the one big thing you&rsquo;re trying to get done?</div>
      <div className="hint">Name the whole goal, not a piece of it. Everything else grows from this trunk.</div>
      <input
        className="field"
        placeholder="Get the apartment organized"
        autoComplete="off"
        autoFocus
        value={value}
        disabled={pending}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") plant();
        }}
      />
      <button className="btn btn-primary" onClick={plant} disabled={pending}>
        {pending ? "Planting…" : "Plant it"}
      </button>
      {error && <div className="hint" style={{ color: "var(--danger)" }}>{error}</div>}
    </div>
  );
}
