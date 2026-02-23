import * as React from "react";
import { Dialog } from "@base-ui/react";
import {
  CommandProvider,
  useCommandShortcutDefault,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  CommandSeparator,
  CommandLoading,
  useCommand,
  useCommandItem,
} from "@cmdi/core";
import type { CommandProviderProps } from "@cmdi/core";

// Main Command component
interface CommandProps extends CommandProviderProps {
  children: React.ReactNode;
  className?: string;
}

function CommandRoot({ children, className, ...props }: CommandProps) {
  return (
    <CommandProvider {...props}>
      <div className={className}>{children}</div>
    </CommandProvider>
  );
}

// Command Dialog - Base UI specific
interface CommandDialogProps extends CommandProviderProps {
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  contentClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

function CommandDialog({
  children,
  open,
  onOpenChange,
  defaultOpen,
  className,
  overlayClassName,
  contentClassName,
  ...props
}: CommandDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const handleOpenChange = React.useCallback(
    (newOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(newOpen);
      }
      onOpenChange?.(newOpen);
    },
    [isControlled, onOpenChange],
  );

  // Setup cmd+k shortcut
  useCommandShortcutDefault(() => handleOpenChange(true), !isOpen);

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop cmd-overlay="" className={overlayClassName} />
        <Dialog.Popup cmd-dialog="" className={contentClassName}>
          <CommandProvider {...props}>
            <div className={className}>{children}</div>
          </CommandProvider>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Export composed Command component with Dialog
export const Command = Object.assign(CommandRoot, {
  Dialog: CommandDialog,
  Input: CommandInput,
  List: CommandList,
  Item: CommandItem,
  Group: CommandGroup,
  Empty: CommandEmpty,
  Separator: CommandSeparator,
  Loading: CommandLoading,
});

// Export individual components
export {
  CommandRoot,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  CommandSeparator,
  CommandLoading,
  useCommand,
  useCommandItem,
  useCommandShortcutDefault,
};

// Re-export types from core
export type {
  CommandInputProps,
  CommandListProps,
  CommandItemProps,
  CommandGroupProps,
  CommandEmptyProps,
  CommandSeparatorProps,
  CommandLoadingProps,
} from "@cmdi/core";

// Export adapter-specific types
export type { CommandProps, CommandDialogProps };
