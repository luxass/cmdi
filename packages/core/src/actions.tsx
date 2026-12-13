import * as React from "react";

import { CommandItem, GroupContext, ListOrderContext } from "./components";
import {
  RegistrationBatchEnd,
  RegistrationBatchStart,
  hasVisibleGroup,
  useCommandState,
  useOptionalCommandPalette,
} from "./context";
import type { CommandAction } from "./types";
import { VirtualActions } from "./virtual-actions";

interface PaletteActionRegistry {
  listeners: Set<() => void>;
  entries: Map<string, { actions: CommandAction[]; signature: string }>;
  snapshot: CommandAction[];
}

const registries = new Map<string, PaletteActionRegistry>();

/**
 * What `Command.Actions` renders on a server. Actions register in effects, which do not run
 * there, so the list is always empty. A constant also keeps server rendering from creating
 * registries that nothing would ever clean up.
 */
const NO_ACTIONS: CommandAction[] = [];

function getServerActions() {
  return NO_ACTIONS;
}

function getRegistry(palette: string): PaletteActionRegistry {
  let registry = registries.get(palette);
  if (!registry) {
    registry = {
      listeners: new Set(),
      entries: new Map(),
      snapshot: [],
    };
    registries.set(palette, registry);
  }
  return registry;
}

function updateSnapshot(registry: PaletteActionRegistry) {
  registry.snapshot = Array.from(registry.entries.entries()).flatMap(([entryId, entry]) =>
    entry.actions.map((action, index) => ({
      ...action,
      // The snapshot is only rebuilt when an action's id, value, keywords, or disabled flag
      // changes, so the rendered list does not update on every render of the registering
      // component. Looking the handler up when it runs keeps onSelect from calling a closure
      // from an older render.
      onSelect: () => {
        registry.entries.get(entryId)?.actions[index]?.onSelect();
      },
    })),
  );
}

function emitRegistry(registry: PaletteActionRegistry) {
  for (const listener of registry.listeners) {
    listener();
  }
}

function validateAction(action: CommandAction) {
  if (!action.value) {
    throw new Error(`Command action requires a value.`);
  }

  if (!action.onSelect) {
    throw new Error(`Command action "${action.value}" requires an onSelect handler.`);
  }
}

function useResolvedPalette(palette?: string) {
  const inheritedPalette = useOptionalCommandPalette();
  const resolvedPalette = palette ?? inheritedPalette;

  if (!resolvedPalette) {
    throw new Error(
      "A palette id is required. Pass a palette argument to useCommandActions or a palette prop to Command.Actions.",
    );
  }

  return resolvedPalette;
}

function getActionSignature(actions: CommandAction[]) {
  return actions
    .map((action) =>
      [
        action.id ?? action.value,
        action.value,
        (action.keywords ?? []).join(","),
        action.disabled ? "1" : "0",
      ].join("|"),
    )
    .join("::");
}

export function useCommandActions(palette: string, actions: CommandAction[]): void;
export function useCommandActions(actions: CommandAction[]): void;
export function useCommandActions(
  paletteOrActions: string | CommandAction[],
  maybeActions?: CommandAction[],
) {
  const palette = useResolvedPalette(
    typeof paletteOrActions === "string" ? paletteOrActions : undefined,
  );
  const actions = typeof paletteOrActions === "string" ? (maybeActions ?? []) : paletteOrActions;
  const entryId = React.useId();
  const signature = getActionSignature(actions);

  actions.forEach(validateAction);

  React.useEffect(() => {
    const registry = getRegistry(palette);
    registry.entries.set(entryId, {
      actions,
      signature,
    });
    updateSnapshot(registry);
    emitRegistry(registry);

    return () => {
      registry.entries.delete(entryId);
      updateSnapshot(registry);
      emitRegistry(registry);

      if (registry.entries.size === 0 && registry.listeners.size === 0) {
        registries.delete(palette);
      }
    };
  }, [entryId, palette]);

  React.useEffect(() => {
    const registry = getRegistry(palette);
    const entry = registry.entries.get(entryId);

    if (!entry) {
      return;
    }

    const shouldEmit = entry.signature !== signature;
    entry.actions = actions;
    entry.signature = signature;

    if (shouldEmit) {
      updateSnapshot(registry);
      emitRegistry(registry);
    }
  }, [actions, entryId, palette, signature]);
}

export interface CommandActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  palette?: string;
  /** Render only the viewport, overscan and active option inside a scrollable Command.List. */
  virtualized?: boolean;
  /** Fixed row height in pixels for virtualized actions. Defaults to 32. */
  itemHeight?: number;
  /** Extra rows on each side of the viewport. Defaults to 4. */
  overscan?: number;
}

export const CommandActions = React.forwardRef<HTMLDivElement, CommandActionsProps>(
  function CommandActions({ palette, virtualized, itemHeight, overscan, ...props }, ref) {
    const resolvedPalette = useResolvedPalette(palette);
    const actions = React.useSyncExternalStore(
      React.useCallback(
        (callback: () => void) => {
          const registry = getRegistry(resolvedPalette);
          registry.listeners.add(callback);
          return () => {
            registry.listeners.delete(callback);
            if (registry.entries.size === 0 && registry.listeners.size === 0) {
              registries.delete(resolvedPalette);
            }
          };
        },
        [resolvedPalette],
      ),
      React.useCallback(() => getRegistry(resolvedPalette).snapshot, [resolvedPalette]),
      getServerActions,
    );

    if (virtualized) {
      if (!actions.length) return null;
      return (
        <VirtualActions
          {...props}
          ref={ref}
          actions={actions}
          itemHeight={itemHeight}
          overscan={overscan}
        />
      );
    }
    return <MountedActions {...props} ref={ref} actions={actions} />;
  },
);

interface MountedActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  actions: CommandAction[];
}

const MountedActions = React.forwardRef<HTMLDivElement, MountedActionsProps>(
  function MountedActions({ actions, className, ...props }, ref) {
    // Inside a Command.Group the actions belong to that group, which already hides itself.
    // Outside a group the block is its own unit, so it hides itself while no action matches.
    const enclosingGroupId = React.useContext(GroupContext);

    // Reordering keyed actions changes the DOM without registering any new items.
    const requestOrderCheck = React.useContext(ListOrderContext);
    const previousActions = React.useRef(actions);
    React.useLayoutEffect(() => {
      const previous = previousActions.current;
      previousActions.current = actions;
      // Initial registration and removal already cause the list to sync.
      if (previous !== actions && previous.length && actions.length) requestOrderCheck?.();
    }, [actions, requestOrderCheck]);

    const ownBlockId = React.useId();
    const blockId = enclosingGroupId ?? ownBlockId;
    const hasVisibleItem = useCommandState((state) => hasVisibleGroup(state, blockId));

    // Registration changes the block's visibility. Reuse its children while the
    // action snapshot is unchanged instead of rendering every item a second time.
    const actionItems = React.useMemo(
      () =>
        actions.map((action) => (
          <CommandItem
            key={action.id ?? action.value}
            value={action.value}
            keywords={action.keywords}
            disabled={action.disabled}
            onSelect={() => action.onSelect()}
          >
            {action.value}
          </CommandItem>
        )),
      [actions],
    );

    if (actions.length === 0) {
      return null;
    }

    return (
      <GroupContext.Provider value={blockId}>
        <div ref={ref} cmd-actions="" className={className} hidden={!hasVisibleItem} {...props}>
          <RegistrationBatchStart />
          {actionItems}
          <RegistrationBatchEnd />
        </div>
      </GroupContext.Provider>
    );
  },
);
