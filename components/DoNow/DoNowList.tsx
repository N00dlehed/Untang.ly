"use client";

import { useState } from "react";
import { ActionableItem, NodeId, Tag } from "@/lib/model";
import { Sprout } from "../Sprout";

interface DoNowListProps {
  items: ActionableItem[];
  tags: Tag[];
  onFinish: (id: NodeId) => void;
}

export function DoNowList({ items, tags, onFinish }: DoNowListProps) {
  const [leavingIds, setLeavingIds] = useState<Set<NodeId>>(new Set());

  function handleCheck(id: NodeId) {
    setLeavingIds((prev) => new Set(prev).add(id));
    setTimeout(() => onFinish(id), 580);
  }

  if (items.length === 0) {
    return (
      <div id="view-do">
        <div className="empty">
          <Sprout className="sprout" />
          <div className="big">Nothing in bloom yet</div>
          <div className="small">
            In the bonsai, tap any leaf small enough to just&nbsp;do and mark it &ldquo;do-able now.&rdquo; It
            blossoms, and lands here as a plain checklist &mdash; for standing in the room and just picking one up.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="view-do">
      {items.map((it) => {
        const trail = it.path.filter(Boolean).join(" › ");
        const itemTags = it.tags.map((tid) => tags.find((t) => t.id === tid)).filter((t): t is Tag => !!t);
        return (
          <div key={it.id} className={"do-item" + (leavingIds.has(it.id) ? " leaving" : "")}>
            <button
              className="do-check"
              aria-label={`Mark "${it.text}" finished`}
              onClick={() => handleCheck(it.id)}
            >
              ✓
            </button>
            <div style={{ flex: 1 }}>
              <div className="do-label">{it.text}</div>
              {trail && <div className="do-path">{trail}</div>}
              {itemTags.length > 0 && (
                <div className="do-tags">
                  {itemTags.map((t) => (
                    <span key={t.id} className="tag-dot">
                      <span className="sw" style={{ background: t.color }} />
                      {t.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
