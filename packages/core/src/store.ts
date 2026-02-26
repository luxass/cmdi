import type { CommandAction, CommandItemData, CommandState, CommandStore, CommandStoreOptions } from "./types";
import { fuzzySearch } from "./search";

export function createCommandStore(options: CommandStoreOptions = {}): CommandStore {
  const {
    initialSearch = "",
    filter,
    shouldFilter = true,
    loop = true,
    onValueChange,
  } = options;

  const listeners = new Set<() => void>();
  const actionRegistry = new Map<string, CommandAction[]>();

  let state: CommandState = {
    search: initialSearch,
    selectedId: null,
    items: new Map(),
    filteredIds: [],
    loading: false,
    open: false,
    actions: [],
  };

  function emit() {
    for (const listener of listeners) {
      listener();
    }
  }

  function computeFilteredIds(items: Map<string, CommandItemData>, search: string): string[] {
    if (!shouldFilter || search === "") {
      return Array.from(items.keys());
    }
    return fuzzySearch(items, search, filter);
  }

  function computeSelectedId(
    filteredIds: string[],
    currentSelectedId: string | null,
  ): string | null {
    if (filteredIds.length === 0) return null;
    if (currentSelectedId !== null && filteredIds.includes(currentSelectedId)) {
      return currentSelectedId;
    }
    return filteredIds[0];
  }

  function flattenActions(): CommandAction[] {
    return Array.from(actionRegistry.values()).flat();
  }

  return {
    getState() {
      return state;
    },

    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => { listeners.delete(callback); };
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
      onValueChange?.(value);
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
        nextIndex = loop ? 0 : currentIndex;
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
        prevIndex = loop ? filteredIds.length - 1 : 0;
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

      // If the removed item was selected, pick the next best
      let selectedId = state.selectedId;
      if (selectedId === id) {
        const remaining = filteredIds.filter((fid) => fid !== id);
        selectedId = remaining[0] ?? null;
      }

      state = {
        ...state,
        items: newItems,
        filteredIds,
        selectedId,
      };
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

    registerActions(id: string, actions: CommandAction[]) {
      actionRegistry.set(id, actions);
      state = { ...state, actions: flattenActions() };
      emit();
    },

    unregisterActions(id: string) {
      if (!actionRegistry.has(id)) return;
      actionRegistry.delete(id);
      state = { ...state, actions: flattenActions() };
      emit();
    },
  };
}
