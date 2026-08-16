"use client";

import { useEffect, useState } from "react";
import { NodeId, Tag, TreeNode, visibleChildren } from "@/lib/model";

interface NodeSheetProps {
  open: boolean;
  node: TreeNode | null;
  isRoot: boolean;
  tags: Tag[];
  onClose: () => void;
  onTextChange: (text: string) => void;
  onToggleActionable: () => void;
  onToggleTag: (tagId: NodeId) => void;
  onAddChild: (text: string) => void;
  onOpenChild: (id: NodeId) => void;
  onFinish: () => void;
  onDelete: () => void;
}

export function NodeSheet({
  open,
  node,
  isRoot,
  tags,
  onClose,
  onTextChange,
  onToggleActionable,
  onToggleTag,
  onAddChild,
  onOpenChild,
  onFinish,
  onDelete,
}: NodeSheetProps) {
  const [addValue, setAddValue] = useState("");

  useEffect(() => {
    setAddValue("");
  }, [node?.id]);

  const liveKids = node ? visibleChildren(node) : [];
  const isBlocked = liveKids.length > 0;

  function submitAdd() {
    const v = addValue.trim();
    if (!v) return;
    onAddChild(v);
    setAddValue("");
  }

  function handleDelete() {
    if (!node) return;
    if (isRoot) {
      if (confirm("Remove the whole bonsai and start over?")) onDelete();
      return;
    }
    const label = node.text || "this blocker";
    const msg =
      node.children.length > 0 ? `Remove "${label}" and everything growing from it?` : `Remove "${label}"?`;
    if (confirm(msg)) onDelete();
  }

  return (
    <div className={"sheet" + (open ? " open" : "")} id="nodeSheet">
      <div className="sheet-handle" onClick={onClose} />
      <div className="sheet-kicker">{isRoot ? "The goal" : "Blocker"}</div>
      <textarea
        className="sheet-text"
        rows={2}
        value={node?.text ?? ""}
        onChange={(e) => onTextChange(e.target.value)}
      />

      {!isRoot && !isBlocked && (
        <div className="sheet-row">
          <button className={"chip" + (node?.actionable ? " on" : "")} onClick={onToggleActionable}>
            🌼 Do-able now
          </button>
        </div>
      )}

      {!isRoot && (
        <div className="sheet-row">
          {tags.length === 0 ? (
            <span style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>Create theme tags in settings ⚙</span>
          ) : (
            tags.map((t) => (
              <button
                key={t.id}
                className={"chip" + (node?.tags.includes(t.id) ? " on" : "")}
                style={{ borderColor: t.color }}
                onClick={() => onToggleTag(t.id)}
              >
                {t.name}
              </button>
            ))
          )}
        </div>
      )}

      <div>
        <div className="sheet-label">What&rsquo;s blocking this?</div>
        <div className="sheet-add-row">
          <input
            placeholder="Add a blocker"
            autoComplete="off"
            value={addValue}
            onChange={(e) => setAddValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitAdd();
            }}
          />
          <button className="round-btn" aria-label="Add" onClick={submitAdd}>
            +
          </button>
        </div>
      </div>

      {liveKids.length > 0 && (
        <div>
          <div className="sheet-label">Currently blocking it</div>
          {liveKids.map((c) => (
            <div className="child-row" key={c.id}>
              <span className="dot" />
              <span>{c.text || "(untitled)"}</span>
              <button onClick={() => onOpenChild(c.id)}>open</button>
            </div>
          ))}
        </div>
      )}

      <div className="sheet-actions">
        {!isRoot && !isBlocked && (
          <button className="btn btn-finish" onClick={onFinish}>
            ✓ Mark finished
          </button>
        )}
        <button className="btn btn-danger" onClick={handleDelete}>
          {isRoot ? "Start a new tree" : "Remove"}
        </button>
      </div>
    </div>
  );
}
