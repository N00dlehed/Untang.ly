import { buildBranchPath, seededRand } from "@/lib/layout";

interface EdgeProps {
  id: string;
  parent: { x: number; y: number };
  child: { x: number; y: number };
  depth: number;
}

/**
 * One branch, drawn as three offset strokes over the same bezier so the bark
 * reads with dimension: a shadowed underside, the mid-tone body, and a thin
 * catch-light along the upper edge.
 */
export function Edge({ id, parent, child, depth }: EdgeProps) {
  const rng = seededRand(id + ":edge");
  const d = buildBranchPath(parent, child, rng);
  const strokeWidth = Math.max(2.8, 10.5 - depth * 1.7);
  return (
    <g className="node-enter">
      <path
        className="branch"
        d={d}
        strokeWidth={strokeWidth + 1.4}
        stroke="var(--bark-dark)"
        opacity={0.45}
        transform="translate(0.9, 1.1)"
      />
      <path className="branch" d={d} strokeWidth={strokeWidth} stroke="var(--bark)" />
      <path
        className="branch"
        d={d}
        strokeWidth={Math.max(1, strokeWidth * 0.32)}
        stroke="var(--bark-light)"
        opacity={0.6}
        transform="translate(-0.6, -0.8)"
      />
    </g>
  );
}
