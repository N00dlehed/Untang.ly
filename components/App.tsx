"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Cosmetics,
  GardenState,
  NodeId,
  PotStyle,
  Season,
  addChild,
  addTag,
  collectActionable,
  createGarden,
  deleteNode,
  findNode,
  finishNode,
  getActiveRoot,
  removeTag,
  setCosmetics,
  setText,
  toggleActionable,
  toggleTag,
  uid,
  updateActiveTree,
} from "@/lib/model";
import { LocalStore, Store } from "@/lib/store";
import { Header } from "./Chrome/Header";
import { Tabs, TabKey } from "./Chrome/Tabs";
import { Footer } from "./Chrome/Footer";
import { SetupScreen } from "./Setup/SetupScreen";
import { TreeView } from "./Tree/TreeView";
import { DoNowList } from "./DoNow/DoNowList";
import { NodeSheet } from "./Sheets/NodeSheet";
import { SettingsSheet } from "./Sheets/SettingsSheet";
import { SheetBackdrop } from "./Sheets/SheetBackdrop";

type Status = "loading" | "ready";
type ActiveSheet = "node" | "settings" | null;

export function App() {
  const store: Store = useMemo(() => new LocalStore(), []);
  const [status, setStatus] = useState<Status>("loading");
  const [garden, setGarden] = useState<GardenState | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("tree");
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);

  useEffect(() => {
    let cancelled = false;
    store.load().then((loaded) => {
      if (cancelled) return;
      setGarden(loaded);
      setStatus("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [store]);

  function persist(next: GardenState) {
    setGarden(next);
    void store.save(next);
  }

  const activeRoot = garden ? getActiveRoot(garden) : null;
  const doItems = useMemo(() => (activeRoot ? collectActionable(activeRoot) : []), [activeRoot]);
  const selectedNode = activeRoot && selectedNodeId ? findNode(activeRoot, selectedNodeId)?.node ?? null : null;
  const isRootSelected = !!garden && selectedNodeId === garden.rootId;

  function closeSheets() {
    setActiveSheet(null);
  }

  function openNodeSheet(id: NodeId) {
    setSelectedNodeId(id);
    setActiveSheet("node");
  }

  function handlePlant(text: string) {
    persist(createGarden(text));
  }

  function mutateTree(fn: (rootNode: NonNullable<typeof activeRoot>) => NonNullable<typeof activeRoot>) {
    if (!garden) return;
    persist(updateActiveTree(garden, fn));
  }

  function handleTextChange(text: string) {
    if (!selectedNodeId) return;
    mutateTree((root) => setText(root, selectedNodeId, text));
  }
  function handleToggleActionable() {
    if (!selectedNodeId) return;
    mutateTree((root) => toggleActionable(root, selectedNodeId));
  }
  function handleToggleTag(tagId: NodeId) {
    if (!selectedNodeId) return;
    mutateTree((root) => toggleTag(root, selectedNodeId, tagId));
  }
  function handleAddChild(text: string) {
    if (!selectedNodeId) return;
    mutateTree((root) => addChild(root, selectedNodeId, text));
  }
  function handleFinish() {
    if (!selectedNodeId) return;
    mutateTree((root) => finishNode(root, selectedNodeId));
    closeSheets();
  }
  function handleDeleteNode() {
    if (!garden || !selectedNodeId) return;
    if (isRootSelected) {
      setGarden(null);
      closeSheets();
      void store.clear?.();
      return;
    }
    mutateTree((root) => deleteNode(root, selectedNodeId));
    closeSheets();
  }
  function handleSeasonChange(season: Season) {
    if (!garden) return;
    persist(setCosmetics(garden, { season }));
  }
  function handlePotChange(pot: PotStyle) {
    if (!garden) return;
    persist(setCosmetics(garden, { pot }));
  }
  function handleAddTag(name: string, color: string) {
    if (!garden) return;
    persist(addTag(garden, { id: uid(), name, color }));
  }
  function handleRemoveTag(tagId: NodeId) {
    if (!garden) return;
    persist(removeTag(garden, tagId));
  }
  function handleReset() {
    setGarden(null);
    closeSheets();
    void store.clear?.();
  }
  function handleFinishFromDoNow(id: NodeId) {
    if (!garden) return;
    persist(updateActiveTree(garden, (root) => finishNode(root, id)));
  }

  if (status === "loading") {
    return <div id="app-root" />;
  }

  if (!activeRoot) {
    return (
      <div id="app-root">
        <Header hasRoot={false} onSettings={() => {}} />
        <main>
          <div className="view active">
            <SetupScreen onPlant={handlePlant} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div id="app-root">
      <Header hasRoot onSettings={() => setActiveSheet("settings")} />
      <Tabs active={activeTab} doCount={doItems.length} onChange={setActiveTab} />
      <main>
        <div className={"view" + (activeTab === "tree" ? " active" : "")}>
          <TreeView root={activeRoot} tags={garden!.tags} cosmetics={garden!.cosmetics} onTapNode={openNodeSheet} />
        </div>
        <div className={"view" + (activeTab === "do" ? " active" : "")}>
          <DoNowList items={doItems} tags={garden!.tags} onFinish={handleFinishFromDoNow} />
        </div>
      </main>
      <Footer />

      <SheetBackdrop open={activeSheet !== null} onClose={closeSheets} />
      <NodeSheet
        open={activeSheet === "node"}
        node={selectedNode}
        isRoot={isRootSelected}
        tags={garden!.tags}
        onClose={closeSheets}
        onTextChange={handleTextChange}
        onToggleActionable={handleToggleActionable}
        onToggleTag={handleToggleTag}
        onAddChild={handleAddChild}
        onOpenChild={openNodeSheet}
        onFinish={handleFinish}
        onDelete={handleDeleteNode}
      />
      <SettingsSheet
        open={activeSheet === "settings"}
        cosmetics={garden!.cosmetics}
        tags={garden!.tags}
        onClose={closeSheets}
        onSeasonChange={handleSeasonChange}
        onPotChange={handlePotChange}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        onReset={handleReset}
      />
    </div>
  );
}
