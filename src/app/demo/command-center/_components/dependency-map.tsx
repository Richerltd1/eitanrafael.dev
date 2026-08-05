"use client";

import { useMemo, useState } from "react";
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

const HEALTH_DOT: Record<Health, string> = {
  healthy: "bg-healthy",
  warning: "bg-warn",
  failing: "bg-fault",
};

type ChainNodeData = {
  label: string;
  sub: string;
  kind: GraphNodeKind;
  health: Health;
  state: "idle" | "selected" | "downstream" | "dimmed";
};

function ChainNode({ data }: NodeProps) {
  const d = data as unknown as ChainNodeData;
  const ring =
    d.state === "selected"
      ? "border-healthy shadow-[0_0_0_1px_rgba(63,214,168,0.6),0_0_24px_rgba(63,214,168,0.25)]"
      : d.state === "downstream"
        ? "border-warn/70"
        : d.state === "dimmed"
          ? "border-border opacity-35"
          : "border-border";

  return (
    <div
      className={`w-[168px] rounded-md border bg-card px-3 py-2.5 transition-all duration-200 ${ring}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-border" />
      <div className="flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${HEALTH_DOT[d.health]}`} />
        <span className="font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
          {KIND_LABEL[d.kind]}
        </span>
      </div>
      <p className="mt-1 text-xs leading-tight font-medium">{d.label}</p>
      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
        {d.sub}
      </p>
      <Handle type="source" position={Position.Right} className="!bg-border" />
    </div>
  );
}

const nodeTypes = { chain: ChainNode };

export function DependencyMap() {
  const [selected, setSelected] = useState<string | null>(null);

  const downstream = useMemo(
    () => (selected ? downstreamOf(selected) : new Set<string>()),
    [selected],
  );

  const nodes: Node[] = useMemo(
    () =>
      graphNodes.map((n) => {
        let state: ChainNodeData["state"] = "idle";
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
          } satisfies ChainNodeData,
        };
      }),
    [selected, downstream],
  );

  const edges: Edge[] = useMemo(
    () =>
      graphEdges.map((e) => {
        const inChain =
          selected !== null &&
          (e.source === selected || downstream.has(e.source)) &&
          downstream.has(e.target);
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          animated: inChain,
          label: inChain ? e.derivedFrom : undefined,
          labelStyle: { fill: "#8398a4", fontSize: 9, fontFamily: "monospace" },
          labelBgStyle: { fill: "#111a20" },
          style: {
            stroke: inChain ? "#f5a524" : "#1e2b34",
            strokeWidth: inChain ? 1.8 : 1.2,
            opacity: selected && !inChain ? 0.25 : 1,
          },
        };
      }),
    [selected, downstream],
  );

  const selectedNode = graphNodes.find((n) => n.id === selected);

  return (
    <div className="relative h-[460px] overflow-hidden rounded-lg border border-border bg-card/30">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) =>
          setSelected((prev) => (prev === node.id ? null : node.id))
        }
        onPaneClick={() => setSelected(null)}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1}
          color="#1e2b34"
        />
      </ReactFlow>

      <div className="pointer-events-none absolute top-3 left-3 max-w-xs rounded-md border border-border bg-background/90 px-3 py-2 backdrop-blur">
        {selectedNode ? (
          <>
            <p className="font-mono text-[10px] tracking-wider text-warn uppercase">
              Impact chain
            </p>
            <p className="mt-1 text-xs">
              If <span className="font-medium">{selectedNode.label}</span> fails,{" "}
              <span className="font-mono text-warn">{downstream.size}</span>{" "}
              downstream{" "}
              {downstream.size === 1 ? "system" : "systems"} are affected.
            </p>
          </>
        ) : (
          <p className="font-mono text-[10px] leading-relaxed tracking-wider text-muted-foreground uppercase">
            Click a node to trace what breaks with it
          </p>
        )}
      </div>
    </div>
  );
}
