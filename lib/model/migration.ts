import { CURRENT_SCHEMA_VERSION, Cosmetics, GardenState, Tag, TreeNode } from "./types";
import { defaultCosmetics } from "./operations";

/** Loosely-typed shapes of data written by earlier versions of the app. */
interface LegacyNodeV0 {
  id: string;
  text: string;
  done?: boolean;
  actionable?: boolean;
  tags?: string[];
  children?: LegacyNodeV0[];
}

interface LegacyBonsaiBlob {
  root: LegacyNodeV0 | null;
  tags?: Tag[];
  cosmetics?: Partial<Cosmetics>;
}

function fixLegacyNode(n: LegacyNodeV0): TreeNode {
  return {
    id: n.id,
    text: n.text ?? "",
    done: !!n.done,
    actionable: !!n.actionable,
    phase: "grow",
    isPromoted: false,
    tags: n.tags ?? [],
    children: (n.children ?? []).map(fixLegacyNode),
  };
}

/** From the bonsai-pass shape: { root, tags, cosmetics } (key untangly.bonsai.v1). */
export function migrateBonsaiBlob(blob: LegacyBonsaiBlob): GardenState | null {
  if (!blob.root) return null;
  const root = fixLegacyNode(blob.root);
  return {
    version: CURRENT_SCHEMA_VERSION,
    rootId: root.id,
    trees: { [root.id]: root },
    tags: blob.tags ?? [],
    cosmetics: { ...defaultCosmetics(), ...(blob.cosmetics ?? {}) },
  };
}

/** From the original flat-list-tree pass: the root node stored directly (key untangle.tree.v1). */
export function migrateRawNode(raw: LegacyNodeV0): GardenState | null {
  if (!raw || !raw.id) return null;
  const root = fixLegacyNode(raw);
  return {
    version: CURRENT_SCHEMA_VERSION,
    rootId: root.id,
    trees: { [root.id]: root },
    tags: [],
    cosmetics: defaultCosmetics(),
  };
}

/** Fills in any fields a future schema bump might add, without touching what's already there. */
export function ensureCurrentShape(state: GardenState): GardenState {
  if (state.version >= CURRENT_SCHEMA_VERSION && state.tags && state.cosmetics) return state;
  return {
    ...state,
    version: CURRENT_SCHEMA_VERSION,
    tags: state.tags ?? [],
    cosmetics: { ...defaultCosmetics(), ...(state.cosmetics ?? {}) },
  };
}
