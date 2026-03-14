import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CommandProvider,
  CommandPaletteProvider,
  useCommandShortcut,
  useCommandShortcutDefault,
  useCommandActions,
  createCommandStore,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  CommandSeparator,
  CommandLoading,
  CommandActions,
} from "@cmdi/core";
import type { CommandAction, CommandStoreOptions } from "@cmdi/core";

interface CommandRootSharedProps extends Omit<CommandStoreOptions, "initialSearch"> {
  children: React.ReactNode;
  className?: string;
  palette?: string;
  value?: string;
  defaultValue?: string;
  label?: string;
}

export interface CommandProps extends CommandRootSharedProps {}

export interface CommandDialogProps extends CommandRootSharedProps {
  overlayClassName?: string;
  contentClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

interface CreateCommandPaletteOptions extends Omit<CommandDialogProps, "children" | "open" | "onOpenChange" | "defaultOpen"> {}

let paletteCounter = 0;

function createPaletteId() {
  paletteCounter += 1;
  return `cmdi-radix-${paletteCounter}`;
}

function useManagedCommandStore({
  value,
  defaultValue,
  filter,
  shouldFilter,
  loop,
  onValueChange,
}: Pick<CommandRootSharedProps, "value" | "defaultValue" | "filter" | "shouldFilter" | "loop" | "onValueChange">) {
  const [store] = React.useState(() =>
    createCommandStore({
      initialSearch: value ?? defaultValue ?? "",
      filter,
      shouldFilter,
      loop,
      onValueChange,
    }),
  );

  React.useEffect(() => {
    store.configure({ filter, shouldFilter, loop, onValueChange });
  }, [filter, loop, onValueChange, shouldFilter, store]);

  React.useEffect(() => {
    if (value !== undefined) {
      store.setSearch(value);
    }
  }, [store, value]);

  return store;
}

function CommandRoot({
  children,
  className,
  palette,
  value,
  defaultValue,
  filter,
  shouldFilter,
  loop,
  onValueChange,
  label,
}: CommandProps) {
  const store = useManagedCommandStore({
    value,
    defaultValue,
    filter,
    shouldFilter,
    loop,
    onValueChange,
  });

  return (
    <CommandPaletteProvider palette={palette ?? null}>
      <CommandProvider store={store}>
        <div className={className} aria-label={label}>
          {children}
        </div>
      </CommandProvider>
    </CommandPaletteProvider>
  );
}

function CommandDialog({
  children,
  open,
  onOpenChange,
  defaultOpen,
  className,
  overlayClassName,
  contentClassName,
  palette,
  value,
  defaultValue,
  filter,
  shouldFilter,
  loop,
  onValueChange,
  label,
}: CommandDialogProps) {
  const store = useManagedCommandStore({
    value,
    defaultValue,
    filter,
    shouldFilter,
    loop,
    onValueChange,
  });
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay cmd-overlay="" className={overlayClassName} />
        <Dialog.Content cmd-dialog="" className={contentClassName}>
          <Dialog.Title className="sr-only">{label ?? "Command Palette"}</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search for commands and actions
          </Dialog.Description>
          <CommandPaletteProvider palette={palette ?? null}>
            <CommandProvider store={store}>
              <div className={className}>{children}</div>
            </CommandProvider>
          </CommandPaletteProvider>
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
  Actions: CommandActions,
});

export function createCommandPalette(options: CreateCommandPaletteOptions = {}) {
  const palette = options.palette ?? createPaletteId();

  function CommandRootWithPalette(props: CommandProps) {
    return <CommandRoot {...options} {...props} palette={props.palette ?? palette} />;
  }

  function CommandDialogWithPalette(props: CommandDialogProps) {
    return <CommandDialog {...options} {...props} palette={props.palette ?? palette} />;
  }

  function usePaletteActions(actions: CommandAction[]) {
    useCommandActions(palette, actions);
  }

  const PaletteCommand = Object.assign(CommandRootWithPalette, {
    Dialog: CommandDialogWithPalette,
    Input: CommandInput,
    List: CommandList,
    Item: CommandItem,
    Group: CommandGroup,
    Empty: CommandEmpty,
    Separator: CommandSeparator,
    Loading: CommandLoading,
    Actions: CommandActions,
  });

  return { Command: PaletteCommand, usePaletteActions, palette };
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
  CommandActions,
  createCommandStore,
  useCommandShortcut,
  useCommandShortcutDefault,
  useCommandActions,
};

export type {
  CommandAction,
  CommandActionsProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandItemProps,
  CommandListProps,
  CommandLoadingProps,
  CommandSeparatorProps,
} from "@cmdi/core";
