import { useEffect, useMemo, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  Edge,
  Node,
  ReactFlowInstance,
  useEdgesState,
  useNodesState,
} from "reactflow";
import { useFamilyStore } from "../store/familyStore";
import { PersonNode } from "./PersonNode";
import { layoutGraph } from "./layout";

const nodeTypes = { person: PersonNode };

export function FamilyGraph() {
  const activeTree = useFamilyStore((state) => state.getActiveTree());
  const selectedPersonId = useFamilyStore((state) => state.selectedPersonId);
  const searchMatchId = useFamilyStore((state) => state.searchMatchId);
  const selectPerson = useFamilyStore((state) => state.selectPerson);
  const flowRef = useRef<ReactFlowInstance | null>(null);

  const graph = useMemo(() => {
    if (!activeTree) return { nodes: [], edges: [] };

    const nodes: Node[] = activeTree.nodes.map((person) => ({
      id: person.id,
      type: "person",
      data: { ...person, highlighted: person.id === searchMatchId },
      position: { x: 0, y: 0 },
      selected: person.id === selectedPersonId,
    }));

    const edges: Edge[] = activeTree.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: "smoothstep",
      animated: edge.source === selectedPersonId || edge.target === selectedPersonId,
      className: edge.source === selectedPersonId || edge.target === selectedPersonId ? "edge-selected" : "",
    }));

    return { nodes: layoutGraph(nodes, edges), edges };
  }, [activeTree, searchMatchId, selectedPersonId]);

  const [nodes, setNodes, onNodesChange] = useNodesState(graph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graph.edges);

  useEffect(() => {
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, [graph, setEdges, setNodes]);

  useEffect(() => {
    if (!searchMatchId || !flowRef.current) return;
    const match = graph.nodes.find((node) => node.id === searchMatchId);
    if (!match) return;
    flowRef.current.setCenter(match.position.x + 105, match.position.y + 44, { zoom: 1.2, duration: 500 });
  }, [graph.nodes, searchMatchId]);

  if (!activeTree) {
    return <div className="empty-canvas">请先新建一个家族树</div>;
  }

  if (activeTree.nodes.length === 0) {
    return <div className="empty-canvas">从右侧面板添加第一位成员</div>;
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onInit={(instance) => {
        flowRef.current = instance;
        instance.fitView({ padding: 0.2 });
      }}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={(_, node) => selectPerson(node.id)}
      onPaneClick={() => selectPerson(null)}
      fitView
      minZoom={0.25}
      maxZoom={2}
    >
      <Background gap={22} size={1} />
      <Controls position="bottom-right" />
    </ReactFlow>
  );
}
