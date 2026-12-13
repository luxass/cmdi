import {
  createContext,
  useContext,
  useId,
  useMemo,
  useSyncExternalStore,
  useCallback,
  useEffect,
} from "react";

import type { CommandProviderProps, CommandState, CommandStore } from "./types";

interface CommandContextValue {
  store: CommandStore;
  palette: string | null;
  listId: string;
}

const CommandContext = createContext<CommandContextValue | null>(null);

export function CommandProvider({ children, store, palette = null, listId }: CommandProviderProps) {
  const generatedListId = useId();
  const resolvedListId = listId ?? generatedListId;
  const value = useMemo(
    () => ({ store, palette, listId: resolvedListId }),
    [store, palette, resolvedListId],
  );

  return <CommandContext.Provider value={value}>{children}</CommandContext.Provider>;
}

/** Id shared by `Command.List` (its element id) and `Command.Input` (its `aria-controls`). */
export function useCommandListId(): string {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error("useCommandListId must be used within a CommandProvider");
  }
  return context.listId;
}

export function useStore(): CommandStore {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error("useStore must be used within a CommandProvider");
  }
  return context.store;
}

export function useOptionalCommandPalette(): string | null {
  return useContext(CommandContext)?.palette ?? null;
}

export function useCommandPalette(): string {
  const palette = useOptionalCommandPalette();
  if (!palette) {
    throw new Error("A palette id is required. Pass a palette prop or use a palette-bound helper.");
  }
  return palette;
}

const filteredIdSets = new WeakMap<string[], Set<string>>();

/**
 * Whether an item is in the current results, without scanning the results array.
 *
 * Every mounted item, group and action block asks this each time the store changes, and the store
 * changes once per item while a list mounts. With an array scan per question, mounting 2,000
 * items took about seven times longer than with this lookup. The set is built once per
 * `filteredIds` array; the store never changes an array in place, it replaces it.
 */
export function isInFilteredIds(state: CommandState, id: string): boolean {
  let ids = filteredIdSets.get(state.filteredIds);
  if (!ids) {
    ids = new Set(state.filteredIds);
    filteredIdSets.set(state.filteredIds, ids);
  }

  return ids.has(id);
}

export function useCommandState<T>(selector: (state: CommandState) => T): T {
  const store = useStore();
  const getSnapshot = () => selector(store.getSnapshot ? store.getSnapshot() : store.getState());

  // The third argument is the snapshot for server rendering. Without it React throws
  // "Missing getServerSnapshot" as soon as a palette is rendered on a server.
  return useSyncExternalStore(
    useCallback((callback) => store.subscribe(callback), [store]),
    getSnapshot,
    getSnapshot,
  );
}

const storesBatchingUntilMicrotask = new WeakSet<CommandStore>();

/**
 * Collects item registrations until the current task's microtasks run. Items that unmount in the
 * same commit then cost one store update instead of one each. Mounting is batched synchronously
 * by RegistrationBatchStart and RegistrationBatchEnd instead.
 */
function batchRegistrationsUntilMicrotask(store: CommandStore) {
  if (storesBatchingUntilMicrotask.has(store)) {
    return;
  }

  storesBatchingUntilMicrotask.add(store);
  store.beginRegistrationBatch();
  queueMicrotask(() => {
    storesBatchingUntilMicrotask.delete(store);
    store.endRegistrationBatch();
  });
}

/**
 * Place before the children whose items register. React runs the effects of siblings in order,
 * after the effects of their own children, so every item effect in between lands in one batch.
 */
export function RegistrationBatchStart() {
  const store = useStore();

  // No dependency list: this has to run in every commit that renders these children.
  useEffect(() => {
    store.beginRegistrationBatch();
  });

  return null;
}

/** Place after the children that RegistrationBatchStart precedes. */
export function RegistrationBatchEnd() {
  const store = useStore();

  useEffect(() => {
    store.endRegistrationBatch();
  });

  return null;
}

export function useCommandItem(
  value: string | undefined,
  keywords?: string[],
  disabled?: boolean,
  groupId?: string,
  inferValue?: () => string | undefined,
) {
  const store = useStore();
  const id = useId();
  // A primitive snapshot lets selection and visibility share one subscription.
  const status = useCommandState((state) => {
    if (state.search) {
      // An unregistered item without a value must render once so we can read its text.
      const visible = state.items.has(id) ? isInFilteredIds(state, id) : !value;
      if (!visible) {
        return "hidden";
      }
    }
    return state.selectedId === id ? "selected" : "visible";
  });
  const isSelected = status === "selected";
  const isVisible = status !== "hidden";
  // A remounted node needs its inferred data-value again. Explicit values are rendered by React.
  const inferOnMount = Boolean(inferValue && isVisible);

  // Callers usually write keywords as an array literal, which is a new array on every render.
  // Keying on the contents keeps the same array until a keyword actually changes.
  const keywordsKey = keywords ? JSON.stringify(keywords) : null;
  const stableKeywords = useMemo(() => keywords, [keywordsKey]);

  // Registering again updates the item in place. Unregistering on every change instead would
  // move the item to the end of the order and drop the selection when it was the selected one.
  useEffect(() => {
    const label = value || inferValue?.();
    if (label) {
      store.registerItem(id, { id, value: label, keywords: stableKeywords, disabled, groupId });
    } else {
      store.unregisterItem(id);
    }
  }, [id, value, stableKeywords, disabled, groupId, store, inferValue, inferOnMount]);

  useEffect(() => {
    return () => {
      batchRegistrationsUntilMicrotask(store);
      store.unregisterItem(id);
    };
  }, [id, store]);

  return { id, isSelected, isVisible };
}
