import type { ReactNode } from "react";

import type { FieldInfo } from "#lib/data-types.ts";
import { tokenClass } from "#lib/query/highlight.ts";
import type { SuggestionEngine } from "#lib/query/suggest.ts";
import type { QueryError, Token } from "#lib/query/types.ts";

interface QueryHighlightProps {
  query: string;
  tokens: Token[];
  error?: QueryError | null;
  fields: Map<string, FieldInfo>;
  engine: SuggestionEngine;
}

export function QueryHighlight({ query, tokens, error = null, fields, engine }: QueryHighlightProps): ReactNode {
  if (!query) return null;
  const parts: ReactNode[] = [];
  let previous = 0;

  tokens.forEach((token, index) => {
    if (token.start > previous) parts.push(query.slice(previous, token.start));
    const classes = [tokenClass(token, tokens, index, fields, engine)];
    if (error && token.start < error.end && token.end > error.start) classes.push("tok-error");
    if (token.unterminated) classes.push("tok-error");
    parts.push(
      <span className={classes.join(" ")} key={`${token.start}-${token.end}`}>
        {query.slice(token.start, token.end)}
      </span>,
    );
    previous = token.end;
  });

  if (previous < query.length) parts.push(query.slice(previous));
  return parts;
}
