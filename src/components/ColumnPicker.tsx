import { Checkbox } from "@ark-ui/react/checkbox";
import { Popover } from "@ark-ui/react/popover";
import { Portal } from "@ark-ui/react/portal";
import { Tooltip } from "@ark-ui/react/tooltip";
import { Check, Columns3, RotateCcw, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";

import { useI18n } from "#i18n/index.tsx";
import type { FieldInfo } from "#lib/data-types.ts";
import { groupFields } from "#lib/fields.ts";
import { createFuse } from "#lib/fuzzy.ts";

interface ColumnPickerProps {
  fields: FieldInfo[];
  visibility: Record<string, boolean>;
  auto: boolean;
  onChange: (visibility: Record<string, boolean>) => void;
  onShowAll: () => void;
  onAuto: () => void;
  onReset: () => void;
}

export function ColumnPicker({ fields, visibility, auto, onChange, onShowAll, onAuto, onReset }: ColumnPickerProps) {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const searchId = "column-picker-search";
  const groups = useMemo(() => groupFields(fields), [fields]);
  const fieldFuse = useMemo(() => createFuse(fields, ["label", "key"]), [fields]);
  const matchedKeys = useMemo(() => {
    const needle = search.trim();
    if (!needle) return null;
    return new Set(fieldFuse.search(needle).map(result => result.item.key));
  }, [fieldFuse, search]);
  const visibleCount = fields.filter(field => visibility[field.key]).length;

  function toggle(key: string): void {
    const field = fields.find(candidate => candidate.key === key);
    if (!field || key === "name") return;
    onChange({ ...visibility, [key]: !visibility[key] });
  }

  function hideAll(): void {
    onChange(Object.fromEntries(fields.map(field => [field.key, field.key === "name"])));
  }

  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      positioning={{
        placement: "bottom-end",
        // Absolute keeps the open menu attached to the toolbar button as the page scrolls.
        strategy: "absolute",
      }}
      // Focus the search field without a scroll-into-view jump.
      initialFocusEl={() => document.getElementById(searchId)}
      onOpenChange={details => {
        if (details.open) setSearch("");
      }}
    >
      <Popover.Trigger className="button columns-button">
        <Columns3 size={15} />
        <span>{t("columns.button")}</span>
        <span className="button-badge">
          <span className="button-badge-count" style={{ minWidth: `${String(fields.length).length}ch` }}>
            {visibleCount}
          </span>
          /{fields.length}
        </span>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner className="popover-positioner">
          <Popover.Content className="popover column-panel">
            <div className="popover-heading">
              <div>
                <Popover.Title className="popover-title">{t("columns.title")}</Popover.Title>
                <Popover.Description className="popover-description">{t("columns.description")}</Popover.Description>
              </div>
              <Popover.CloseTrigger className="icon-btn" aria-label={t("columns.close")}>
                <X size={15} />
              </Popover.CloseTrigger>
            </div>

            <input
              id={searchId}
              className="input"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t("columns.searchPlaceholder")}
              aria-label={t("columns.searchLabel")}
            />

            <div className="column-groups">
              {[...groups.entries()].map(([group, items]) => {
                const matching = matchedKeys ? items.filter(field => matchedKeys.has(field.key)) : items;
                if (matching.length === 0) return null;
                return (
                  <div className="column-group" key={group}>
                    <div className="column-group-label">{group}</div>
                    {matching.map(field => (
                      <Checkbox.Root
                        key={field.key}
                        className="checkbox-row"
                        checked={Boolean(visibility[field.key])}
                        disabled={field.key === "name"}
                        onCheckedChange={() => toggle(field.key)}
                      >
                        <Checkbox.Control className="checkbox-control">
                          <Checkbox.Indicator>
                            <Check size={11} strokeWidth={3} />
                          </Checkbox.Indicator>
                        </Checkbox.Control>
                        {/* The hidden input comes first so Tab reaches the checkbox before the help trigger. */}
                        <Checkbox.HiddenInput aria-labelledby={`field-${field.key}`} />
                        <Checkbox.Label className="checkbox-label">
                          <span className="checkbox-name">
                            <span className="checkbox-text" id={`field-${field.key}`}>
                              {field.label}
                            </span>
                            {field.description && (
                              <Tooltip.Root positioning={{ placement: "top", gutter: 4, strategy: "fixed" }}>
                                <Tooltip.Trigger asChild>
                                  <span
                                    className="checkbox-help"
                                    role="img"
                                    tabIndex={0}
                                    aria-label={field.description}
                                    onClick={event => {
                                      event.preventDefault();
                                      event.stopPropagation();
                                    }}
                                  >
                                    ?
                                  </span>
                                </Tooltip.Trigger>
                                <Portal>
                                  <Tooltip.Positioner className="tooltip-positioner">
                                    <Tooltip.Content className="tooltip tooltip-description">
                                      {field.description}
                                    </Tooltip.Content>
                                  </Tooltip.Positioner>
                                </Portal>
                              </Tooltip.Root>
                            )}
                          </span>
                          <span className="checkbox-count">{field.unit ?? t(`kind.${field.kind}`)}</span>
                        </Checkbox.Label>
                      </Checkbox.Root>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className="popover-footer column-footer">
              <button type="button" className="text-button" onClick={onShowAll}>
                {t("columns.showAll")}
              </button>
              <button type="button" className="text-button" onClick={hideAll}>
                {t("columns.hideAll")}
              </button>
              <button type="button" className="text-button" onClick={onReset}>
                <RotateCcw size={12} />
                {t("columns.defaults")}
              </button>
              <button
                type="button"
                className="text-button column-auto"
                aria-pressed={auto}
                onClick={onAuto}
                title={t("columns.autoTitle")}
              >
                <Sparkles size={12} />
                {t("columns.auto")}
              </button>
            </div>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
