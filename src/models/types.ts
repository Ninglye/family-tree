export type Gender = "male" | "female" | "unknown";

export interface Person {
  id: string;
  name: string;
  gender: Gender;
  birthDate: string;
}

export interface FamilyEdge {
  id: string;
  source: string;
  target: string;
  type: "parent-child";
}

export interface FamilyTree {
  id: string;
  name: string;
  nodes: Person[];
  edges: FamilyEdge[];
}

export type PersonDraft = Omit<Person, "id">;
