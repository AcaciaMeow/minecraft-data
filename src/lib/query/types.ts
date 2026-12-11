export type ValueKind = "string" | "number" | "boolean" | "array" | "object" | "mixed";

export interface QueryField {
  key: string;
  kind: ValueKind;
  nullable: boolean;
  /** String values the field accepts besides its kind, such as sticky's `partial`. */
  literals?: readonly string[];
  label?: string;
  aliases?: readonly string[];
}

export const QUERY_OPERATORS = ["=", "!=", ">", ">=", "<", "<=", "~", "!~"] as const;
export type QueryOp = (typeof QUERY_OPERATORS)[number];

export type QueryValue = string | number | boolean | null;

interface CompareNode {
  type: "compare";
  field: string;
  op: QueryOp;
  value: QueryValue;
  start: number;
  end: number;
}

export interface InNode {
  type: "in";
  field: string;
  values: QueryValue[];
  start: number;
  end: number;
}

interface TextNode {
  type: "text";
  value: string;
  start: number;
  end: number;
}

interface AndNode {
  type: "and";
  left: QueryNode;
  right: QueryNode;
  start: number;
  end: number;
}

interface OrNode {
  type: "or";
  left: QueryNode;
  right: QueryNode;
  start: number;
  end: number;
}

interface NotNode {
  type: "not";
  operand: QueryNode;
  start: number;
  end: number;
}

export type QueryNode = CompareNode | InNode | TextNode | SupportNode | AndNode | OrNode | NotNode;

/** Visits a query tree depth-first, parents before children. */
export function walkQuery(node: QueryNode | null, visit: (node: QueryNode) => void): void {
  if (!node) return;
  visit(node);
  if (node.type === "and" || node.type === "or") {
    walkQuery(node.left, visit);
    walkQuery(node.right, visit);
  } else if (node.type === "not") {
    walkQuery(node.operand, visit);
  }
}

export const SUPPORT_TERMS = [
  "supportsAbove",
  "supportsBelow",
  "supportsSide",
  "canBePlacedAbove",
  "canBePlacedBelow",
  "canBePlacedSide",
  "canAttachTo",
] as const;
export type SupportTerm = (typeof SUPPORT_TERMS)[number];

interface SupportNode {
  type: "support";
  term: SupportTerm;
  block: string;
  start: number;
  end: number;
}

type TokenType =
  | "ident"
  | "number"
  | "string"
  | "op"
  | "lparen"
  | "rparen"
  | "lbracket"
  | "rbracket"
  | "comma"
  | "invalid";

export interface Token {
  type: TokenType;
  value: string;
  start: number;
  end: number;
  unterminated?: boolean;
}

export interface QueryError {
  message: string;
  start: number;
  end: number;
  field?: string;
}

export interface ParsedQuery {
  ast: QueryNode | null;
  error: QueryError | null;
  tokens: Token[];
}

export interface RowLike {
  id?: unknown;
  name?: unknown;
  family?: unknown;
  [key: string]: unknown;
}
