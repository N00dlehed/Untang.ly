import {
  CURRENT_SCHEMA_VERSION,
  Cosmetics,
  GardenState,
  NodeId,
  PromotionReason,
  Tag,
  TreeNode,
} from "./types";

let counter = 0;
export function uid(): string {
  counter += 1;
  return Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 6);
}

export function createNode(text: string): TreeNode {
  return {
    id: uid(),
    text,
    done: false,
    actionable: false,
    phase: "grow",
    children: [],
    isPromoted: false,
    tags: [],
  };
}

export const defaultCosmetics = (): Cosmetics => ({ pot: "clay", season: "spring" });

export function createGarden(rootText: string): GardenState {
  const root = createNode(rootText);
  return {
    version: CURRENT_SCHEMA_VERSION,
    rootId: root.id,
    trees: { [root.id]: root },
    tags: [],
    cosmetics: defaultCosmetics(),
  };
}

/** Nodes still blocking their parent — done nodes are pruned out of view. */
export function visibleChildren(node: TreeNode): TreeNode[] {
  return node.children.filter((c) => !c.done);
}

export interface FoundNode {
  node: TreeNode;
  parent: TreeNode | null;
}

export function findNode(root: TreeNode, id: NodeId): FoundNode | null {
  if (root.id === id) return { node: root, parent: null };
  for (const child of root.children) {
    if (child.id === id) return { node: child, parent: root };
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

/**
 * Rebuilds the path from root to `id`, replacing the matched node with
 * `fn(node)`. Returns the same root reference if `id` isn't present, so
 * callers can cheaply detect a no-op update.
 */
export function mapTree(root: TreeNode, id: NodeId, fn: (node: TreeNode) => TreeNode): TreeNode {
  if (root.id === id) return fn(root);
  if (root.children.length === 0) return root;
  let changed = false;
  const children = root.children.map((child) => {
    const next = mapTree(child, id, fn);
    if (next !== child) changed = true;
    return next;
  });
  return changed ? { ...root, children } : root;
}

/** Removes `id` from wherever it is in the tree (itself and its subtree). */
export function removeNode(root: TreeNode, id: NodeId): TreeNode {
  let changed = false;
  const children: TreeNode[] = [];
  for (const child of root.children) {
    if (child.id === id) {
      changed = true;
      continue;
    }
    const next = removeNode(child, id);
    if (next !== child) changed = true;
    children.push(next);
  }
  return changed ? { ...root, children } : root;
}

export function addChild(root: TreeNode, parentId: NodeId, text: string): TreeNode {
  const child = createNode(text);
  return mapTree(root, parentId, (n) => ({
    ...n,
    actionable: false, // a node with a blocker of its own is a branch, not a doable action
    children: [...n.children, child],
  }));
}

export function setText(root: TreeNode, id: NodeId, text: string): TreeNode {
  return mapTree(root, id, (n) => ({ ...n, text }));
}

export function toggleActionable(root: TreeNode, id: NodeId): TreeNode {
  return mapTree(root, id, (n) => ({ ...n, actionable: !n.actionable }));
}

export function finishNode(root: TreeNode, id: NodeId): TreeNode {
  return mapTree(root, id, (n) => ({ ...n, done: true, actionable: false }));
}

export function deleteNode(root: TreeNode, id: NodeId): TreeNode {
  return removeNode(root, id);
}

export function toggleTag(root: TreeNode, id: NodeId, tagId: NodeId): TreeNode {
  return mapTree(root, id, (n) => ({
    ...n,
    tags: n.tags.includes(tagId) ? n.tags.filter((t) => t !== tagId) : [...n.tags, tagId],
  }));
}

export function stripTagEverywhere(root: TreeNode, tagId: NodeId): TreeNode {
  const nextChildren = root.children.map((c) => stripTagEverywhere(c, tagId));
  const childrenChanged = nextChildren.some((c, i) => c !== root.children[i]);
  const hadTag = root.tags.includes(tagId);
  if (!hadTag && !childrenChanged) return root;
  return {
    ...root,
    tags: hadTag ? root.tags.filter((t) => t !== tagId) : root.tags,
    children: childrenChanged ? nextChildren : root.children,
  };
}

/**
 * Promotes a node to be its own tree while remaining the same node — model
 * as a display flag plus captured lineage, never as a spun-off copy. Not
 * wired to any UI yet; the model just needs to support it without a
 * future rebuild.
 */
export function promoteNode(
  root: TreeNode,
  id: NodeId,
  parentId: NodeId,
  reason: PromotionReason = "manual"
): TreeNode {
  return mapTree(root, id, (n) => ({
    ...n,
    isPromoted: true,
    lineage: {
      originParentTreeId: root.id,
      originNodeId: parentId,
      reason,
      promotedAt: new Date().toISOString(),
    },
  }));
}

export interface ActionableItem {
  id: NodeId;
  text: string;
  path: string[];
  tags: NodeId[];
}

export function collectActionable(root: TreeNode, path: string[] = []): ActionableItem[] {
  const here = root.text ? [...path, root.text] : path;
  const out: ActionableItem[] = [];
  if (root.actionable && !root.done && visibleChildren(root).length === 0) {
    out.push({ id: root.id, text: root.text, path, tags: root.tags });
  }
  for (const child of root.children) {
    out.push(...collectActionable(child, here));
  }
  return out;
}

// ---------- GardenState-level wrappers ----------

export function getActiveRoot(state: GardenState): TreeNode | null {
  return state.trees[state.rootId] ?? null;
}

/** Applies a pure TreeNode -> TreeNode operation to the currently focused tree. */
export function updateActiveTree(state: GardenState, fn: (root: TreeNode) => TreeNode): GardenState {
  const root = getActiveRoot(state);
  if (!root) return state;
  const nextRoot = fn(root);
  if (nextRoot === root) return state;
  return { ...state, trees: { ...state.trees, [nextRoot.id]: nextRoot } };
}

export function deleteActiveTree(state: GardenState): GardenState {
  const { [state.rootId]: _removed, ...rest } = state.trees;
  return { ...state, trees: rest };
}

export function addTag(state: GardenState, tag: Tag): GardenState {
  return { ...state, tags: [...state.tags, tag] };
}

export function removeTag(state: GardenState, tagId: NodeId): GardenState {
  const withoutTag = { ...state, tags: state.tags.filter((t) => t.id !== tagId) };
  return updateActiveTree(withoutTag, (root) => stripTagEverywhere(root, tagId));
}

export function setCosmetics(state: GardenState, patch: Partial<Cosmetics>): GardenState {
  return { ...state, cosmetics: { ...state.cosmetics, ...patch } };
}

/**
 * Applied to an incoming realtime snapshot before it replaces local state.
 * Sync here is last-write-wins at the row level, which is fine for two
 * people — but a stray remote snapshot landing mid-keystroke would still
 * yank text out from under whoever's typing. So the one field actually
 * vulnerable to that (the node's text, edited character by character in
 * the open sheet) is preserved from local state; everything else adopts
 * the incoming version outright. Not a merge, just a narrow guard.
 */
export function preserveLocalEdit(incoming: GardenState, local: GardenState, editingNodeId: NodeId | null): GardenState {
  if (!editingNodeId) return incoming;
  const localRoot = getActiveRoot(local);
  const incomingRoot = incoming.trees[incoming.rootId];
  if (!localRoot || !incomingRoot) return incoming;
  const localNode = findNode(localRoot, editingNodeId)?.node;
  if (!localNode) return incoming;
  const merged = mapTree(incomingRoot, editingNodeId, (n) => ({ ...n, text: localNode.text }));
  if (merged === incomingRoot) return incoming;
  return { ...incoming, trees: { ...incoming.trees, [merged.id]: merged } };
}
