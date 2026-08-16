/** A small bark knot where branches fork — smooths the joint and catches a little light. */
export function JointVisual() {
  return (
    <g>
      <circle cx={0} cy={0} r={4} fill="var(--bark)" />
      <path d="M -2.6 -1.6 Q 0 -3.4 2.6 -1.6" stroke="var(--bark-light)" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.7} />
      <circle cx={0} cy={0} r={13} fill="transparent" />
    </g>
  );
}
