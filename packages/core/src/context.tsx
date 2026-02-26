import {
  createContext,
  useContext,
  useId,
  useSyncExternalStore,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import type {
  CommandAction,
  CommandContextValue,
  CommandItemData,
  CommandProviderProps,
  CommandState,
  CommandStore,
} from "./types";
import { fuzzySearch } from "./search";

export const CommandContext = createContext<CommandContextValue | null>(null);

type Store = CommandStore;

export function createCommandStore(
  initialValue: string,
  filter?: (value: string, search: string, keywords?: string[]) => number,
  shouldFilter: boolean = true,
  loop: boolean = true,
): Store {
  const listeners = new Set<() => void>();

  let state = {
    search: initialValue,
    selectedId: null as string | null,
    selectedValue: null as string | null,
    items: new Map<string, CommandItemData>(),
    filteredIds: [] as string[],
    loading: false,
    open: false,
    actions: [] as CommandAction[],
  };

  const actionRegistry = new Map<string, CommandAction[]>();

  function updateFilteredIds() {
    if (!shouldFilter || state.search === "") {
      state.filteredIds = Array.from(state.items.keys());
    } else {
      state.filteredIds = fuzzySearch(state.items, state.search, filter);
    }
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function getState() {
    return state;
  }

  return {
    getState,

    setSearch(value: string) {
      state = { ...state, search: value };
      updateFilteredIds();
      emit();
    },

    selectItem(id: string) {
      state = { ...state, selectedId: id };
      emit();
    },

    selectNext() {
      if (state.filteredIds.length === 0) return;

      const currentIndex = state.selectedId ? state.filteredIds.indexOf(state.selectedId) : -1;

      let nextIndex = currentIndex + 1;

      if (nextIndex >= state.filteredIds.length) {
        nextIndex = loop ? 0 : currentIndex;
      }

      state = { ...state, selectedId: state.filteredIds[nextIndex] };
      emit();
    },

    selectPrev() {
      if (state.filteredIds.length === 0) return;

      const currentIndex = state.selectedId ? state.filteredIds.indexOf(state.selectedId) : 0;

      let prevIndex = currentIndex - 1;

      if (prevIndex < 0) {
        prevIndex = loop ? state.filteredIds.length - 1 : 0;
      }

      state = { ...state, selectedId: state.filteredIds[prevIndex] };
      emit();
    },

    registerItem(id: string, data: CommandItemData) {
      const newItems = new Map(state.items);
      newItems.set(id, data);
      state = { ...state, items: newItems };
      updateFilteredIds();

      // Auto-select first item if nothing selected
      if (state.selectedId === null && state.filteredIds.length > 0) {
        state = { ...state, selectedId: state.filteredIds[0] };
      }

      emit();
    },

    unregisterItem(id: string) {
      const newItems = new Map(state.items);
      newItems.delete(id);
      state = { ...state, items: newItems };

      if (state.selectedId === id) {
        let newSelectedId = null;
        if (state.filteredIds.length > 0 && state.filteredIds[0] !== id) {
          newSelectedId = state.filteredIds[0];
        } else if (state.filteredIds.length > 1) {
          newSelectedId = state.filteredIds[1];
        }
        state = { ...state, selectedId: newSelectedId };
      }

      updateFilteredIds();
      emit();
    },

    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },

    setOpen(open: boolean) {
      state = { ...state, open };
      emit();
    },

    setLoading(loading: boolean) {
      state = { ...state, loading };
      emit();
    },

    registerActions(id: string, actions: CommandAction[]) {
      actionRegistry.set(id, actions);
      state = {
        ...state,
        actions: Array.from(actionRegistry.values()).flat(),
      };
      emit();
    },

    unregisterActions(id: string) {
      if (!actionRegistry.has(id)) return;
      actionRegistry.delete(id);
      state = {
        ...state,
        actions: Array.from(actionRegistry.values()).flat(),
      };
      emit();
    },
  };
}

export function CommandProvider({
  children,
  filter,
  shouldFilter = true,
  defaultValue = "",
  value: controlledValue,
  onValueChange,
  loop = true,
  store: providedStore,
}: CommandProviderProps) {
  const store = useMemo(
    () => providedStore ?? createCommandStore(controlledValue ?? defaultValue, filter, shouldFilter, loop),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const contextValue = useMemo<CommandContextValue>(
    () => ({
      store,
      onValueChange,
    }),
    [store, onValueChange],
  );

  return <CommandContext.Provider value={contextValue}>{children}</CommandContext.Provider>;
}

export function useCommand() {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error("useCommand must be used within a CommandProvider");
  }
  return context;
}

export function useCommandState<T>(selector: (state: CommandState) => T): T {
  const { store } = useCommand();
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  const lastRef = useRef<T>(selectorRef.current(store.getState()));

  const getSnapshotWithCache = useCallback(() => {
    const next = selectorRef.current(store.getState());
    if (!Object.is(next, lastRef.current)) {
      lastRef.current = next;
    }
    return lastRef.current;
  }, [store]);

  return useSyncExternalStore(
    useCallback((callback) => store.subscribe(callback), [store]),
    getSnapshotWithCache,
  );
}

export function useCommandItem(
  value: string,
  keywords?: string[],
  disabled?: boolean,
  groupId?: string,
) {
  const { store } = useCommand();
  const id = useId();
  const isSelected = useCommandState((current) => current.selectedId === id);
  const isVisible = useCommandState((current) => current.filteredIds.includes(id));

  // Register item on mount, unregister on unmount
  useEffect(() => {
    store.registerItem(id, { id, value, keywords, disabled, groupId });
    return () => store.unregisterItem(id);
  }, [id, value, keywords, disabled, groupId, store]);

  return {
    id,
    isSelected,
    isVisible,
  };
}

export function useCommandActions(actions: CommandAction[]) {
  const { store } = useCommand();
  const id = useId();

  useEffect(() => {
    for (const action of actions) {
      if (!action.id) {
        throw new Error("useCommandActions: action.id is required");
      }
      if (!action.label) {
        throw new Error("useCommandActions: action.label is required");
      }
      if (!action.action) {
        throw new Error("useCommandActions: action.action is required");
      }
    }

    store.registerActions(id, actions);
  }, [actions, id, store]);

  useEffect(() => () => store.unregisterActions(id), [id, store]);
}
