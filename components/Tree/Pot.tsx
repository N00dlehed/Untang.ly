import { PotStyle } from "@/lib/model";

/**
 * The grounded base of the composition: a wide, shallow bonsai pot, the soil
 * with moss and a couple of stones, and the tapered trunk rising to the
 * layout origin at (0,0) where the branches take over. Pure decoration —
 * everything here lives below the layout's coordinate space.
 */
export function Pot({ style }: { style: PotStyle }) {
  return (
    <g>
      <defs>
        <linearGradient id="glazeTeal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6f9e94" />
          <stop offset="55%" stopColor="#527d73" />
          <stop offset="100%" stopColor="#3a5e57" />
        </linearGradient>
        <linearGradient id="clayWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c08155" />
          <stop offset="55%" stopColor="#a5643c" />
          <stop offset="100%" stopColor="#84492a" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx={0} cy={82} rx={80} ry={8} fill="rgba(58,48,32,0.16)" />

      {/* pot body */}
      {style === "ceramic" ? (
        <g>
          <path d="M -64 30 C -62 50 -56 66 -46 74 L 46 74 C 56 66 62 50 64 30 Z" fill="url(#glazeTeal)" />
          {/* darker glaze pooling under the lip */}
          <path d="M -62 35 C -36 42 36 42 62 35" stroke="#31524b" strokeWidth={3.4} fill="none" opacity={0.5} />
          {/* sheen */}
          <path d="M -50 42 C -52 53 -48 62 -42 68" stroke="rgba(255,255,246,0.30)" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <ellipse cx={-38} cy={38} rx={5} ry={2.2} fill="rgba(255,255,246,0.22)" />
          {/* feet */}
          <path d="M -40 74 L -28 74 L -30 80 L -38 80 Z" fill="#31524b" />
          <path d="M 28 74 L 40 74 L 38 80 L 30 80 Z" fill="#31524b" />
          {/* rim */}
          <ellipse cx={0} cy={30} rx={66} ry={10} fill="#4e7a70" />
          <ellipse cx={0} cy={30} rx={57} ry={7.4} fill="#2e4c45" />
        </g>
      ) : (
        <g>
          <path d="M -64 30 C -62 50 -56 66 -46 74 L 46 74 C 56 66 62 50 64 30 Z" fill="url(#clayWarm)" />
          {/* soft matte side-light */}
          <path d="M -50 42 C -52 53 -48 62 -42 68" stroke="rgba(255,238,214,0.24)" strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* thrown-clay banding */}
          <path d="M -60 44 C -34 50 34 50 60 44" stroke="#7c4326" strokeWidth={1.6} fill="none" opacity={0.4} />
          <path d="M -55 56 C -32 61 32 61 55 56" stroke="#7c4326" strokeWidth={1.4} fill="none" opacity={0.3} />
          {/* feet */}
          <path d="M -40 74 L -28 74 L -30 80 L -38 80 Z" fill="#6f3b20" />
          <path d="M 28 74 L 40 74 L 38 80 L 30 80 Z" fill="#6f3b20" />
          {/* rim */}
          <ellipse cx={0} cy={30} rx={66} ry={10} fill="#b5754a" />
          <ellipse cx={0} cy={30} rx={57} ry={7.4} fill="#6e3d22" />
        </g>
      )}

      {/* soil */}
      <ellipse cx={0} cy={30.5} rx={53} ry={6.4} fill="#3d2c1c" />
      <ellipse cx={-8} cy={29.6} rx={40} ry={4.6} fill="#4c3826" />

      {/* trunk — tapered, with a gentle lean; top meets the branch origin */}
      <path
        d="M -15 36 C -12 24 -9 13 -4 -2 L 4 -2 C 8 13 12 23 16 36 C 8 39.5 -8 39.5 -15 36 Z"
        fill="var(--bark)"
      />
      {/* shaded right flank */}
      <path
        d="M 4 -2 C 8 13 12 23 16 36 C 12.5 37.6 8.5 38.6 4.5 39 C 5 24 3.5 12 0.8 -2 Z"
        fill="var(--bark-dark)"
        opacity={0.5}
      />
      {/* lit left edge */}
      <path
        d="M -12 33 C -10 23 -7.5 13 -3.6 0.5"
        stroke="var(--bark-light)"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* bark grain */}
      <path d="M -6 30 C -5 21 -3.5 12 -1 2" stroke="var(--bark-dark)" strokeWidth={1} fill="none" opacity={0.28} />
      <path d="M 3 32 C 3.5 22 3 13 1.5 4" stroke="var(--bark-dark)" strokeWidth={1} fill="none" opacity={0.2} />

      {/* moss mounds at the base */}
      <ellipse cx={-26} cy={29} rx={13} ry={5} fill="#5a7d4a" />
      <ellipse cx={-10} cy={31} rx={16} ry={5.8} fill="#6d9159" />
      <ellipse cx={14} cy={30} rx={11} ry={4.6} fill="#4e7040" />
      <ellipse cx={-14} cy={29} rx={5} ry={2.2} fill="#83a56c" opacity={0.85} />
      <ellipse cx={10} cy={28.6} rx={4} ry={1.8} fill="#5f854e" opacity={0.9} />

      {/* stones */}
      <ellipse cx={38} cy={28.5} rx={6.4} ry={4} fill="#a29a89" />
      <path d="M 33.5 27 Q 38 24.6 42.5 27" stroke="#c4bcab" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <ellipse cx={29} cy={30.5} rx={4} ry={2.6} fill="#8b8371" />
    </g>
  );
}
