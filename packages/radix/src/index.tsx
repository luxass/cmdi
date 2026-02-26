import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CommandProvider,
  useCommandShortcutDefault,
  createPaletteActionsHook,
  createCommandStore,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  CommandSeparator,
  CommandLoading,
} from "@cmdi/core";
import type { CommandProviderProps, CommandStoreOptions } from "@cmdi/core";

// Command Root
interface CommandProps {
  children: React.ReactNode;
  className?: string;
  store: CommandProviderProps["store"];
}

function CommandRoot({ children, className, store }: CommandProps) {
  return (
    <CommandProvider store={store}>
      <div className={className}>{children}</div>
    </CommandProvider>
  );
}

// Command Dialog — Radix UI specific
interface CommandDialogProps {
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  contentClassName?: string;
  store: CommandProviderProps["store"];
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
  store,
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

  useCommandShortcutDefault(() => handleOpenChange(true), !isOpen);

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay cmd-overlay="" className={overlayClassName} />
        <Dialog.Content cmd-dialog="" className={contentClassName}>
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search for commands and actions
          </Dialog.Description>
          <CommandProvider store={store}>
            <div className={className}>{children}</div>
          </CommandProvider>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Composed Command object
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

// Factory for creating a palette instance bound to a single store
export function createCommandPalette(options?: CommandStoreOptions) {
  const store = createCommandStore(options);
  const usePaletteActions = createPaletteActionsHook(store);

  function CommandRootWithStore(props: Omit<CommandProps, "store">) {
    return <CommandRoot {...props} store={store} />;
  }

  function CommandDialogWithStore(props: Omit<CommandDialogProps, "store">) {
    return <CommandDialog {...props} store={store} />;
  }

  const PaletteCommand = Object.assign(CommandRootWithStore, {
    Dialog: CommandDialogWithStore,
    Input: CommandInput,
    List: CommandList,
    Item: CommandItem,
    Group: CommandGroup,
    Empty: CommandEmpty,
    Separator: CommandSeparator,
    Loading: CommandLoading,
  });

  return { Command: PaletteCommand, usePaletteActions };
}

// Re-exports from core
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
  createPaletteActionsHook,
  useCommandShortcutDefault,
  createCommandStore,
};

export type {
  CommandInputProps,
  CommandListProps,
  CommandItemProps,
  CommandGroupProps,
  CommandEmptyProps,
  CommandSeparatorProps,
  CommandLoadingProps,
} from "@cmdi/core";

export type { CommandProps, CommandDialogProps };
