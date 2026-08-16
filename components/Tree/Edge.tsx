import { buildBranchPath, seededRand } from "@/lib/layout";

interface EdgeProps {
  id: string;
  parent: { x: number; y: number };
  child: { x: number; y: number };
  depth: number;
}

export function Edge({ id, parent, child, depth }: EdgeProps) {
  const rng = seededRand(id + ":edge");
  const d = buildBranchPath(parent, child, rng);
  const strokeWidth = Math.max(2.6, 9 - depth * 1.4);
  return <path className="branch node-enter" d={d} strokeWidth={strokeWidth} />;
}
