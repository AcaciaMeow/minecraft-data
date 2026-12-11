import { Checkbox } from "@ark-ui/react/checkbox";
import { useTheme, type ThemeSelection } from "@wrksz/themes/client";
import { Check, Settings as SettingsIcon } from "lucide-react";

import { DialogPanel } from "#components/DialogPanel.tsx";
import { useSettings } from "#hooks/useSettings.tsx";

export function SettingsDialog() {
  const { settings, update } = useSettings();
  const { theme, setTheme } = useTheme();

  return (
    <DialogPanel
      label="Settings"
      title="Settings"
      description="Preferences are saved in this browser."
      closeLabel="Close settings"
      contentClassName="settings-dialog"
      icon={<SettingsIcon size={15} />}
    >
      <label className="setting-row setting-row-control">
        <span className="setting-copy">
          <span className="setting-title">Theme</span>
          <span className="setting-description">System / Light / Dark</span>
        </span>
        <select
          className="setting-select"
          value={theme ?? "system"}
          onChange={event => setTheme(event.target.value as ThemeSelection)}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <SettingRow
        title="Group families"
        description="Merge related entries, such as stairs, slabs and wool, or minecarts and boats, into one family row."
        checked={settings.groupFamilies}
        onChange={value => update({ groupFamilies: value })}
      />
      <SettingRow
        title="Compress family subtables"
        description="Show values and condition subtables at their natural height at the top of each family member instead of stretching them across the row."
        checked={settings.compressFamilyCells}
        onChange={value => update({ compressFamilyCells: value })}
      />
      <SettingRow
        title="Fit properties to filtered rows"
        description="Measure property widths from the filtered results instead of the full dataset."
        checked={settings.fitColumnsToFilter}
        onChange={value => update({ fitColumnsToFilter: value })}
      />
      <SettingRow
        title="Sticky name property"
        description="Keep the name property visible while scrolling the table sideways."
        checked={settings.stickyNameColumn}
        onChange={value => update({ stickyNameColumn: value })}
      />
      <SettingRow
        title="Show all conditional values"
        description="Turn off to show and search only conditional branches that match active property filters and the query."
        checked={settings.showAllConditionalValues}
        onChange={value => update({ showAllConditionalValues: value })}
      />
      <SettingRow
        title="Fill cells with value colors"
        description="Use the whole cell background for values that have a color instead of a badge."
        checked={settings.fillCellBackground}
        onChange={value => update({ fillCellBackground: value })}
      />
      <SettingRow
        title="Striped rows"
        description="Alternate row backgrounds to make wide rows easier to follow."
        checked={settings.stripedRows}
        onChange={value => update({ stripedRows: value })}
      />
    </DialogPanel>
  );
}

function SettingRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Checkbox.Root
      className="setting-row"
      checked={checked}
      onCheckedChange={details => onChange(Boolean(details.checked))}
    >
      <Checkbox.Control className="checkbox-control">
        <Checkbox.Indicator>
          <Check size={11} strokeWidth={3} />
        </Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label className="setting-copy">
        <span className="setting-title">{title}</span>
        <span className="setting-description">{description}</span>
      </Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  );
}
