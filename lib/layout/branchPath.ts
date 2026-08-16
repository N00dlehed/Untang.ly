interface Point {
  x: number;
  y: number;
}

/** A quadratic bezier from parent to child, bowed sideways by a seeded random amount so branches read as organic rather than ruled. */
export function buildBranchPath(parent: Point, child: Point, rng: () => number): string {
  const dx = child.x - parent.x;
  const dy = child.y - parent.y;
  const mx = parent.x + dx * 0.5;
  const my = parent.y + dy * 0.5;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const bow = (rng() * 2 - 1) * Math.min(26, len * 0.32);
  const cx1 = mx + nx * bow;
  const cy1 = my + ny * bow;
  return `M ${parent.x} ${parent.y} Q ${cx1} ${cy1} ${child.x} ${child.y}`;
}
