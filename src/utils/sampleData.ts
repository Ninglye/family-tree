import { FamilyTree } from "../models/types";

export const sampleTrees: FamilyTree[] = [
  {
    id: "tree_sample",
    name: "示例家族",
    nodes: [
      { id: "person_grandfather", name: "李伟", gender: "male", birthDate: "1948-03-12" },
      { id: "person_grandmother", name: "陈梅", gender: "female", birthDate: "1951-09-20" },
      { id: "person_father", name: "李军", gender: "male", birthDate: "1976-07-02" },
      { id: "person_child", name: "李安", gender: "unknown", birthDate: "2005-11-18" }
    ],
    edges: [
      { id: "edge_1", source: "person_grandfather", target: "person_father", type: "parent-child" },
      { id: "edge_2", source: "person_grandmother", target: "person_father", type: "parent-child" },
      { id: "edge_3", source: "person_father", target: "person_child", type: "parent-child" }
    ]
  }
];
