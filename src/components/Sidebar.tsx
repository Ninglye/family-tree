import { useState } from "react";
import { useFamilyStore } from "../store/familyStore";

export function Sidebar() {
  const trees = useFamilyStore((state) => state.trees);
  const activeTreeId = useFamilyStore((state) => state.activeTreeId);
  const createTree = useFamilyStore((state) => state.createTree);
  const deleteTree = useFamilyStore((state) => state.deleteTree);
  const switchTree = useFamilyStore((state) => state.switchTree);
  const renameTree = useFamilyStore((state) => state.renameTree);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">族</span>
        <div>
          <h1>族谱关系管理</h1>
          <p>{trees.length} 个家族树</p>
        </div>
      </div>

      <button className="primary-button full-width" onClick={() => createTree()}>
        + 新建家族树
      </button>

      <div className="tree-list">
        {trees.map((tree) => (
          <div key={tree.id} className={`tree-list__item ${tree.id === activeTreeId ? "active" : ""}`}>
            {editingId === tree.id ? (
              <input
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                onBlur={() => {
                  renameTree(tree.id, draftName);
                  setEditingId(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    renameTree(tree.id, draftName);
                    setEditingId(null);
                  }
                }}
                autoFocus
              />
            ) : (
              <button className="tree-list__name" onClick={() => switchTree(tree.id)}>
                <span>{tree.name}</span>
                <small>{tree.nodes.length} 位成员</small>
              </button>
            )}
            <div className="tree-list__actions">
              <button
                className="icon-button"
                onClick={() => {
                  setEditingId(tree.id);
                  setDraftName(tree.name);
                }}
                aria-label="重命名家族树"
              >
                改
              </button>
              <button
                className="icon-button danger"
                onClick={() => {
                  if (window.confirm(`确定删除「${tree.name}」吗？该操作会删除这整棵家族树。`)) {
                    deleteTree(tree.id);
                  }
                }}
                aria-label="删除家族树"
              >
                删
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
