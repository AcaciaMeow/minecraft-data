import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { Tooltip } from "@ark-ui/react/tooltip";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface DialogPanelProps {
  label: string;
  title: string;
  description: string;
  closeLabel: string;
  icon: ReactNode;
  contentClassName: string;
  children: ReactNode;
}

export function DialogPanel({
  label,
  title,
  description,
  closeLabel,
  icon,
  contentClassName,
  children,
}: DialogPanelProps) {
  return (
    <Dialog.Root lazyMount unmountOnExit>
      <Tooltip.Root positioning={{ placement: "bottom", strategy: "fixed" }}>
        <Tooltip.Trigger asChild>
          <Dialog.Trigger className="icon-btn" aria-label={label}>
            {icon}
          </Dialog.Trigger>
        </Tooltip.Trigger>
        <Portal>
          <Tooltip.Positioner className="tooltip-positioner">
            <Tooltip.Content className="tooltip">{label}</Tooltip.Content>
          </Tooltip.Positioner>
        </Portal>
      </Tooltip.Root>
      <Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Positioner className="dialog-positioner">
          <Dialog.Content className={`dialog-content ${contentClassName}`}>
            <div className="popover-heading">
              <div>
                <Dialog.Title className="popover-title">{title}</Dialog.Title>
                <Dialog.Description className="popover-description">{description}</Dialog.Description>
              </div>
              <Dialog.CloseTrigger className="icon-btn" aria-label={closeLabel}>
                <X size={15} />
              </Dialog.CloseTrigger>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
