import type { ReactNode } from "react";

import { useI18n } from "#i18n/index.tsx";
import type { FieldInfo } from "#lib/data-types.ts";
import { formatQueryValue } from "#lib/query/syntax.ts";
import type { QueryError, QueryNode } from "#lib/query/types.ts";

interface QueryPreviewProps {
  ast: QueryNode | null;
  error: QueryError | null;
  errorSuggestion: string | null;
  fields: FieldInfo[];
  isStale: boolean;
  onSelectSpan: (start: number, end: number) => void;
  /** Rendered after the expression, e.g. the active column filters. */
  trailing?: ReactNode;
}

export function QueryPreview({
  ast,
  error,
  errorSuggestion,
  fields,
  isStale,
  onSelectSpan,
  trailing,
}: QueryPreviewProps) {
  const { t } = useI18n();
  const labels = new Map(fields.map(field => [field.key, field.label]));

  return (
    <div className="query-preview">
      <div className="query-preview-expression">
        {error ? (
          <span className="query-error">
            {error.message}
            {errorSuggestion ? (
              <span className="query-error-hint"> {t("query.errorHint", { suggestion: errorSuggestion })}</span>
            ) : null}
            {isStale ? <span className="query-error-hint"> {t("query.stale")}</span> : null}
          </span>
        ) : ast ? (
          <PreviewNode node={ast} labels={labels} onSelectSpan={onSelectSpan} />
        ) : (
          <span className="query-hint">{t("query.hint")}</span>
        )}
      </div>
      {trailing && (error || ast) && <span className="query-status-divider" aria-hidden="true" />}
      {trailing}
    </div>
  );
}

type ParentKind = "and" | "or" | "not" | undefined;

function PreviewNode({
  node,
  labels,
  onSelectSpan,
  parent,
}: {
  node: QueryNode;
  labels: Map<string, string>;
  onSelectSpan: (start: number, end: number) => void;
  parent?: ParentKind;
}): ReactNode {
  if (node.type === "compare") {
    return (
      <button type="button" className="preview-chip" onClick={() => onSelectSpan(node.start, node.end)}>
        {labels.get(node.field) ?? node.field} {node.op} {formatQueryValue(node.value)}
      </button>
    );
  }

  if (node.type === "in") {
    return (
      <button type="button" className="preview-chip" onClick={() => onSelectSpan(node.start, node.end)}>
        {labels.get(node.field) ?? node.field} IN [{node.values.map(formatQueryValue).join(", ")}]
      </button>
    );
  }

  if (node.type === "text") {
    return (
      <button
        type="button"
        className="preview-chip preview-chip-text"
        onClick={() => onSelectSpan(node.start, node.end)}
      >
        “{node.value}”
      </button>
    );
  }

  if (node.type === "support") {
    return (
      <button type="button" className="preview-chip" onClick={() => onSelectSpan(node.start, node.end)}>
        {node.term} {node.block}
      </button>
    );
  }

  if (node.type === "not") {
    return (
      <span className="preview-group">
        <span className="preview-connector">NOT</span> {renderChild(node.operand, labels, onSelectSpan, "not")}
      </span>
    );
  }

  const parens = needsParens(node.type, parent);
  const content = (
    <>
      {renderChild(node.left, labels, onSelectSpan, node.type)}
      <span className="preview-connector">{node.type === "and" ? "AND" : "OR"}</span>
      {renderChild(node.right, labels, onSelectSpan, node.type)}
    </>
  );

  return (
    <span className="preview-group">
      {parens ? "(" : null}
      {content}
      {parens ? ")" : null}
    </span>
  );
}

// Group mixed AND/OR for readability; chains of the same operator stay flat.
function needsParens(kind: "and" | "or", parent: ParentKind): boolean {
  if (parent === "not") return true;
  return parent !== undefined && parent !== kind;
}

function renderChild(
  node: QueryNode,
  labels: Map<string, string>,
  onSelectSpan: (start: number, end: number) => void,
  parent: ParentKind,
): ReactNode {
  return <PreviewNode node={node} labels={labels} onSelectSpan={onSelectSpan} parent={parent} />;
}
