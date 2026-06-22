import { useState } from "react";
import { useFamilyStore } from "../store/familyStore";
import { PersonDraft } from "../models/types";
import { PersonForm } from "./PersonForm";

type Mode = "idle" | "add-first" | "add-child" | "add-parent" | "edit";

const genderText = {
  male: "男",
  female: "女",
  unknown: "未知",
};

export function ActionPanel() {
  const activeTree = useFamilyStore((state) => state.getActiveTree());
  const selectedPerson = useFamilyStore((state) => state.getSelectedPerson());
  const addFirstPerson = useFamilyStore((state) => state.addFirstPerson);
  const addChild = useFamilyStore((state) => state.addChild);
  const addParent = useFamilyStore((state) => state.addParent);
  const updatePerson = useFamilyStore((state) => state.updatePerson);
  const deletePerson = useFamilyStore((state) => state.deletePerson);
  const [mode, setMode] = useState<Mode>("idle");

  function submit(draft: PersonDraft) {
    if (mode === "add-first") addFirstPerson(draft);
    if (mode === "add-child" && selectedPerson) addChild(selectedPerson.id, draft);
    if (mode === "add-parent" && selectedPerson) addParent(selectedPerson.id, draft);
    if (mode === "edit" && selectedPerson) updatePerson(selectedPerson.id, draft);
    setMode("idle");
  }

  if (!activeTree) {
    return <aside className="action-panel muted-panel">请先新建家族树，然后开始添加成员。</aside>;
  }

  if (mode !== "idle") {
    const titles = {
      "add-first": "添加第一位成员",
      "add-child": "添加子女",
      "add-parent": "添加父母",
      edit: "编辑成员",
      idle: "",
    };
    return (
      <aside className="action-panel">
        <PersonForm
          title={titles[mode]}
          submitLabel={mode === "edit" ? "保存" : "添加"}
          initial={mode === "edit" ? selectedPerson : undefined}
          onCancel={() => setMode("idle")}
          onSubmit={submit}
        />
      </aside>
    );
  }

  if (activeTree.nodes.length === 0) {
    return (
      <aside className="action-panel">
        <h2>{activeTree.name}</h2>
        <p className="panel-copy">这棵家族树还没有成员。</p>
        <button className="primary-button full-width" onClick={() => setMode("add-first")}>
          添加第一位成员
        </button>
      </aside>
    );
  }

  if (!selectedPerson) {
    return (
      <aside className="action-panel muted-panel">
        <h2>{activeTree.name}</h2>
        <p>请选择图中的成员，可继续添加父母或子女，也可以编辑资料或删除该成员。</p>
      </aside>
    );
  }

  return (
    <aside className="action-panel">
      <h2>{selectedPerson.name}</h2>
      <dl className="person-details">
        <div>
          <dt>性别</dt>
          <dd>{genderText[selectedPerson.gender]}</dd>
        </div>
        <div>
          <dt>出生日期</dt>
          <dd>{selectedPerson.birthDate || "未知"}</dd>
        </div>
      </dl>
      <div className="panel-actions">
        <button className="primary-button" onClick={() => setMode("add-child")}>
          添加子女
        </button>
        <button className="secondary-button" onClick={() => setMode("add-parent")}>
          添加父母
        </button>
        <button className="secondary-button" onClick={() => setMode("edit")}>
          编辑成员
        </button>
        <button
          className="danger-button"
          onClick={() => {
            if (
              window.confirm(
                "确定删除该成员吗？删除该成员只会删除本人，并移除与其相关的父子/母子关系，不会删除其子女或父母。",
              )
            ) {
              deletePerson(selectedPerson.id);
            }
          }}
        >
          删除成员
        </button>
      </div>
    </aside>
  );
}
