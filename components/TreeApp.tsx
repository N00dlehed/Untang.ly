"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Cosmetics,
  GardenState,
  NodeId,
  PotStyle,
  Season,
  addChild,
  addTag,
  collectActionable,
  deleteNode,
  findNode,
  finishNode,
  getActiveRoot,
  preserveLocalEdit,
  removeTag,
  setCosmetics,
  setText,
  toggleActionable,
  toggleTag,
  uid,
  updateActiveTree,
} from "@/lib/model";
import { isSupabaseConfigured, SupabaseStore } from "@/lib/store";
import { Header } from "./Chrome/Header";
import { Tabs, TabKey } from "./Chrome/Tabs";
import { Footer } from "./Chrome/Footer";
import { TreeView } from "./Tree/TreeView";
import { DoNowList } from "./DoNow/DoNowList";
import { NodeSheet } from "./Sheets/NodeSheet";
import { SettingsSheet } from "./Sheets/SettingsSheet";
import { SheetBackdrop } from "./Sheets/SheetBackdrop";

type Status = "loading" | "ready" | "not-found" | "error";
type ActiveSheet = "node" | "settings" | null;

export function TreeApp({ treeId }: { treeId: string }) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const store = useMemo(() => (configured ? new SupabaseStore(treeId) : null), [configured, treeId]);

  const [status, setStatus] = useState<Status>(configured ? "loading" : "error");
  const [garden, setGarden] = useState<GardenState | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("tree");
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);

  // mirrored into refs so the realtime subscription (attached once) always
  // sees the latest "what's being edited right now" without resubscribing
  const activeSheetRef = useRef(activeSheet);
  useEffect(() => {
    activeSheetRef.current = activeSheet;
  }, [activeSheet]);
  const selectedNodeIdRef = useRef(selectedNodeId);
  useEffect(() => {
    selectedNodeIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    if (!store) return;
    let cancelled = false;
    store
      .load()
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setStatus("not-found");
          return;
        }
        setGarden(loaded);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [store]);

  useEffect(() => {
    if (!store?.subscribe || status !== "ready") return;
    const unsubscribe = store.subscribe((incoming) => {
      setGarden((local) => {
        if (!local) return incoming;
        const editingId = activeSheetRef.current === "node" ? selectedNodeIdRef.current : null;
        return preserveLocalEdit(incoming, local, editingId);
      });
    });
    return unsubscribe;
  }, [store, status]);

  function persist(next: GardenState) {
    setGarden(next);
    void store?.save(next);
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
      closeSheets();
      void store?.clear?.().finally(() => router.push("/"));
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
    closeSheets();
    void store?.clear?.().finally(() => router.push("/"));
  }
  function handleFinishFromDoNow(id: NodeId) {
    if (!garden) return;
    persist(updateActiveTree(garden, (root) => finishNode(root, id)));
  }

  if (status === "error") {
    return (
      <div id="app-root">
        <Header hasRoot={false} onSettings={() => {}} />
        <main>
          <div className="view active">
            <div className="empty" style={{ paddingTop: "30vh" }}>
              <div className="big">Couldn&rsquo;t reach this tree</div>
              <div className="small">
                {configured
                  ? "Check your connection and reload."
                  : "Supabase isn't configured for this app yet."}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (status === "not-found") {
    return (
      <div id="app-root">
        <Header hasRoot={false} onSettings={() => {}} />
        <main>
          <div className="view active">
            <div className="empty" style={{ paddingTop: "30vh" }}>
              <div className="big">This tree doesn&rsquo;t exist yet</div>
              <div className="small">
                The link might be mistyped, or the tree was cleared. <Link href="/">Start a new one</Link>.
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (status === "loading" || !activeRoot || !garden) {
    return <div id="app-root" />;
  }

  return (
    <div id="app-root">
      <Header hasRoot onSettings={() => setActiveSheet("settings")} />
      <Tabs active={activeTab} doCount={doItems.length} onChange={setActiveTab} />
      <main>
        <div className={"view" + (activeTab === "tree" ? " active" : "")}>
          <TreeView root={activeRoot} tags={garden.tags} cosmetics={garden.cosmetics} onTapNode={openNodeSheet} />
        </div>
        <div className={"view" + (activeTab === "do" ? " active" : "")}>
          <DoNowList items={doItems} tags={garden.tags} onFinish={handleFinishFromDoNow} />
        </div>
      </main>
      <Footer />

      <SheetBackdrop open={activeSheet !== null} onClose={closeSheets} />
      <NodeSheet
        open={activeSheet === "node"}
        node={selectedNode}
        isRoot={isRootSelected}
        tags={garden.tags}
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
        cosmetics={garden.cosmetics}
        tags={garden.tags}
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
