export type NodeId = string;

export type Phase = "grow" | "prune";

export type PromotionReason = "outgrew_siblings" | "manual";

export interface Lineage {
  /** the root id of the tree this node grew from */
  originParentTreeId: NodeId;
  /** the specific parent node it forked from */
  originNodeId: NodeId;
  reason: PromotionReason;
  /** ISO date */
  promotedAt: string;
}

export interface TreeNode {
  id: NodeId;
  text: string;
  done: boolean;
  /** "do-able" leaf, ready to act on now */
  actionable: boolean;
  /** per-node state, not global. Reserved for a future growth/pruning mode toggle. */
  phase: Phase;
  children: TreeNode[];

  /**
   * A promoted node is the SAME node, shown as its own tree — never model a
   * spun-off tree as a separate entity, it's a display flag.
   */
  isPromoted: boolean;

  /** Only populated once isPromoted becomes true. Captured at promotion time — unrecoverable later. */
  lineage?: Lineage;

  /** theme tag ids assigned to this node (additive to the base schema, kept from the previous pass) */
  tags: NodeId[];
}

export type Season = "spring" | "summer" | "autumn";
export type PotStyle = "clay" | "ceramic";

export interface Tag {
  id: NodeId;
  name: string;
  color: string;
}

export interface Cosmetics {
  pot: PotStyle;
  season: Season;
}

export const CURRENT_SCHEMA_VERSION = 1;

export interface GardenState {
  /** schema version, for migrating old localStorage data instead of breaking it */
  version: number;
  /** the currently focused tree's root */
  rootId: NodeId;
  /**
   * Supports multiple trees (the garden) later. For now there is exactly one
   * entry — trees[rootId] — but keeping the map means a future garden view
   * is a display concern, not a schema change.
   */
  trees: Record<NodeId, TreeNode>;

  /** additive to the base schema, kept from the previous pass */
  tags: Tag[];
  cosmetics: Cosmetics;
}
