import { Portal } from "@ark-ui/react/portal";
import { Tooltip } from "@ark-ui/react/tooltip";
import { CircleHelp } from "lucide-react";
import { Fragment } from "react";

import { DialogPanel } from "#components/DialogPanel.tsx";
import { useI18n } from "#i18n/index.tsx";
import type { RichMessage } from "#i18n/types.ts";
import type { FieldInfo } from "#lib/data-types.ts";
import { groupFields } from "#lib/fields.ts";
import { QUERY_OPERATORS } from "#lib/query/types.ts";

interface SearchHelpProps {
  fields: FieldInfo[];
  examples: string[];
  onInsert: (text: string) => void;
  onExample: (query: string) => void;
}

export function SearchHelp({ fields, examples, onInsert, onExample }: SearchHelpProps) {
  const { t, richMessage } = useI18n();
  const groups = groupFields(fields);

  return (
    <DialogPanel
      label={t("help.label")}
      title={t("help.title")}
      description={t("help.description")}
      closeLabel={t("help.close")}
      contentClassName="help-panel"
      icon={<CircleHelp size={16} />}
    >
      <div className="help-section">
        <div className="help-label">{t("help.operators")}</div>
        <div className="help-tokens">
          {[...QUERY_OPERATORS, "IN [ … ]"].map(operator => (
            <code key={operator}>{operator}</code>
          ))}
        </div>
        <p className="help-copy">
          <HelpCopy message={richMessage("help.copy")} />
        </p>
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
              <button key={example} type="button" className="help-example" onClick={() => onExample(example)}>
                {example}
              </button>
            ))}
          </div>
          <p className="help-copy">
            <HelpCopy message={richMessage("help.blockSupportCopy")} />
          </p>
        </div>
      )}

      <div className="help-section">
        <div className="help-label">{t("help.examples")}</div>
        <div className="help-examples">
          {examples.map(example => (
            <button key={example} type="button" className="help-example" onClick={() => onExample(example)}>
              {example}
            </button>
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
                  <Portal>
                    <Tooltip.Positioner className="tooltip-positioner">
                      <Tooltip.Content className="tooltip tooltip-description">{field.description}</Tooltip.Content>
                    </Tooltip.Positioner>
                  </Portal>
                </Tooltip.Root>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DialogPanel>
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
