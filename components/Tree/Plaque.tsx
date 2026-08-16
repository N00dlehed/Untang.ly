import { wrapText } from "./wrapText";

export function Plaque({ text }: { text: string }) {
  const boxW = 208;
  const padTop = 34;
  const lines = wrapText(text || "Tap to name your goal", boxW - 32, "600 14px Georgia, serif").slice(0, 3);
  const lineH = 19;
  const boxH = 30 + lines.length * lineH + 10;

  return (
    <g className="plaque">
      <rect className="plaque-bg" x={-boxW / 2} y={padTop} width={boxW} height={boxH} rx={12} />
      <text className="plaque-kicker" x={0} y={padTop + 17} textAnchor="middle">
        the goal
      </text>
      {lines.map((line, i) => (
        <text key={i} className="plaque-line" x={0} y={padTop + 34 + i * lineH} textAnchor="middle">
          {line}
        </text>
      ))}
    </g>
  );
}
