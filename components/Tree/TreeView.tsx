"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { computeLayout, Layout } from "@/lib/layout";
import { Cosmetics, NodeId, Tag, TreeNode } from "@/lib/model";
import { usePanZoom } from "./usePanZoom";
import { Pot } from "./Pot";
import { Plaque } from "./Plaque";
import { LeafVisual } from "./LeafVisual";
import { JointVisual } from "./JointVisual";
import { Edge } from "./Edge";
import { SceneBackdrop } from "./SceneBackdrop";

interface TreeViewProps {
  root: TreeNode;
  tags: Tag[];
  cosmetics: Cosmetics;
  onTapNode: (id: NodeId) => void;
}

/** A just-pruned leaf, kept on screen briefly so it can drift and fade instead of snapping away. */
interface GhostLeaf {
  key: string;
  x: number;
  y: number;
  node: TreeNode;
}

const GHOST_LIFE_MS = 1000;

export function TreeView({ root, tags, cosmetics, onTapNode }: TreeViewProps) {
  const { view, stageRef, svgRef, resetView, zoomIn, zoomOut } = usePanZoom(onTapNode);
  const layout = useMemo(() => computeLayout(root), [root]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    resetView();
  }, [root.id]); // recenter whenever a different tree is mounted (new plant / start over)

  // Purely presentational exit animation: leaves that vanished from the layout
  // are re-rendered as short-lived ghosts at their LAST computed position.
  // The position lives on the wrapper; the drift/fade animates a nested child,
  // so it can never override layout positioning.
  const prevLayoutRef = useRef<Layout | null>(null);
  const [ghosts, setGhosts] = useState<GhostLeaf[]>([]);
  useEffect(() => {
    const prev = prevLayoutRef.current;
    prevLayoutRef.current = layout;
    if (!prev) return;
    const gone: GhostLeaf[] = [];
    for (const [id, p] of prev) {
      if (p.isLeaf && !layout.has(id)) {
        gone.push({ key: id + ":" + Date.now(), x: p.x, y: p.y, node: p.node });
      }
    }
    if (gone.length === 0) return;
    setGhosts((g) => [...g, ...gone]);
    const keys = new Set(gone.map((g) => g.key));
    const timer = setTimeout(() => {
      setGhosts((g) => g.filter((gh) => !keys.has(gh.key)));
    }, GHOST_LIFE_MS);
    return () => clearTimeout(timer);
  }, [layout]);

  const handleZoomReset = useCallback(() => resetView(), [resetView]);

  const entries = Array.from(layout.entries());

  return (
    <div id="treeStage" ref={stageRef}>
      <svg id="treeSvg" ref={svgRef} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        <g style={{ transform: `translate(${view.tx}px,${view.ty}px) scale(${view.scale})` }}>
          <SceneBackdrop />
          <Pot style={cosmetics.pot} />
          <g>
            {entries.map(([id, p]) => {
              if (id === root.id) return null;
              const parent = layout.get(p.parentId as NodeId);
              if (!parent) return null;
              return <Edge key={id} id={id} parent={parent} child={p} depth={p.depth} />;
            })}
          </g>
          <g>
            {ghosts.map((gh) => (
              <g key={gh.key} style={{ transform: `translate(${gh.x}px,${gh.y}px)`, pointerEvents: "none" }}>
                <g className="leaf-ghost">
                  <LeafVisual
                    id={gh.node.id}
                    actionable={gh.node.actionable}
                    tagIds={gh.node.tags}
                    tags={tags}
                    season={cosmetics.season}
                  />
                </g>
              </g>
            ))}
          </g>
          <g>
            {entries.map(([id, p]) => {
              const isRoot = id === root.id;
              return (
                <g
                  key={id}
                  className="node-g"
                  data-node-id={id}
                  style={{ transform: `translate(${p.x}px,${p.y}px)` }}
                >
                  {/* entrance pop lives on a child with no inline transform of its own — a CSS
                      animation's keyframe value for a property permanently wins over an inline
                      style for that same property, so position and entrance can't share a node */}
                  <g className="node-enter">
                    {isRoot ? (
                      <Plaque text={p.node.text} />
                    ) : p.isLeaf ? (
                      <LeafVisual
                        id={id}
                        actionable={p.node.actionable}
                        tagIds={p.node.tags}
                        tags={tags}
                        season={cosmetics.season}
                      />
                    ) : (
                      <JointVisual />
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </g>
      </svg>
      <div className="zoom-controls">
        <button className="zoom-btn" aria-label="Zoom in" onClick={zoomIn}>
          +
        </button>
        <button className="zoom-btn" aria-label="Zoom out" onClick={zoomOut}>
          &minus;
        </button>
        <button className="zoom-btn" aria-label="Recenter" onClick={handleZoomReset}>
          &#8982;
        </button>
      </div>
    </div>
  );
}
