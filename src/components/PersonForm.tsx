import { FormEvent, useState } from "react";
import { Gender, PersonDraft } from "../models/types";

interface PersonFormProps {
  title: string;
  initial?: PersonDraft;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (draft: PersonDraft) => void;
}

export function PersonForm({ title, initial, submitLabel, onCancel, onSubmit }: PersonFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [gender, setGender] = useState<Gender>(initial?.gender ?? "unknown");
  const [birthDate, setBirthDate] = useState(initial?.birthDate ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({ name: name.trim() || "未命名成员", gender, birthDate });
  }

  return (
    <form className="panel-form" onSubmit={submit}>
      <div className="panel-form__header">
        <h2>{title}</h2>
        <button type="button" className="icon-button" onClick={onCancel} aria-label="关闭">
          ×
        </button>
      </div>
      <label>
        姓名
        <input value={name} onChange={(event) => setName(event.target.value)} autoFocus />
      </label>
      <label>
        性别
        <select value={gender} onChange={(event) => setGender(event.target.value as Gender)}>
          <option value="unknown">未知</option>
          <option value="female">女</option>
          <option value="male">男</option>
        </select>
      </label>
      <label>
        出生日期
        <input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
      </label>
      <div className="button-row">
        <button type="button" className="secondary-button" onClick={onCancel}>
          取消
        </button>
        <button type="submit" className="primary-button">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
