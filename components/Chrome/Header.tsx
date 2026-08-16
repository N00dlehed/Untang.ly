import { Sprout } from "../Sprout";

export function Header({ hasRoot, onSettings }: { hasRoot: boolean; onSettings: () => void }) {
  return (
    <header>
      <Sprout className="mark" />
      <div style={{ flex: 1 }}>
        <h1>Untangly</h1>
        <span className="sub">{hasRoot ? "one knot at a time" : "plant your first goal"}</span>
      </div>
      {hasRoot && (
        <button className="icon-btn" aria-label="Settings" onClick={onSettings}>
          ⚙
        </button>
      )}
    </header>
  );
}
