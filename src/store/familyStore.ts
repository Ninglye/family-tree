import { create } from "zustand";
import { FamilyEdge, FamilyTree, Person, PersonDraft } from "../models/types";
import { createId } from "../utils/id";
import { hasDuplicateEdge, wouldCreateCycle } from "../utils/graphRules";
import { loadTrees, saveTrees } from "../utils/storage";
import { sampleTrees } from "../utils/sampleData";

interface FamilyState {
  trees: FamilyTree[];
  activeTreeId: string | null;
  selectedPersonId: string | null;
  searchQuery: string;
  searchMatchId: string | null;
  getActiveTree: () => FamilyTree | undefined;
  getSelectedPerson: () => Person | undefined;
  createTree: (name?: string) => void;
  deleteTree: (treeId: string) => void;
  switchTree: (treeId: string) => void;
  renameTree: (treeId: string, name: string) => void;
  selectPerson: (personId: string | null) => void;
  addFirstPerson: (draft: PersonDraft) => void;
  addChild: (parentId: string, draft: PersonDraft) => void;
  addParent: (childId: string, draft: PersonDraft) => void;
  updatePerson: (personId: string, draft: PersonDraft) => void;
  deletePerson: (personId: string) => void;
  setSearchQuery: (query: string) => void;
  replaceTrees: (trees: FamilyTree[]) => void;
}

function initialTrees() {
  const saved = loadTrees();
  return saved.length > 0 ? saved : sampleTrees;
}

function persist(partial: Partial<FamilyState>, state: FamilyState) {
  const nextTrees = partial.trees ?? state.trees;
  saveTrees(nextTrees);
  return partial;
}

function updateActiveTree(state: FamilyState, updater: (tree: FamilyTree) => FamilyTree): Partial<FamilyState> {
  const activeTree = state.getActiveTree();
  if (!activeTree) return {};
  const trees = state.trees.map((tree) => (tree.id === activeTree.id ? updater(tree) : tree));
  return persist({ trees }, state);
}

function edgeId(source: string, target: string) {
  return `edge_${source}_${target}`;
}

const seedTrees = initialTrees();

export const useFamilyStore = create<FamilyState>((set, get) => ({
  trees: seedTrees,
  activeTreeId: seedTrees[0]?.id ?? null,
  selectedPersonId: null,
  searchQuery: "",
  searchMatchId: null,

  getActiveTree: () => get().trees.find((tree) => tree.id === get().activeTreeId),
  getSelectedPerson: () => get().getActiveTree()?.nodes.find((person) => person.id === get().selectedPersonId),

  createTree: (name) => {
    const tree: FamilyTree = {
      id: createId("tree"),
      name: name?.trim() || `家族树 ${get().trees.length + 1}`,
      nodes: [],
      edges: [],
    };
    set((state) =>
      persist(
        {
          trees: [...state.trees, tree],
          activeTreeId: tree.id,
          selectedPersonId: null,
          searchQuery: "",
          searchMatchId: null,
        },
        state,
      ),
    );
  },

  deleteTree: (treeId) => {
    set((state) => {
      const trees = state.trees.filter((tree) => tree.id !== treeId);
      const activeTreeId = state.activeTreeId === treeId ? trees[0]?.id ?? null : state.activeTreeId;
      return persist({ trees, activeTreeId, selectedPersonId: null, searchMatchId: null }, state);
    });
  },

  switchTree: (treeId) => {
    set({ activeTreeId: treeId, selectedPersonId: null, searchQuery: "", searchMatchId: null });
  },

  renameTree: (treeId, name) => {
    set((state) =>
      persist(
        {
          trees: state.trees.map((tree) => (tree.id === treeId ? { ...tree, name: name.trim() || tree.name } : tree)),
        },
        state,
      ),
    );
  },

  selectPerson: (personId) => set({ selectedPersonId: personId }),

  addFirstPerson: (draft) => {
    set((state) =>
      updateActiveTree(state, (tree) => {
        const person = { id: createId("person"), ...draft };
        return { ...tree, nodes: [person] };
      }),
    );
  },

  addChild: (parentId, draft) => {
    set((state) =>
      updateActiveTree(state, (tree) => {
        const child = { id: createId("person"), ...draft };
        const relationship: FamilyEdge = {
          id: edgeId(parentId, child.id),
          source: parentId,
          target: child.id,
          type: "parent-child",
        };
        return { ...tree, nodes: [...tree.nodes, child], edges: [...tree.edges, relationship] };
      }),
    );
  },

  addParent: (childId, draft) => {
    set((state) =>
      updateActiveTree(state, (tree) => {
        const parent = { id: createId("person"), ...draft };
        const relationship: FamilyEdge = {
          id: edgeId(parent.id, childId),
          source: parent.id,
          target: childId,
          type: "parent-child",
        };
        return { ...tree, nodes: [...tree.nodes, parent], edges: [...tree.edges, relationship] };
      }),
    );
  },

  updatePerson: (personId, draft) => {
    set((state) =>
      updateActiveTree(state, (tree) => ({
        ...tree,
        nodes: tree.nodes.map((person) => (person.id === personId ? { ...person, ...draft } : person)),
      })),
    );
  },

  deletePerson: (personId) => {
    set((state) =>
      updateActiveTree(state, (tree) => ({
        ...tree,
        nodes: tree.nodes.filter((person) => person.id !== personId),
        edges: tree.edges.filter((edge) => edge.source !== personId && edge.target !== personId),
      })),
    );
    set({ selectedPersonId: null, searchMatchId: null });
  },

  setSearchQuery: (query) => {
    const normalized = query.trim().toLowerCase();
    const match = normalized
      ? get()
          .getActiveTree()
          ?.nodes.find((person) => person.name.toLowerCase().includes(normalized))
      : undefined;
    set({ searchQuery: query, searchMatchId: match?.id ?? null, selectedPersonId: match?.id ?? get().selectedPersonId });
  },

  replaceTrees: (trees) => {
    const cleanedTrees = trees.map((tree) => {
      const nodeIds = new Set(tree.nodes.map((person) => person.id));
      const safeEdges: FamilyEdge[] = [];

      tree.edges.forEach((edge) => {
        if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) return;
        if (hasDuplicateEdge(safeEdges, edge.source, edge.target)) return;
        if (wouldCreateCycle(safeEdges, edge.source, edge.target)) return;
        safeEdges.push({ ...edge, id: edge.id || edgeId(edge.source, edge.target), type: "parent-child" });
      });

      return { ...tree, edges: safeEdges };
    });

    set((state) =>
      persist(
        {
          trees: cleanedTrees,
          activeTreeId: cleanedTrees[0]?.id ?? null,
          selectedPersonId: null,
          searchQuery: "",
          searchMatchId: null,
        },
        state,
      ),
    );
  },
}));
