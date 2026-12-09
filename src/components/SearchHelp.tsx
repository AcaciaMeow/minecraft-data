import { Portal } from "@ark-ui/react/portal";
import { Tooltip } from "@ark-ui/react/tooltip";
import { CircleHelp } from "lucide-react";

import { DialogPanel } from "#components/DialogPanel.tsx";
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
  const groups = groupFields(fields);

  return (
    <DialogPanel
      label="Search syntax help"
      title="Search syntax"
      description="Combine comparisons with logic. Adjacent conditions are treated as AND."
      closeLabel="Close help"
      contentClassName="help-panel"
      icon={<CircleHelp size={16} />}
    >
      <div className="help-section">
        <div className="help-label">Operators</div>
        <div className="help-tokens">
          {[...QUERY_OPERATORS, "IN [ … ]"].map(operator => (
            <code key={operator}>{operator}</code>
          ))}
        </div>
        <p className="help-copy">
          <code>~</code> means contains; on lists and conditional values it checks every element. Use{" "}
          <code>= null</code> for missing values; <code>!=</code> and <code>!~</code> match missing values too, so they
          agree with <code>NOT</code>. A numeric set such as <code>20, 40–100</code> matches <code>= 60</code> and{" "}
          <code>&gt;= 50</code> because at least one possible value satisfies the comparison. To require every value,
          exclude the opposite: <code>&lt;field&gt; &gt;= 50 AND NOT &lt;field&gt; &lt; 50</code>. A bare boolean
          property means true. Wrap free text containing spaces in quotes.
        </p>
      </div>

      {fields.some(field => field.key === "placementConditions") && (
        <div className="help-section">
          <div className="help-label">Block support</div>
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
            The row is the supporter and the value is the block being placed. <code>supportsAbove torch</code> means the
            block can hold a torch above it; <code>supportsBelow</code> and <code>supportsSide</code> do the same for
            the bottom and side faces. <code>canBePlacedAbove stone</code> flips it: the row is the block being placed
            and the value is the supporter. <code>canAttachTo stone</code> finds blocks that attach to it, such as
            levers, signs and lanterns. Block ids and tags are unprefixed.
          </p>
        </div>
      )}

      <div className="help-section">
        <div className="help-label">Examples</div>
        <div className="help-examples">
          {examples.map(example => (
            <button key={example} type="button" className="help-example" onClick={() => onExample(example)}>
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="help-section">
        <div className="help-label">Properties</div>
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
