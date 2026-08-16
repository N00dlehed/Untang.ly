"use client";

import { useState } from "react";
import { Cosmetics, NodeId, PotStyle, Season, Tag } from "@/lib/model";
import { POTS, SEASONS, TAG_SWATCHES } from "../palette";

interface SettingsSheetProps {
  open: boolean;
  cosmetics: Cosmetics;
  tags: Tag[];
  onClose: () => void;
  onSeasonChange: (season: Season) => void;
  onPotChange: (pot: PotStyle) => void;
  onAddTag: (name: string, color: string) => void;
  onRemoveTag: (tagId: NodeId) => void;
  onReset: () => void;
}

export function SettingsSheet({
  open,
  cosmetics,
  tags,
  onClose,
  onSeasonChange,
  onPotChange,
  onAddTag,
  onRemoveTag,
  onReset,
}: SettingsSheetProps) {
  const [newTagName, setNewTagName] = useState("");
  const [pendingColor, setPendingColor] = useState(TAG_SWATCHES[0]!);

  function submitTag() {
    const v = newTagName.trim();
    if (!v) return;
    onAddTag(v, pendingColor);
    setNewTagName("");
  }

  return (
    <div className={"sheet" + (open ? " open" : "")} id="settingsSheet">
      <div className="sheet-handle" onClick={onClose} />
      <div className="sheet-kicker">Settings</div>

      <div className="settings-section">
        <h3>Season</h3>
        <div className="sheet-row">
          {(Object.keys(SEASONS) as Season[]).map((key) => (
            <button
              key={key}
              className={"chip" + (cosmetics.season === key ? " on" : "")}
              onClick={() => onSeasonChange(key)}
            >
              {SEASONS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-section">
        <h3>Pot</h3>
        <div className="sheet-row">
          {(Object.keys(POTS) as PotStyle[]).map((key) => (
            <button key={key} className={"chip" + (cosmetics.pot === key ? " on" : "")} onClick={() => onPotChange(key)}>
              {POTS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-section">
        <h3>Theme tags</h3>
        <div>
          {tags.length === 0 && <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>No tags yet.</div>}
          {tags.map((t) => (
            <div className="tag-manage-row" key={t.id}>
              <span className="sw" style={{ background: t.color }} />
              <span>{t.name}</span>
              <button onClick={() => onRemoveTag(t.id)} aria-label={`Remove ${t.name}`}>
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="sheet-add-row" style={{ marginTop: 8 }}>
          <input
            placeholder="New tag name"
            autoComplete="off"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitTag();
            }}
          />
          <button className="round-btn" aria-label="Add tag" onClick={submitTag}>
            +
          </button>
        </div>
        <div className="swatches">
          {TAG_SWATCHES.map((color) => (
            <div
              key={color}
              className={"swatch" + (pendingColor === color ? " on" : "")}
              style={{ background: color }}
              onClick={() => setPendingColor(color)}
            />
          ))}
        </div>
      </div>

      <div className="settings-section">
        <button
          className="reset-btn"
          onClick={() => {
            if (confirm("Clear everything and start a brand new bonsai?")) onReset();
          }}
        >
          clear everything and start over
        </button>
      </div>
    </div>
  );
}
