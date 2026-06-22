import { Handle, NodeProps, Position } from "reactflow";
import { Person } from "../models/types";

const genderLabel = {
  male: "男",
  female: "女",
  unknown: "未知",
};

export function PersonNode({ data, selected }: NodeProps<Person & { highlighted?: boolean }>) {
  return (
    <div className={`person-node ${selected ? "selected" : ""} ${data.highlighted ? "highlighted" : ""}`}>
      <Handle type="target" position={Position.Left} />
      <div className="person-node__top">
        <strong>{data.name || "未命名成员"}</strong>
        <span className={`gender gender--${data.gender}`}>{genderLabel[data.gender]}</span>
      </div>
      <div className="person-node__date">{data.birthDate || "出生日期未知"}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
