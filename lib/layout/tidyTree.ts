import { NodeId, TreeNode, visibleChildren } from "../model";

export const LEVEL_H = 128;
export const LEAF_W = 78;

export interface LayoutPos {
  x: number;
  y: number;
  depth: number;
  isLeaf: boolean;
  parentId: NodeId | null;
  node: TreeNode;
}

export type Layout = Map<NodeId, LayoutPos>;

interface RawPos {
  x: number;
  depth: number;
  isLeaf: boolean;
  parentId: NodeId | null;
  node: TreeNode;
}

/**
 * Tidy-tree layout by leaf-slot counting: every leaf gets its own integer
 * slot in visiting order, and every branch is centered over the min/max of
 * its children's slots. This guarantees zero overlap for any tree shape —
 * a subtree with N leaves always spans exactly N slots — without needing
 * the full Reingold-Tilford contour algorithm. Position is deterministic;
 * organic variation (branch bow, leaf rotation) is layered on at render
 * time via seededRand, not here.
 */
export function computeLayout(root: TreeNode): Layout {
  const raw = new Map<NodeId, RawPos>();
  let leafCounter = 0;

  function place(node: TreeNode, depth: number, parentId: NodeId | null) {
    const kids = visibleChildren(node);
    let x: number;
    if (kids.length === 0) {
      x = leafCounter++;
    } else {
      for (const child of kids) place(child, depth + 1, node.id);
      const xs = kids.map((c) => raw.get(c.id)!.x);
      x = (Math.min(...xs) + Math.max(...xs)) / 2;
    }
    raw.set(node.id, { x, depth, isLeaf: kids.length === 0, parentId, node });
  }
  place(root, 0, null);

  const rootRaw = raw.get(root.id)!.x;
  const out: Layout = new Map();
  raw.forEach((p, id) => {
    out.set(id, {
      x: (p.x - rootRaw) * LEAF_W,
      y: p.depth * -LEVEL_H,
      depth: p.depth,
      isLeaf: p.isLeaf,
      parentId: p.parentId,
      node: p.node,
    });
  });
  return out;
}
