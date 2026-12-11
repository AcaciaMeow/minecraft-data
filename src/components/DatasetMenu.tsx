import { useClipboard } from "@ark-ui/react/clipboard";
import { Menu } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { Download, EllipsisVertical, Link } from "lucide-react";

import { useI18n } from "#i18n/index.tsx";

interface DatasetMenuProps {
  onExport: () => void;
  shareUrl: string;
}

export function DatasetMenu({ onExport, shareUrl }: DatasetMenuProps) {
  const { t } = useI18n();
  const clipboard = useClipboard({ value: shareUrl });

  return (
    <Menu.Root
      positioning={{ placement: "bottom-end", strategy: "absolute" }}
      onSelect={details => {
        if (details.value === "share") void clipboard.copy();
        if (details.value === "export") onExport();
      }}
    >
      <Menu.Trigger className="button menu-button" aria-label={t("menu.more")}>
        <EllipsisVertical size={16} />
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className="menu-positioner">
          <Menu.Content className="menu">
            <Menu.Item value="share" className="menu-item">
              <Link size={14} />
              <Menu.ItemText>{t("menu.copyUrl")}</Menu.ItemText>
            </Menu.Item>
            <Menu.Item value="export" className="menu-item">
              <Download size={14} />
              <Menu.ItemText>{t("menu.export")}</Menu.ItemText>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
