import { PotStyle } from "@/lib/model";

export function Pot({ style }: { style: PotStyle }) {
  return (
    <g>
      <ellipse cx={0} cy={96} rx={62} ry={10} fill="rgba(44,38,30,0.14)" />
      {style === "ceramic" ? (
        <>
          <path d="M -50 14 Q 0 26 50 14 L 40 82 Q 0 92 -40 82 Z" fill="#5f8f8a" />
          <path d="M -50 14 Q 0 26 50 14 L 46 30 Q 0 40 -46 30 Z" fill="#3f6763" />
          <ellipse cx={0} cy={14} rx={50} ry={8} fill="#78a6a1" />
        </>
      ) : (
        <>
          <path d="M -55 14 L 55 14 L 43 84 Q 0 92 -43 84 Z" fill="#a85f3d" />
          <ellipse cx={0} cy={14} rx={55} ry={8} fill="#c17c52" />
          <path d="M -55 14 L 55 14 L 52 22 L -52 22 Z" fill="#8f4f30" />
        </>
      )}
      <path d="M 0 14 Q -4 6 0 0 Q 4 6 0 14" stroke="var(--bark-hi)" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
}
