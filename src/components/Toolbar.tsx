import { ChangeEvent, useRef } from "react";
import { useFamilyStore } from "../store/familyStore";
import { exportTrees, importTrees } from "../utils/storage";

export function Toolbar() {
  const trees = useFamilyStore((state) => state.trees);
  const searchQuery = useFamilyStore((state) => state.searchQuery);
  const setSearchQuery = useFamilyStore((state) => state.setSearchQuery);
  const replaceTrees = useFamilyStore((state) => state.replaceTrees);
  const inputRef = useRef<HTMLInputElement>(null);

  function exportJson() {
    const blob = new Blob([exportTrees(trees)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "family-trees.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function importJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    file
      .text()
      .then((text) => replaceTrees(importTrees(text)))
      .catch((error) => window.alert(error instanceof Error ? error.message : "无法导入数据，请检查 JSON 文件格式。"));
    event.target.value = "";
  }

  return (
    <header className="toolbar">
      <div className="search-field">
        <span>搜索</span>
        <input
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="按姓名搜索成员"
        />
      </div>
      <div className="toolbar__actions">
        <button className="secondary-button" onClick={exportJson}>
          导出数据
        </button>
        <button className="secondary-button" onClick={() => inputRef.current?.click()}>
          导入数据
        </button>
        <input ref={inputRef} className="hidden-file" type="file" accept="application/json" onChange={importJson} />
      </div>
    </header>
  );
}
