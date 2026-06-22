import dagre from "dagre";
import { Edge, Node, Position } from "reactflow";

const nodeWidth = 210;
const nodeHeight = 88;

export function layoutGraph<T>(nodes: Node<T>[], edges: Edge[]): Node<T>[] {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: "LR",
    align: "UL",
    ranksep: 96,
    nodesep: 38,
    marginx: 32,
    marginy: 32,
  });

  nodes.forEach((node) => graph.setNode(node.id, { width: nodeWidth, height: nodeHeight }));
  edges.forEach((edge) => graph.setEdge(edge.source, edge.target));

  dagre.layout(graph);

  return nodes.map((node) => {
    const positioned = graph.node(node.id);
    return {
      ...node,
      targetPosition: Position.Left,
      sourcePosition: Position.Right,
      position: {
        x: positioned.x - nodeWidth / 2,
        y: positioned.y - nodeHeight / 2,
      },
    };
  });
}
