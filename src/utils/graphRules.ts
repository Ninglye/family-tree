import { FamilyEdge } from "../models/types";

export function wouldCreateCycle(edges: FamilyEdge[], source: string, target: string): boolean {
  if (source === target) return true;

  const childrenByParent = new Map<string, string[]>();
  edges.forEach((edge) => {
    const children = childrenByParent.get(edge.source) ?? [];
    children.push(edge.target);
    childrenByParent.set(edge.source, children);
  });

  const stack = [target];
  const seen = new Set<string>();

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === source) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...(childrenByParent.get(current) ?? []));
  }

  return false;
}

export function hasDuplicateEdge(edges: FamilyEdge[], source: string, target: string): boolean {
  return edges.some((edge) => edge.source === source && edge.target === target);
}
