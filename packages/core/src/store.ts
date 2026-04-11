import { fuzzySearch } from "./search";
import type { CommandItemData, CommandState, CommandStore, CommandStoreOptions } from "./types";

function arraysEqual(left: string[], right: string[]) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function getItemValue(items: Map<string, CommandItemData>, id: string | null) {
  if (!id) {
    return null;
  }

  return items.get(id)?.value ?? null;
}

export function createCommandStore(options: CommandStoreOptions = {}): CommandStore {
  const config: {
    initialSearch: string;
    initialValue: string | null;
    value?: string;
    filter?: CommandStoreOptions["filter"];
    shouldFilter: boolean;
    loop: boolean;
    onValueChange?: (value: string) => void;
    disablePointerSelection: boolean;
  } = {
    initialSearch: options.initialSearch ?? "",
    initialValue: options.initialValue ?? null,
    value: options.value,
    filter: options.filter,
    shouldFilter: options.shouldFilter ?? true,
    loop: options.loop ?? true,
    onValueChange: options.onValueChange,
    disablePointerSelection: options.disablePointerSelection ?? false,
  };

  const listeners = new Set<() => void>();

  let state: CommandState = {
    search: config.initialSearch,
    value: config.value ?? config.initialValue,
    selectedId: null,
    items: new Map(),
    filteredIds: [],
    loading: false,
  };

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

  function findIdByValue(
    filteredIds: string[],
    items: Map<string, CommandItemData>,
    value: string | null,
  ) {
    if (!value) {
      return null;
    }

    return filteredIds.find((id) => items.get(id)?.value === value) ?? null;
  }

  function computeSelectedId(
    filteredIds: string[],
    items: Map<string, CommandItemData>,
    currentId: string | null,
    currentValue: string | null,
  ) {
    const valueMatch = findIdByValue(filteredIds, items, currentValue);
    if (valueMatch) {
      return valueMatch;
    }

    if (currentId !== null && filteredIds.includes(currentId)) {
      return currentId;
    }

    return filteredIds[0] ?? null;
  }

  function syncSelection(nextState: CommandState) {
    const selectedId = computeSelectedId(
      nextState.filteredIds,
      nextState.items,
      nextState.selectedId,
      config.value ?? nextState.value,
    );
    const selectedValue =
      config.value ?? getItemValue(nextState.items, selectedId) ?? nextState.value;

    return {
      ...nextState,
      selectedId,
      value: selectedValue,
    };
  }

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
    if (nextOptions.disablePointerSelection !== undefined) {
      config.disablePointerSelection = nextOptions.disablePointerSelection;
    }
    if ("value" in nextOptions) {
      config.value = nextOptions.value;
    }
  }

  return {
    getState() {
      return state;
    },

    getConfig(): CommandStoreOptions {
      return {
        initialSearch: config.initialSearch,
        initialValue: config.initialValue ?? undefined,
        value: config.value,
        filter: config.filter,
        shouldFilter: config.shouldFilter,
        loop: config.loop,
        onValueChange: config.onValueChange,
        disablePointerSelection: config.disablePointerSelection,
      };
    },

    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },

    configure(nextOptions: CommandStoreOptions) {
      updateConfig(nextOptions);

      const nextState = syncSelection({
        ...state,
        filteredIds: computeFilteredIds(state.items, state.search),
      });

      if (
        nextState.search === state.search &&
        nextState.value === state.value &&
        nextState.selectedId === state.selectedId &&
        nextState.loading === state.loading &&
        arraysEqual(nextState.filteredIds, state.filteredIds)
      ) {
        return;
      }

      state = nextState;
      emit();
    },

    setSearch(value: string) {
      if (state.search === value) {
        return;
      }

      state = syncSelection({
        ...state,
        search: value,
        filteredIds: computeFilteredIds(state.items, value),
      });
      emit();
    },

    setValue(value: string | null, notify = true) {
      const nextId = findIdByValue(state.filteredIds, state.items, value);

      if (config.value !== undefined) {
        if (notify && value !== null) {
          config.onValueChange?.(value);
        }
        return;
      }

      if (state.value === value && state.selectedId === nextId) {
        return;
      }

      state = {
        ...state,
        value,
        selectedId: nextId,
      };
      emit();

      if (notify && value !== null) {
        config.onValueChange?.(value);
      }
    },

    selectItem(id: string, notify = true) {
      const item = state.items.get(id);
      if (!item || item.disabled) {
        return;
      }

      if (config.value !== undefined) {
        if (notify) {
          config.onValueChange?.(item.value);
        }
        return;
      }

      if (state.selectedId === id && state.value === item.value) {
        return;
      }

      state = {
        ...state,
        selectedId: id,
        value: item.value,
      };
      emit();

      if (notify) {
        config.onValueChange?.(item.value);
      }
    },

    selectNext() {
      const { filteredIds, selectedId, items } = state;
      if (filteredIds.length === 0) {
        return;
      }

      const currentIndex = selectedId ? filteredIds.indexOf(selectedId) : -1;
      let nextIndex = currentIndex + 1;

      if (nextIndex >= filteredIds.length) {
        nextIndex = config.loop ? 0 : currentIndex;
      }

      const nextId = filteredIds[nextIndex];
      if (!nextId || nextId === selectedId || items.get(nextId)?.disabled) {
        return;
      }

      this.selectItem(nextId);
    },

    selectPrev() {
      const { filteredIds, selectedId, items } = state;
      if (filteredIds.length === 0) {
        return;
      }

      const currentIndex = selectedId ? filteredIds.indexOf(selectedId) : 0;
      let prevIndex = currentIndex - 1;

      if (prevIndex < 0) {
        prevIndex = config.loop ? filteredIds.length - 1 : 0;
      }

      const prevId = filteredIds[prevIndex];
      if (!prevId || prevId === selectedId || items.get(prevId)?.disabled) {
        return;
      }

      this.selectItem(prevId);
    },

    registerItem(id: string, data: CommandItemData) {
      const nextItems = new Map(state.items);
      nextItems.set(id, data);

      state = syncSelection({
        ...state,
        items: nextItems,
        filteredIds: computeFilteredIds(nextItems, state.search),
      });
      emit();
    },

    unregisterItem(id: string) {
      if (!state.items.has(id)) {
        return;
      }

      const nextItems = new Map(state.items);
      nextItems.delete(id);

      const nextState = syncSelection({
        ...state,
        items: nextItems,
        filteredIds: computeFilteredIds(nextItems, state.search),
        selectedId: state.selectedId === id ? null : state.selectedId,
      });

      if (
        nextState.value === state.value &&
        nextState.selectedId === state.selectedId &&
        arraysEqual(nextState.filteredIds, state.filteredIds)
      ) {
        return;
      }

      state = nextState;
      emit();
    },

    setLoading(loading: boolean) {
      if (state.loading === loading) {
        return;
      }

      state = { ...state, loading };
      emit();
    },
  };
}
