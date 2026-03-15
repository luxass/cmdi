import {
  createContext,
  useContext,
  useId,
  useSyncExternalStore,
  useCallback,
  useEffect,
  useRef,
} from "react";
import type {
  CommandProviderProps,
  CommandState,
  CommandStore,
} from "./types";

interface CommandContextValue {
  store: CommandStore;
  palette: string | null;
}

const CommandContext = createContext<CommandContextValue | null>(null);

export function CommandProvider({
  children,
  store,
  palette = null,
}: CommandProviderProps) {
  return (
    <CommandContext.Provider value={{ store, palette }}>
      {children}
    </CommandContext.Provider>
  );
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

export function useCommandState<T>(selector: (state: CommandState) => T): T {
  const store = useStore();
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  const lastRef = useRef<T>(selectorRef.current(store.getState()));

  const getSnapshot = useCallback(() => {
    const next = selectorRef.current(store.getState());
    if (!Object.is(next, lastRef.current)) {
      lastRef.current = next;
    }
    return lastRef.current;
  }, [store]);

  return useSyncExternalStore(
    useCallback((callback) => store.subscribe(callback), [store]),
    getSnapshot,
  );
}

export function useCommandItem(
  value: string | undefined,
  keywords?: string[],
  disabled?: boolean,
  groupId?: string,
) {
  const store = useStore();
  const id = useId();
  const isSelected = useCommandState((state) => state.selectedId === id);
  const isVisible = useCommandState((state) => (value ? state.filteredIds.includes(id) : true));

  useEffect(() => {
    if (!value) {
      return;
    }

    store.registerItem(id, { id, value, keywords, disabled, groupId });
    return () => store.unregisterItem(id);
  }, [id, value, keywords, disabled, groupId, store]);

  return { id, isSelected, isVisible };
}
