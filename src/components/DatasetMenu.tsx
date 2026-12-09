import { useClipboard } from "@ark-ui/react/clipboard";
import { Menu } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { Download, EllipsisVertical, Link } from "lucide-react";

interface DatasetMenuProps {
  onExport: () => void;
  shareUrl: string;
}

export function DatasetMenu({ onExport, shareUrl }: DatasetMenuProps) {
  const clipboard = useClipboard({ value: shareUrl });

  return (
    <Menu.Root
      positioning={{ placement: "bottom-end", strategy: "absolute" }}
      onSelect={details => {
        if (details.value === "share") void clipboard.copy();
        if (details.value === "export") onExport();
      }}
    >
      <Menu.Trigger className="button menu-button" aria-label="More actions">
        <EllipsisVertical size={16} />
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className="menu-positioner">
          <Menu.Content className="menu">
            <Menu.Item value="share" className="menu-item">
              <Link size={14} />
              <Menu.ItemText>Copy URL</Menu.ItemText>
            </Menu.Item>
            <Menu.Item value="export" className="menu-item">
              <Download size={14} />
              <Menu.ItemText>Export JSON of selection</Menu.ItemText>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
