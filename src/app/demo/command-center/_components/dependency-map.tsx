"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowRight, TriangleAlert, X } from "lucide-react";
import { HealthIcon } from "@/components/demo/health-icon";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import {
  downstreamOf,
  graphEdges,
  graphNodes,
  type GraphNodeKind,
  type Health,
} from "../_data/fixtures";

const KIND_LABEL: Record<GraphNodeKind, string> = {
  source: "Source",
  make: "Make.com",
  n8n: "n8n",
  fireberry: "Fireberry",
  outbound: "Outbound",
};

/** Icon shape + colour, so state never depends on colour alone. */
const HEALTH: Record<Health, { edge: string }> = {
  healthy: { edge: "bg-healthy" },
  warning: { edge: "bg-warn" },
  failing: { edge: "bg-fault" },
};

const nodeLabel = (id: string) =>
  graphNodes.find((n) => n.id === id)?.label ?? id;

type NodeState = "idle" | "selected" | "downstream" | "dimmed";

type ChainNodeData = {
  label: string;
  sub: string;
  kind: GraphNodeKind;
  health: Health;
  state: NodeState;
  onSelect: () => void;
};

function ChainNode({ data }: NodeProps) {
  const d = data as unknown as ChainNodeData;
  const health = HEALTH[d.health];

  const ring =
    d.state === "selected"
      ? "border-brand ring-3 ring-brand/20"
      : d.state === "downstream"
        ? "border-fault/40"
        : d.state === "dimmed"
          ? "border-ink-700 opacity-35 pointer-events-none"
          : d.health === "failing"
            ? "border-fault/40"
            : "border-ink-700";

  return (
    <div
      role="button"
      tabIndex={d.state === "dimmed" ? -1 : 0}
      aria-label={`${d.label}, ${d.sub}, ${d.health}`}
      onKeyDown={(e) => {
        // Keyboard parity with clicking the node.
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          d.onSelect();
        }
      }}
      className={`relative flex h-16 w-[220px] items-center overflow-hidden rounded-md border bg-ink-900 pr-3 pl-4 transition-all duration-200 ${ring}`}
    >
      {/* 6px status edge — the fastest read on the node. */}
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 w-1.5 ${health.edge}`}
      />
      <Handle type="target" position={Position.Left} className="!bg-ink-600" />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <HealthIcon health={d.health} className="size-3" />
          <span className="font-mono text-[9px] tracking-wider text-faint uppercase">
            {KIND_LABEL[d.kind]}
          </span>
        </div>
        <p className="truncate text-xs leading-tight font-medium text-fg">
          {d.label}
        </p>
        <p className="truncate font-mono text-[10px] text-faint">{d.sub}</p>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-ink-600" />
    </div>
  );
}

const nodeTypes = { chain: ChainNode };

export function DependencyMap() {
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  /** Edges a human has marked incorrect. */
  const [disputed, setDisputed] = useState<ReadonlySet<string>>(new Set());
  const reducedMotion = usePrefersReducedMotion();

  const downstream = useMemo(
    () => (selected ? downstreamOf(selected, disputed) : new Set<string>()),
    [selected, disputed],
  );

  const selectNode = useCallback(
    (id: string) => {
      // With an edge panel open, clicking a node should surface that node
      // rather than toggling an already-selected node off — otherwise getting
      // back from an edge to its source takes two clicks.
      const returningFromEdge = selectedEdge !== null;
      setSelectedEdge(null);
      setSelected((prev) => (!returningFromEdge && prev === id ? null : id));
    },
    [selectedEdge],
  );

  const toggleDisputed = useCallback((id: string) => {
    setDisputed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const nodes: Node[] = useMemo(
    () =>
      graphNodes.map((n) => {
        let state: NodeState = "idle";
        if (selected) {
          if (n.id === selected) state = "selected";
          else if (downstream.has(n.id)) state = "downstream";
          else state = "dimmed";
        }
        return {
          id: n.id,
          type: "chain",
          position: { x: n.x, y: n.y },
          data: {
            label: n.label,
            sub: n.sub,
            kind: n.kind,
            health: n.health,
            state,
            onSelect: () => selectNode(n.id),
          } satisfies ChainNodeData,
        };
      }),
    [selected, downstream, selectNode],
  );

  const edges: Edge[] = useMemo(
    () =>
      graphEdges.map((e) => {
        const isDisputed = disputed.has(e.id);
        const inChain =
          !isDisputed &&
          selected !== null &&
          (e.source === selected || downstream.has(e.source)) &&
          downstream.has(e.target);
        // Derivation is reachable without a mouse: it shows on selection as
        // well as hover.
        const touched = hovered === e.source || hovered === e.target;
        const isPicked = selectedEdge === e.id;

        let stroke = "#364050";
        if (isDisputed) stroke = "#F2B33D";
        else if (isPicked) stroke = "#C9F158";
        else if (inChain) stroke = "#FF6F5E";
        else if (touched) stroke = "#A4A9B2";

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          // The marching-dash animation loops forever, so it has to yield to
          // the reduced-motion preference. The chain stays readable through
          // colour and stroke weight without it.
          animated: inChain && !reducedMotion,
          label: isDisputed
            ? `${e.derivedFrom} (disputed)`
            : inChain || touched || isPicked
              ? e.derivedFrom
              : undefined,
          labelStyle: {
            fill: isDisputed ? "#F2B33D" : "#A4A9B2",
            fontSize: 9,
            fontFamily: "monospace",
          },
          labelBgStyle: { fill: "#171C24" },
          labelBgPadding: [4, 2] as [number, number],
          labelBgBorderRadius: 4,
          style: {
            stroke,
            strokeWidth: isPicked || inChain ? 1.8 : 1.2,
            // A disputed edge is drawn but explicitly not trusted.
            strokeDasharray: isDisputed ? "4 4" : undefined,
            opacity:
              selected && !inChain && !isDisputed && !isPicked ? 0.25 : 1,
          },
        };
      }),
    [selected, downstream, hovered, disputed, selectedEdge, reducedMotion],
  );

  const selectedNode = graphNodes.find((n) => n.id === selected);
  const pickedEdge = graphEdges.find((e) => e.id === selectedEdge);
  /** Outgoing edges of the selected node — the keyboard route to edge detail. */
  const nodeEdges = selected
    ? graphEdges.filter((e) => e.source === selected)
    : [];
  const panelOpen = Boolean(selectedNode || pickedEdge);

  return (
    <div className="relative h-[460px] overflow-hidden rounded-xl border border-ink-800 bg-ink-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => selectNode(node.id)}
        onNodeMouseEnter={(_, node) => setHovered(node.id)}
        onNodeMouseLeave={() => setHovered(null)}
        onEdgeClick={(_, edge) => setSelectedEdge(edge.id)}
        onPaneClick={() => {
          setSelected(null);
          setSelectedEdge(null);
        }}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#171C24"
        />
      </ReactFlow>

      {!panelOpen && (
        <div className="pointer-events-none absolute top-3 left-3 max-w-xs rounded-lg border border-ink-800 bg-ink-900/90 px-3 py-2 backdrop-blur">
          <p className="font-mono text-[10px] leading-relaxed tracking-wider text-faint uppercase">
            Select a node to trace what breaks with it, or an edge to see how it
            was inferred
          </p>
        </div>
      )}

      {disputed.size > 0 && (
        <p className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-sm bg-ink-800 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-warn uppercase">
          <TriangleAlert aria-hidden className="size-3" />
          {disputed.size} edge{disputed.size === 1 ? "" : "s"} marked incorrect
        </p>
      )}

      {/* Detail panel. Slides in from the right and leaves the graph visible,
          so you can read the evidence while the edge is still highlighted. */}
      <aside
        aria-label="Dependency detail"
        className={`absolute inset-y-0 right-0 w-[360px] max-w-full overflow-y-auto border-l border-ink-800 bg-ink-900 transition-transform duration-200 motion-reduce:transition-none ${
          panelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {panelOpen && (
          <div className="p-4">
            <div className="flex items-start gap-2">
              <p className="font-mono text-[10px] tracking-wider text-faint uppercase">
                {pickedEdge ? "Inferred edge" : "Impact chain"}
              </p>
              <button
                type="button"
                aria-label="Close detail"
                onClick={() => {
                  setSelected(null);
                  setSelectedEdge(null);
                }}
                className="ml-auto text-faint transition-colors hover:text-fg"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {pickedEdge ? (
              <>
                <p className="mt-3 text-sm leading-snug font-medium text-fg">
                  {nodeLabel(pickedEdge.source)}{" "}
                  <ArrowRight
                    aria-label="feeds"
                    className="inline size-3.5 align-[-2px] text-faint"
                  />{" "}
                  {nodeLabel(pickedEdge.target)}
                </p>
                <p className="mt-3 inline-block rounded-sm bg-ink-800 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  {pickedEdge.derivedFrom}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-subtle">
                  {pickedEdge.evidence}
                </p>

                {pickedEdge.weak && (
                  <p className="mt-3 flex gap-2 rounded-md border border-warn/30 bg-warn/10 px-3 py-2 font-mono text-[10px] leading-relaxed text-warn">
                    <TriangleAlert
                      aria-hidden
                      className="mt-px size-3 shrink-0"
                    />
                    Inferred from a shared key, not a declared reference. Edges
                    like this are the ones most likely to be wrong.
                  </p>
                )}

                {disputed.has(pickedEdge.id) ? (
                  <div className="mt-4 space-y-2">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-warn">
                      <TriangleAlert aria-hidden className="size-3 shrink-0" />
                      Marked incorrect, excluded from impact chains
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleDisputed(pickedEdge.id)}
                      className="rounded-full border border-ink-700 px-3 py-1.5 font-mono text-[11px] text-subtle transition-colors hover:border-ink-600 hover:text-fg"
                    >
                      Undo
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleDisputed(pickedEdge.id)}
                    className="mt-4 rounded-full border border-warn/40 px-3 py-1.5 font-mono text-[11px] text-warn transition-colors hover:bg-warn/10"
                  >
                    Mark incorrect
                  </button>
                )}
              </>
            ) : (
              selectedNode && (
                <>
                  <p className="mt-3 text-sm leading-snug font-medium text-fg">
                    {selectedNode.label}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-faint">
                    {selectedNode.sub}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-subtle">
                    If this fails,{" "}
                    <span className="font-mono text-fault">
                      {downstream.size}
                    </span>{" "}
                    downstream {downstream.size === 1 ? "system" : "systems"}{" "}
                    {downstream.size === 1 ? "is" : "are"} affected.
                  </p>

                  {nodeEdges.length > 0 && (
                    <>
                      <p className="mt-5 font-mono text-[10px] tracking-wider text-faint uppercase">
                        Edges out of here
                      </p>
                      <ul className="mt-2 space-y-1">
                        {nodeEdges.map((e) => (
                          <li key={e.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedEdge(e.id)}
                              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-ink-800"
                            >
                              {disputed.has(e.id) && (
                                <TriangleAlert
                                  aria-label="marked incorrect"
                                  className="size-3 shrink-0 text-warn"
                                />
                              )}
                              <span className="min-w-0 flex-1 truncate text-xs text-fg">
                                {nodeLabel(e.target)}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-faint">
                                {e.derivedFrom}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
