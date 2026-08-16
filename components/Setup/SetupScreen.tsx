"use client";

import { useState } from "react";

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
      <svg className="sprout" viewBox="0 0 64 64">
        <path d="M32 58 V30" stroke="#6b4a34" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M32 34 C 18 34 14 22 14 14 C 26 14 32 22 32 34 Z" fill="#7fa864" />
        <path d="M32 28 C 46 28 50 16 50 8 C 38 8 32 16 32 28 Z" fill="#5f8a52" />
      </svg>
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
