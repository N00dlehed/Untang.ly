"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_SCALE = 0.35;
const MAX_SCALE = 2.6;

export interface ViewState {
  tx: number;
  ty: number;
  scale: number;
}

interface Point {
  x: number;
  y: number;
}

type DragState =
  | { mode: "pan"; x: number; y: number; tx: number; ty: number }
  | { mode: "pinch"; d0: number; mid0: Point; scale0: number; tx0: number; ty0: number };

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
function dist(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Drag-to-pan, pinch/wheel-to-zoom for the tree canvas — plus its own tap
 * dispatch. This can't just use native `click` on descendants: capturing
 * the pointer on the stage (needed so a drag can continue past the
 * element's edge) makes Chromium retarget the resulting compatibility
 * `click` event to the capturing element instead of the actual tapped
 * node, silently breaking every native click handler underneath it. So a
 * tap is instead resolved from the pointerdown target once pointerup
 * confirms the gesture never moved.
 */
export function usePanZoom(onTap: (nodeId: string) => void) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [view, setView] = useState<ViewState>({ tx: 0, ty: 0, scale: 1 });

  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const onTapRef = useRef(onTap);
  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  const pointers = useRef(new Map<number, Point>());
  const dragState = useRef<DragState | null>(null);
  const dragMoved = useRef(false);
  const pointerDownTarget = useRef<Element | null>(null);

  const syncViewBox = useCallback(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return { width: 0, height: 0 };
    const r = stage.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
    return r;
  }, []);

  const resetView = useCallback(() => {
    const r = syncViewBox();
    // frames the origin so the pot and its nameplate below it stay on screen
    setView({ scale: 1, tx: r.width / 2, ty: r.height * 0.7 });
  }, [syncViewBox]);

  const zoomAt = useCallback((screenX: number, screenY: number, newScale: number) => {
    setView((v) => {
      const clamped = clamp(newScale, MIN_SCALE, MAX_SCALE);
      const worldX = (screenX - v.tx) / v.scale;
      const worldY = (screenY - v.ty) / v.scale;
      return { scale: clamped, tx: screenX - worldX * clamped, ty: screenY - worldY * clamped };
    });
  }, []);

  const zoomIn = useCallback(() => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    zoomAt(r.width / 2, r.height / 2, viewRef.current.scale * 1.25);
  }, [zoomAt]);

  const zoomOut = useCallback(() => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    zoomAt(r.width / 2, r.height / 2, viewRef.current.scale / 1.25);
  }, [zoomAt]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    function onPointerDown(e: PointerEvent) {
      const target = e.target as Element;
      if (target.closest(".zoom-btn")) return; // let those buttons receive native clicks uncaptured
      stage!.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragMoved.current = false;
      if (pointers.current.size === 1) {
        pointerDownTarget.current = target;
        dragState.current = { mode: "pan", x: e.clientX, y: e.clientY, tx: viewRef.current.tx, ty: viewRef.current.ty };
      } else if (pointers.current.size === 2) {
        pointerDownTarget.current = null; // a second finger means this is a pinch, never a tap
        const pts = Array.from(pointers.current.values());
        dragState.current = {
          mode: "pinch",
          d0: dist(pts[0]!, pts[1]!),
          mid0: mid(pts[0]!, pts[1]!),
          scale0: viewRef.current.scale,
          tx0: viewRef.current.tx,
          ty0: viewRef.current.ty,
        };
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const ds = dragState.current;
      if (!ds) return;
      if (ds.mode === "pan" && pointers.current.size === 1) {
        const dx = e.clientX - ds.x;
        const dy = e.clientY - ds.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved.current = true;
        setView({ scale: viewRef.current.scale, tx: ds.tx + dx, ty: ds.ty + dy });
      } else if (ds.mode === "pinch" && pointers.current.size === 2) {
        const pts = Array.from(pointers.current.values());
        const d1 = dist(pts[0]!, pts[1]!);
        const mid1 = mid(pts[0]!, pts[1]!);
        const worldMidX = (ds.mid0.x - ds.tx0) / ds.scale0;
        const worldMidY = (ds.mid0.y - ds.ty0) / ds.scale0;
        const newScale = clamp(ds.scale0 * (d1 / ds.d0), MIN_SCALE, MAX_SCALE);
        dragMoved.current = true;
        setView({ scale: newScale, tx: mid1.x - worldMidX * newScale, ty: mid1.y - worldMidY * newScale });
      }
    }

    function endPointer(e: PointerEvent) {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size === 0) {
        dragState.current = null;
        if (!dragMoved.current && pointerDownTarget.current) {
          const nodeEl = pointerDownTarget.current.closest("[data-node-id]");
          if (nodeEl) onTapRef.current(nodeEl.getAttribute("data-node-id")!);
        }
        pointerDownTarget.current = null;
      } else if (pointers.current.size === 1) {
        const pt = Array.from(pointers.current.values())[0]!;
        dragState.current = { mode: "pan", x: pt.x, y: pt.y, tx: viewRef.current.tx, ty: viewRef.current.ty };
        pointerDownTarget.current = null;
      }
    }

    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const r = stage!.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const factor = Math.pow(1.0016, -e.deltaY);
      zoomAt(cx, cy, viewRef.current.scale * factor);
    }

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    stage.addEventListener("pointerleave", endPointer);
    stage.addEventListener("wheel", onWheel, { passive: false });
    const ro = new ResizeObserver(syncViewBox);
    ro.observe(stage);

    return () => {
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", endPointer);
      stage.removeEventListener("pointercancel", endPointer);
      stage.removeEventListener("pointerleave", endPointer);
      stage.removeEventListener("wheel", onWheel);
      ro.disconnect();
    };
  }, [syncViewBox, zoomAt]);

  return { view, stageRef, svgRef, resetView, zoomIn, zoomOut };
}
