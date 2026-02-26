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
  CommandAction,
  CommandProviderProps,
  CommandState,
  CommandStore,
} from "./types";

const CommandContext = createContext<CommandStore | null>(null);

export function CommandProvider({ children, store }: CommandProviderProps) {
  return <CommandContext.Provider value={store}>{children}</CommandContext.Provider>;
}

export function useStore(): CommandStore {
  const store = useContext(CommandContext);
  if (!store) {
    throw new Error("useStore must be used within a CommandProvider");
  }
  return store;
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
  value: string,
  keywords?: string[],
  disabled?: boolean,
  groupId?: string,
) {
  const store = useStore();
  const id = useId();
  const isSelected = useCommandState((state) => state.selectedId === id);
  const isVisible = useCommandState((state) => state.filteredIds.includes(id));

  useEffect(() => {
    store.registerItem(id, { id, value, keywords, disabled, groupId });
    return () => store.unregisterItem(id);
  }, [id, value, keywords, disabled, groupId, store]);

  return { id, isSelected, isVisible };
}

export function createPaletteActionsHook(store: CommandStore) {
  return function usePaletteActions(actions: CommandAction[]) {
    const id = useId();

    useEffect(() => {
      store.registerActions(id, actions);
      return () => store.unregisterActions(id);
    }, [actions, id]);
  };
}
