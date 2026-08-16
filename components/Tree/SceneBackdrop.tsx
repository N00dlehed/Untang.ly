/**
 * A soft round "moon window" that holds the composition, with faint hills
 * misting through it. Sits behind everything, pans and zooms with the tree,
 * and stays deliberately low-contrast so the bonsai remains the hero.
 */
export function SceneBackdrop() {
  return (
    <g>
      <defs>
        <radialGradient id="windowGlow" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="rgba(255,253,242,0.75)" />
          <stop offset="62%" stopColor="rgba(250,246,228,0.38)" />
          <stop offset="100%" stopColor="rgba(244,238,216,0)" />
        </radialGradient>
        <clipPath id="windowClip">
          <circle cx={0} cy={-150} r={262} />
        </clipPath>
      </defs>

      <circle cx={0} cy={-150} r={262} fill="url(#windowGlow)" />

      <g clipPath="url(#windowClip)">
        {/* distant misted hills */}
        <path
          d="M -270 30 C -180 -60 -110 -30 -30 -66 C 60 -104 150 -40 270 -70 L 270 120 L -270 120 Z"
          fill="#9db184"
          opacity={0.14}
        />
        <path
          d="M -270 60 C -160 0 -80 24 20 -8 C 120 -40 200 4 270 -14 L 270 130 L -270 130 Z"
          fill="#8aa47e"
          opacity={0.1}
        />
        {/* low haze pooling at the ground */}
        <ellipse cx={0} cy={80} rx={250} ry={54} fill="rgba(240,236,218,0.5)" />
      </g>

      {/* window ring */}
      <circle cx={0} cy={-150} r={262} fill="none" stroke="#c6b992" strokeWidth={1.6} opacity={0.55} />
      <circle cx={0} cy={-150} r={268} fill="none" stroke="#c6b992" strokeWidth={0.8} opacity={0.3} />
    </g>
  );
}
