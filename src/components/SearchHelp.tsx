import { useClipboard } from "@ark-ui/react/clipboard";
import { Portal } from "@ark-ui/react/portal";
import { Tooltip } from "@ark-ui/react/tooltip";
import { Check, CircleHelp, ClipboardCopy } from "lucide-react";
import { Fragment, useMemo } from "react";

import { DialogPanel } from "#components/DialogPanel.tsx";
import { QueryHighlight } from "#components/QueryHighlight.tsx";
import { useI18n } from "#i18n/index.tsx";
import type { RichMessage } from "#i18n/types.ts";
import type { Dataset, FieldInfo } from "#lib/data-types.ts";
import { groupFields } from "#lib/fields.ts";
import { buildSearchHelpText } from "#lib/query/help.ts";
import { buildFieldLookup } from "#lib/query/parse.ts";
import type { SuggestionEngine } from "#lib/query/suggest.ts";
import { tokenize } from "#lib/query/tokenize.ts";
import { QUERY_OPERATORS } from "#lib/query/types.ts";

const OPERATOR_COPY = ["help.copy.values", "help.copy.sets", "help.copy.literals"] as const;
const BLOCK_SUPPORT_COPY = ["help.copy.supports", "help.copy.placed", "help.copy.attach"] as const;

interface SearchHelpProps {
  dataset: Dataset;
  referenceDataset: Dataset;
  engine: SuggestionEngine;
  examples: string[];
  onInsert: (text: string) => void;
  onExample: (query: string) => void;
}

export function SearchHelp({ dataset, referenceDataset, engine, examples, onInsert, onExample }: SearchHelpProps) {
  const { t, richMessage } = useI18n();
  const fields = dataset.fields;
  const groups = groupFields(fields);
  const fieldLookup = useMemo(() => buildFieldLookup(fields), [fields]);

  return (
    <DialogPanel
      label={t("help.label")}
      title={t("help.title")}
      description={t("help.description")}
      closeLabel={t("help.close")}
      contentClassName="help-panel"
      icon={<CircleHelp size={16} />}
    >
      <CopyHelpButton dataset={referenceDataset} examples={examples} />

      <div className="help-section">
        <div className="help-label">{t("help.operators")}</div>
        <div className="help-tokens">
          {[...QUERY_OPERATORS, "IN [ … ]"].map(operator => (
            <code key={operator}>{operator}</code>
          ))}
        </div>
        {OPERATOR_COPY.map(key => (
          <p className="help-copy" key={key}>
            <HelpCopy message={richMessage(key)} />
          </p>
        ))}
      </div>

      {fields.some(field => field.key === "placementConditions") && (
        <div className="help-section">
          <div className="help-label">{t("help.blockSupport")}</div>
          <div className="help-examples">
            {[
              "supportsAbove torch",
              "supportsBelow torch",
              "supportsSide lever",
              "canBePlacedAbove stone",
              "canAttachTo stone",
            ].map(example => (
              <HelpExample key={example} query={example} fields={fieldLookup} engine={engine} onExample={onExample} />
            ))}
          </div>
          {BLOCK_SUPPORT_COPY.map(key => (
            <p className="help-copy" key={key}>
              <HelpCopy message={richMessage(key)} />
            </p>
          ))}
        </div>
      )}

      <div className="help-section">
        <div className="help-label">{t("help.examples")}</div>
        <div className="help-examples">
          {examples.map(example => (
            <HelpExample key={example} query={example} fields={fieldLookup} engine={engine} onExample={onExample} />
          ))}
        </div>
      </div>

      <div className="help-section">
        <div className="help-label">{t("help.properties")}</div>
        {[...groups.entries()].map(([group, items]) => (
          <div className="help-field-group" key={group}>
            <span className="help-field-group-label">{group}</span>
            <div className="help-field-list">
              {items.map(field => (
                <Tooltip.Root key={field.key} positioning={{ placement: "top", gutter: 4, strategy: "fixed" }}>
                  <Tooltip.Trigger asChild>
                    <button type="button" className="help-field" onClick={() => onInsert(`${field.key} `)}>
                      {field.label}
                    </button>
                  </Tooltip.Trigger>
                  {field.description && (
                    <Portal>
                      <Tooltip.Positioner className="tooltip-positioner">
                        <Tooltip.Content className="tooltip tooltip-description">{field.description}</Tooltip.Content>
                      </Tooltip.Positioner>
                    </Portal>
                  )}
                </Tooltip.Root>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DialogPanel>
  );
}

function CopyHelpButton({ dataset, examples }: { dataset: Dataset; examples: string[] }) {
  const { t } = useI18n();
  const helpText = useMemo(() => buildSearchHelpText(dataset, examples), [dataset, examples]);
  const clipboard = useClipboard({ value: helpText });

  return (
    <button type="button" className="button help-copy-button" aria-live="polite" onClick={() => void clipboard.copy()}>
      {clipboard.copied ? <Check size={14} /> : <ClipboardCopy size={14} />}
      {clipboard.copied ? t("help.copied") : t("help.copyForLlm")}
    </button>
  );
}

function HelpCopy({ message }: { message: RichMessage }) {
  return (
    <>
      {message.map((token, index) =>
        typeof token === "string" ? <Fragment key={index}>{token}</Fragment> : <code key={index}>{token.code}</code>,
      )}
    </>
  );
}

function HelpExample({
  query,
  fields,
  engine,
  onExample,
}: {
  query: string;
  fields: Map<string, FieldInfo>;
  engine: SuggestionEngine;
  onExample: (query: string) => void;
}) {
  const tokens = useMemo(() => tokenize(query), [query]);
  return (
    <button type="button" className="help-example" onClick={() => onExample(query)}>
      <QueryHighlight query={query} tokens={tokens} fields={fields} engine={engine} />
    </button>
  );
}
