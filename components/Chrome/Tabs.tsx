export type TabKey = "tree" | "do";

export function Tabs({
  active,
  doCount,
  onChange,
}: {
  active: TabKey;
  doCount: number;
  onChange: (tab: TabKey) => void;
}) {
  return (
    <div className="tabs">
      <button className={"tab" + (active === "tree" ? " active" : "")} onClick={() => onChange("tree")}>
        The bonsai
      </button>
      <button className={"tab" + (active === "do" ? " active" : "")} onClick={() => onChange("do")}>
        Do now <span className="count">{doCount}</span>
      </button>
    </div>
  );
}
