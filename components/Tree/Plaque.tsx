import { wrapText } from "./wrapText";

/** The goal's nameplate — a small card set below the pot, like a label beside a bonsai on display. */
export function Plaque({ text }: { text: string }) {
  const boxW = 200;
  const padTop = 96;
  const lines = wrapText(text || "Tap to name your goal", boxW - 32, "600 14px Georgia, serif").slice(0, 3);
  const lineH = 18;
  const boxH = 26 + lines.length * lineH + 12;

  return (
    <g className="plaque">
      <rect className="plaque-bg" x={-boxW / 2} y={padTop} width={boxW} height={boxH} rx={14} />
      <text className="plaque-kicker" x={0} y={padTop + 17} textAnchor="middle">
        the goal
      </text>
      {lines.map((line, i) => (
        <text key={i} className="plaque-line" x={0} y={padTop + 33 + i * lineH} textAnchor="middle">
          {line}
        </text>
      ))}
    </g>
  );
}
