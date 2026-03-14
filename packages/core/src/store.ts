import type { CommandItemData, CommandState, CommandStore, CommandStoreOptions } from "./types";
import { fuzzySearch } from "./search";

export function createCommandStore(options: CommandStoreOptions = {}): CommandStore {
  const config: Required<Omit<CommandStoreOptions, "filter" | "onValueChange">> & Pick<CommandStoreOptions, "filter" | "onValueChange"> = {
    initialSearch: options.initialSearch ?? "",
    filter: options.filter,
    shouldFilter: options.shouldFilter ?? true,
    loop: options.loop ?? true,
    onValueChange: options.onValueChange,
  };

  const listeners = new Set<() => void>();

  let state: CommandState = {
    search: config.initialSearch,
    selectedId: null,
    items: new Map(),
    filteredIds: [],
    loading: false,
    open: false,
  };

  function updateConfig(nextOptions: CommandStoreOptions) {
    if (nextOptions.filter !== undefined) {
      config.filter = nextOptions.filter;
    }
    if (nextOptions.shouldFilter !== undefined) {
      config.shouldFilter = nextOptions.shouldFilter;
    }
    if (nextOptions.loop !== undefined) {
      config.loop = nextOptions.loop;
    }
    if (nextOptions.onValueChange !== undefined) {
      config.onValueChange = nextOptions.onValueChange;
    }
  }

  function emit() {
    for (const listener of listeners) {
      listener();
    }
  }

  function computeFilteredIds(items: Map<string, CommandItemData>, search: string): string[] {
    if (!config.shouldFilter || search === "") {
      return Array.from(items.keys());
    }
    return fuzzySearch(items, search, config.filter);
  }

  function computeSelectedId(filteredIds: string[], current: string | null): string | null {
    if (filteredIds.length === 0) return null;
    if (current !== null && filteredIds.includes(current)) return current;
    return filteredIds[0];
  }

  return {
    getState() {
      return state;
    },

    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => { listeners.delete(callback); };
    },

    configure(nextOptions: CommandStoreOptions) {
      updateConfig(nextOptions);
      const filteredIds = computeFilteredIds(state.items, state.search);
      const selectedId = computeSelectedId(filteredIds, state.selectedId);

      if (
        filteredIds.length === state.filteredIds.length &&
        filteredIds.every((id, index) => id === state.filteredIds[index]) &&
        selectedId === state.selectedId
      ) {
        return;
      }

      state = { ...state, filteredIds, selectedId };
      emit();
    },

    setSearch(value: string) {
      if (state.search === value) return;
      const filteredIds = computeFilteredIds(state.items, value);
      state = {
        ...state,
        search: value,
        filteredIds,
        selectedId: computeSelectedId(filteredIds, state.selectedId),
      };
      emit();
      config.onValueChange?.(value);
    },

    selectItem(id: string) {
      if (state.selectedId === id) return;
      state = { ...state, selectedId: id };
      emit();
    },

    selectNext() {
      const { filteredIds, selectedId } = state;
      if (filteredIds.length === 0) return;

      const currentIndex = selectedId ? filteredIds.indexOf(selectedId) : -1;
      let nextIndex = currentIndex + 1;
      if (nextIndex >= filteredIds.length) {
        nextIndex = config.loop ? 0 : currentIndex;
      }

      const nextId = filteredIds[nextIndex];
      if (nextId === selectedId) return;
      state = { ...state, selectedId: nextId };
      emit();
    },

    selectPrev() {
      const { filteredIds, selectedId } = state;
      if (filteredIds.length === 0) return;

      const currentIndex = selectedId ? filteredIds.indexOf(selectedId) : 0;
      let prevIndex = currentIndex - 1;
      if (prevIndex < 0) {
        prevIndex = config.loop ? filteredIds.length - 1 : 0;
      }

      const prevId = filteredIds[prevIndex];
      if (prevId === selectedId) return;
      state = { ...state, selectedId: prevId };
      emit();
    },

    registerItem(id: string, data: CommandItemData) {
      const newItems = new Map(state.items);
      newItems.set(id, data);
      const filteredIds = computeFilteredIds(newItems, state.search);
      state = {
        ...state,
        items: newItems,
        filteredIds,
        selectedId: computeSelectedId(filteredIds, state.selectedId),
      };
      emit();
    },

    unregisterItem(id: string) {
      if (!state.items.has(id)) return;
      const newItems = new Map(state.items);
      newItems.delete(id);
      const filteredIds = computeFilteredIds(newItems, state.search);
      let selectedId = state.selectedId;
      if (selectedId === id) {
        selectedId = filteredIds[0] ?? null;
      }
      state = { ...state, items: newItems, filteredIds, selectedId };
      emit();
    },

    setOpen(open: boolean) {
      if (state.open === open) return;
      state = { ...state, open };
      emit();
    },

    setLoading(loading: boolean) {
      if (state.loading === loading) return;
      state = { ...state, loading };
      emit();
    },
  };
}
