import { FamilyTree } from "../models/types";

const STORAGE_KEY = "family-tree-builder:v1";

export function loadTrees(): FamilyTree[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrees(trees: FamilyTree[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trees));
}

export function exportTrees(trees: FamilyTree[]): string {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), trees }, null, 2);
}

export function importTrees(json: string): FamilyTree[] {
  const parsed = JSON.parse(json);
  const trees = Array.isArray(parsed) ? parsed : parsed.trees;

  if (!Array.isArray(trees)) {
    throw new Error("该 JSON 文件中没有可导入的家族树数据。");
  }

  return trees.map((tree) => ({
    id: String(tree.id),
    name: String(tree.name || "未命名家族树"),
    nodes: Array.isArray(tree.nodes) ? tree.nodes : [],
    edges: Array.isArray(tree.edges) ? tree.edges : [],
  }));
}
