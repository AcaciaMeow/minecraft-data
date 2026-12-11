import type { CSSProperties } from "react";

import { formatNumber } from "#i18n/core.ts";
import { useI18n } from "#i18n/index.tsx";
import { valueBadge } from "#lib/cell-fill.ts";
import { lookupMapColor } from "#lib/map-colors.ts";
import { displayValue } from "#lib/query/evaluate.ts";
import { isRangeValue, rangeLabel } from "#lib/range.ts";

import { PlacementConditions } from "./PlacementConditions.tsx";

export type MapColors = Record<string, string>;

export function ArrayCells({ items, numeric }: { items: string[]; numeric: boolean }) {
  return (
    <span className={`array-cells${numeric ? " is-numeric" : " is-vertical"}`}>
      {items.map(item => (
        <span className="array-cell" key={item}>
          <span className="array-cell-text">{item}</span>
        </span>
      ))}
    </span>
  );
}

export function MapColor({ value, mapColors }: { value: string; mapColors: MapColors }) {
  const color = lookupMapColor(mapColors, value);
  return (
    <span className="cell-map-color">
      {color && <span className="map-color-dot" style={{ "--map-color": color } as CSSProperties} aria-hidden="true" />}
      {value}
    </span>
  );
}

export function ConditionalValueView({
  value,
  fieldKey,
  range,
  mapColors,
}: {
  value: unknown;
  fieldKey: string;
  range?: boolean;
  mapColors: MapColors;
}) {
  useI18n();
  if (value === null || value === undefined) return <span className="cell-missing">—</span>;
  if (isRangeValue(range, value)) return <span className="cell-range">{rangeLabel(value)}</span>;
  const badge = valueBadge(value, fieldKey);
  if (badge) {
    return (
      <span className={badge.className} data-value={badge.dataValue}>
        {badge.label}
      </span>
    );
  }
  if (typeof value === "number") return formatNumber(value);
  if (Array.isArray(value)) {
    if (fieldKey === "placementConditions") return <PlacementConditions value={value} />;
    if (value.length === 0) return <span className="cell-missing">—</span>;
    const numeric = value.every((item): item is number => typeof item === "number");
    const items = value.map(item => (numeric ? formatNumber(item) : displayValue(item)));
    return <ArrayCells items={items} numeric={numeric} />;
  }
  if (fieldKey === "mapColor" && typeof value === "string") return <MapColor value={value} mapColors={mapColors} />;
  return String(value);
}
