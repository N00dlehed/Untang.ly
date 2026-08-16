import { NodeId, TreeNode, visibleChildren } from "../model";
import { seededRand } from "./random";

/**
 * Total angle (degrees) a node distributes among its own children, centered
 * on the node's own direction. Spec range: roughly 50-70° total.
 */
export const SIBLING_SPREAD_DEG = 62;

/**
 * Hard clamp on every branch's absolute angle from straight up. Keeps the
 * canopy inside an upward-facing fan no matter how offsets compound down
 * the generations — nothing ever reaches horizontal (90°), let alone below.
 */
export const MAX_ABS_ANGLE_DEG = 76;

/** Each generation's branch length relative to its parent's. Spec range: ~65-75%. */
export const LENGTH_DECAY = 0.72;

/** Length of the root's direct (depth-1) branches, in world units. */
export const BASE_LENGTH = 132;

/** Small per-branch angle perturbation layered on top of the deterministic slice math, for an organic (non-mechanical) look. */
export const JITTER_DEG = 5;

/** Caps jitter to this fraction of a child's own angular slice, so it can never overwhelm the gap that keeps narrow, deeply-nested siblings from crossing. */
export const JITTER_SLICE_FRACTION = 0.25;

/**
 * Floor on each child's angular slice. A deeply-nested subtree can inherit
 * a very narrow budget from its parent's proportional allocation; without a
 * floor, a couple of light (low-weight) siblings squeezed into that budget
 * would sit only a few degrees apart. Bounded by SIBLING_SPREAD_DEG below,
 * so it can only relax the inherited-budget containment, never exceed the
 * global cap.
 */
export const MIN_SLICE_DEG = 12;

const DEG2RAD = Math.PI / 180;

export interface LayoutPos {
  x: number;
  y: number;
  /** absolute angle from straight up, in degrees — positive leans right */
  angle: number;
  /** length of the branch that reaches this node from its parent */
  length: number;
  depth: number;
  isLeaf: boolean;
  parentId: NodeId | null;
  node: TreeNode;
}

export type Layout = Map<NodeId, LayoutPos>;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** A subtree's weight is its visible leaf count — proportional angular allocation gives a 5-leaf branch roughly 5x the slice of a 1-leaf branch. */
function computeWeights(node: TreeNode, weights: Map<NodeId, number>): number {
  const kids = visibleChildren(node);
  if (kids.length === 0) {
    weights.set(node.id, 1);
    return 1;
  }
  let total = 0;
  for (const kid of kids) total += computeWeights(kid, weights);
  weights.set(node.id, total);
  return total;
}

/**
 * Upward-cone tree layout: every node's position is its parent's position
 * plus a branch of decaying length pointing in a direction derived from the
 * parent's own direction (never from a shared origin like a radial/sunburst
 * layout — this is a true procedural branching walk, so a real bonsai's
 * "each branch grows out of the last" reads correctly).
 *
 * Overlap is controlled the tidy-tree way: a node divides the angular
 * window it was given by ITS parent among its own children, proportional to
 * each child's subtree weight — so siblings never share a slice, and a
 * child inherits its slice width as the budget for its own children,
 * narrowing the deeper (and lighter) a branch gets. Combined with length
 * decay and the absolute vertical clamp, this keeps the canopy contained
 * without ever sliding branches sideways along a baseline.
 *
 * Geometry is pure and organic-jitter-free at its core (see JITTER_DEG for
 * the one deliberate exception) — bezier bow and leaf rotation are layered
 * on afterward at render time, not here.
 */
export function computeLayout(root: TreeNode): Layout {
  const weights = new Map<NodeId, number>();
  computeWeights(root, weights);

  const out: Layout = new Map();

  function place(
    node: TreeNode,
    originX: number,
    originY: number,
    myAngle: number,
    myLength: number,
    inheritedBudgetDeg: number,
    depth: number,
    childLength: number,
    parentId: NodeId | null
  ) {
    const rad = myAngle * DEG2RAD;
    const x = originX + myLength * Math.sin(rad);
    const y = originY - myLength * Math.cos(rad);
    const kids = visibleChildren(node);
    const isLeaf = kids.length === 0;

    out.set(node.id, { x, y, angle: myAngle, length: myLength, depth, isLeaf, parentId, node });

    if (isLeaf) return;

    const naturalSpread = Math.min(SIBLING_SPREAD_DEG, inheritedBudgetDeg);
    const spread = Math.min(SIBLING_SPREAD_DEG, Math.max(naturalSpread, MIN_SLICE_DEG * kids.length));
    const total = kids.reduce((sum, k) => sum + weights.get(k.id)!, 0);
    const jitterRng = seededRand(node.id + ":branch-jitter");

    let cursor = -spread / 2;
    for (const kid of kids) {
      const slice = spread * (weights.get(kid.id)! / total);
      // Bounded to a fraction of this child's own slice: two adjacent slices'
      // jitter can together eat at most half their guaranteed gap, so
      // siblings can never cross order and overlap, even when a deeply
      // nested subtree has inherited a narrow budget.
      const jitterAmt = Math.min(JITTER_DEG, slice * JITTER_SLICE_FRACTION);
      const jitter = (jitterRng() * 2 - 1) * jitterAmt;
      const childRelAngle = cursor + slice / 2 + jitter;
      cursor += slice;
      const childAbsAngle = clamp(myAngle + childRelAngle, -MAX_ABS_ANGLE_DEG, MAX_ABS_ANGLE_DEG);
      place(kid, x, y, childAbsAngle, childLength, slice, depth + 1, childLength * LENGTH_DECAY, node.id);
    }
  }

  place(root, 0, 0, 0, 0, SIBLING_SPREAD_DEG, 0, BASE_LENGTH, null);
  return out;
}
