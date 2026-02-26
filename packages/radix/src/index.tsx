import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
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
  createCommandStore,
} from "@cmdi/core";
import type { CommandProviderProps, PaletteAction } from "@cmdi/core";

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

// Command Dialog - Radix UI specific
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
        <Dialog.Overlay cmd-overlay="" className={overlayClassName} />
        <Dialog.Content cmd-dialog="" className={contentClassName}>
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search for commands and actions
          </Dialog.Description>
          <CommandProvider {...props}>
            <div className={className}>{children}</div>
          </CommandProvider>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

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

export interface CreateCommandPaletteOptions {}

export function createCommandPalette(_options: CreateCommandPaletteOptions = {}) {
  const store = createCommandStore("");

  function usePaletteActions(actions: PaletteAction[]) {
    const id = React.useId();
    const normalized = React.useMemo(
      () =>
        actions.map((action) => {
          if (!action.id) {
            throw new Error("usePaletteActions: action.id is required");
          }
          const label = action.name ?? action.label;
          if (!label) {
            throw new Error("usePaletteActions: action.name is required");
          }
          if (!action.perform) {
            throw new Error("usePaletteActions: action.perform is required");
          }
          if (action.keywords !== undefined && !Array.isArray(action.keywords)) {
            throw new Error("usePaletteActions: action.keywords must be a string[]");
          }
          return {
            id: action.id,
            label,
            action: action.perform,
            icon: action.icon,
            keywords: action.keywords,
            disabled: action.enabled === false,
          };
        }),
      [actions],
    );

    React.useEffect(() => {
      store.registerActions(id, normalized);
      return () => store.unregisterActions(id);
    }, [id, normalized]);
  }

  function CommandRootWithStore(props: CommandProps) {
    return <CommandRoot {...props} store={store} />;
  }

  function CommandDialogWithStore(props: CommandDialogProps) {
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
