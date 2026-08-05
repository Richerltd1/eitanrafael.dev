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

/** Glyph + colour, so state never depends on colour alone. */
const HEALTH: Record<Health, { glyph: string; text: string; edge: string }> = {
  healthy: { glyph: "●", text: "text-healthy", edge: "bg-healthy" },
  warning: { glyph: "▲", text: "text-warn", edge: "bg-warn" },
  failing: { glyph: "✕", text: "text-fault", edge: "bg-fault" },
};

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
          <span aria-hidden className={`font-mono text-[10px] ${health.text}`}>
            {health.glyph}
          </span>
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
  const [hovered, setHovered] = useState<string | null>(null);

  const downstream = useMemo(
    () => (selected ? downstreamOf(selected) : new Set<string>()),
    [selected],
  );

  const toggle = useCallback(
    (id: string) => setSelected((prev) => (prev === id ? null : id)),
    [],
  );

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
            onSelect: () => toggle(n.id),
          } satisfies ChainNodeData,
        };
      }),
    [selected, downstream, toggle],
  );

  const edges: Edge[] = useMemo(
    () =>
      graphEdges.map((e) => {
        const inChain =
          selected !== null &&
          (e.source === selected || downstream.has(e.source)) &&
          downstream.has(e.target);
        // Derivation is reachable without a mouse: it shows on selection as
        // well as hover.
        const touched = hovered === e.source || hovered === e.target;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          animated: inChain,
          label: inChain || touched ? e.derivedFrom : undefined,
          labelStyle: {
            fill: "#A4A9B2",
            fontSize: 9,
            fontFamily: "monospace",
          },
          labelBgStyle: { fill: "#171C24" },
          labelBgPadding: [4, 2] as [number, number],
          labelBgBorderRadius: 4,
          style: {
            stroke: inChain ? "#FF6F5E" : touched ? "#A4A9B2" : "#364050",
            strokeWidth: inChain ? 1.8 : 1.2,
            opacity: selected && !inChain ? 0.25 : 1,
          },
        };
      }),
    [selected, downstream, hovered],
  );

  const selectedNode = graphNodes.find((n) => n.id === selected);

  return (
    <div className="relative h-[460px] overflow-hidden rounded-xl border border-ink-800 bg-ink-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => toggle(node.id)}
        onNodeMouseEnter={(_, node) => setHovered(node.id)}
        onNodeMouseLeave={() => setHovered(null)}
        onPaneClick={() => setSelected(null)}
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

      <div className="pointer-events-none absolute top-3 left-3 max-w-xs rounded-lg border border-ink-800 bg-ink-900/90 px-3 py-2 backdrop-blur">
        {selectedNode ? (
          <>
            <p className="font-mono text-[10px] tracking-wider text-fault uppercase">
              ✕ Impact chain
            </p>
            <p className="mt-1 text-xs text-subtle">
              If <span className="font-medium text-fg">{selectedNode.label}</span>{" "}
              fails, <span className="font-mono text-fault">{downstream.size}</span>{" "}
              downstream {downstream.size === 1 ? "system" : "systems"}{" "}
              {downstream.size === 1 ? "is" : "are"} affected.
            </p>
          </>
        ) : (
          <p className="font-mono text-[10px] leading-relaxed tracking-wider text-faint uppercase">
            Select a node to trace what breaks with it
          </p>
        )}
      </div>
    </div>
  );
}
