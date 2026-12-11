import type { Dataset, FieldInfo } from "#lib/data-types.ts";

import { localeDefinition } from "./locales.ts";

function localizeField(dataset: Dataset, field: FieldInfo, locale: string): FieldInfo {
  const definition = localeDefinition(locale);
  const override = definition.fields?.[dataset.name]?.[field.key];
  return {
    ...field,
    group: definition.fieldGroups[field.group] ?? field.group,
    label: override?.label ?? field.label,
    description: override?.description ?? field.description,
  };
}

/** A display copy of the dataset with translated field metadata and a fresh facet cache. */
export function localizeDataset(dataset: Dataset, locale: string): Dataset {
  return {
    ...dataset,
    fields: dataset.fields.map(field => localizeField(dataset, field, locale)),
    facets: new Map(),
  };
}
