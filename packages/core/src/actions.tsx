import * as React from "react";
import { useOptionalCommandPalette } from "./context";
import { CommandItem } from "./components";
import type { CommandAction } from "./types";

interface PaletteActionRegistry {
  listeners: Set<() => void>;
  entries: Map<string, { actions: CommandAction[]; signature: string }>;
  snapshot: CommandAction[];
}

const registries = new Map<string, PaletteActionRegistry>();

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
  registry.snapshot = Array.from(registry.entries.values()).flatMap((entry) => entry.actions);
}

function emitRegistry(registry: PaletteActionRegistry) {
  for (const listener of registry.listeners) {
    listener();
  }
}

function validateAction(action: CommandAction) {
  const value = action.value ?? action.label;
  const onSelect = action.onSelect ?? action.perform;

  if (!action.id) {
    throw new Error("Command actions require an id.");
  }

  if (!value) {
    throw new Error(`Command action "${action.id}" requires a value.`);
  }

  if (!onSelect) {
    throw new Error(`Command action "${action.id}" requires an onSelect handler.`);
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
    .map((action) => [
      action.id,
      action.value ?? action.label ?? "",
      (action.keywords ?? []).join(","),
      action.disabled ? "1" : "0",
      action.className ?? "",
      action.forceMount ? "1" : "0",
    ].join("|"))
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
  const actions = typeof paletteOrActions === "string" ? maybeActions ?? [] : paletteOrActions;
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

export interface CommandActionsProps {
  palette?: string;
  className?: string;
}

export function CommandActions({ palette, className }: CommandActionsProps) {
  const resolvedPalette = useResolvedPalette(palette);
  const actions = React.useSyncExternalStore(
    React.useCallback((callback: () => void) => {
      const registry = getRegistry(resolvedPalette);
      registry.listeners.add(callback);
      return () => {
        registry.listeners.delete(callback);
        if (registry.entries.size === 0 && registry.listeners.size === 0) {
          registries.delete(resolvedPalette);
        }
      };
    }, [resolvedPalette]),
    React.useCallback(() => getRegistry(resolvedPalette).snapshot, [resolvedPalette]),
  );

  if (actions.length === 0) {
    return null;
  }

  return (
    <div cmd-actions="" className={className}>
      {actions.map((action) => {
        const value = action.value ?? action.label ?? "";
        const onSelect = action.onSelect ?? action.perform;

        return (
          <CommandItem
            key={action.id}
            value={value}
            keywords={action.keywords}
            disabled={action.disabled}
            onSelect={onSelect}
            className={action.className}
            icon={action.icon}
            shortcut={action.shortcut as React.ReactNode}
            forceMount={action.forceMount}
          >
            {action.children ?? value}
          </CommandItem>
        );
      })}
    </div>
  );
}
