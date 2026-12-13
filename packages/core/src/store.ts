import { filteredIdSet, fuzzySearch } from "./search";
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

function isEnabledItem(items: Map<string, CommandItemData>, id: string) {
  const item = items.get(id);
  return item !== undefined && !item.disabled;
}

function findFirstEnabledId(filteredIds: string[], items: Map<string, CommandItemData>) {
  return filteredIds.find((id) => isEnabledItem(items, id)) ?? null;
}

function findLastEnabledId(filteredIds: string[], items: Map<string, CommandItemData>) {
  for (let index = filteredIds.length - 1; index >= 0; index -= 1) {
    const id = filteredIds[index];
    if (id !== undefined && isEnabledItem(items, id)) {
      return id;
    }
  }

  return null;
}

/** Disabled items never match, so a selection cannot land on one. */
function findIdByValue(
  filteredIds: string[],
  items: Map<string, CommandItemData>,
  value: string | null,
) {
  if (!value) {
    return null;
  }

  return (
    filteredIds.find((id) => {
      const item = items.get(id);
      return item !== undefined && item.value === value && !item.disabled;
    }) ?? null
  );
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

  if (currentId !== null && filteredIds.includes(currentId) && isEnabledItem(items, currentId)) {
    return currentId;
  }

  return findFirstEnabledId(filteredIds, items);
}

function keywordsEqual(left: string[] | undefined, right: string[] | undefined) {
  if (left === right) {
    return true;
  }

  return left !== undefined && right !== undefined && arraysEqual(left, right);
}

function itemDataEqual(left: CommandItemData, right: CommandItemData) {
  return (
    left.value === right.value &&
    left.disabled === right.disabled &&
    left.groupId === right.groupId &&
    keywordsEqual(left.keywords, right.keywords)
  );
}

/**
 * Sorts the ids that have a position by that position. Ids without a position keep the slot
 * they are in, so items the caller knows nothing about are not pushed around.
 */
function reorderByPosition(ids: string[], position: Map<string, number>) {
  const positioned = ids
    .filter((id) => position.has(id))
    .sort((left, right) => (position.get(left) ?? 0) - (position.get(right) ?? 0));

  let nextPositioned = 0;

  return ids.map((id) => {
    if (!position.has(id)) {
      return id;
    }

    const reordered = positioned[nextPositioned] ?? id;
    nextPositioned += 1;
    return reordered;
  });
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

  // Set when the search changes. The next syncOrder call then selects the top visible item,
  // which is only known once the list has put the results in their visible order.
  let selectFirstOnNextSync = false;

  // True until the user or the caller picks an item. Items added later can appear before
  // already registered siblings. While this is true and nothing is ranked, syncOrder moves the
  // selection to the first item in the visible order.
  let selectionIsAutomatic = config.value === undefined && config.initialValue === null;

  let state: CommandState = {
    search: config.initialSearch,
    value: config.value ?? config.initialValue,
    selectedId: null,
    items: new Map(),
    filteredIds: [],
    loading: false,
  };

  // While a registration batch is open, registerItem and unregisterItem collect their changes in
  // pendingItems. The batch then recomputes the results and notifies subscribers once, instead of
  // once per item. Mounting 2,000 items one notification at a time took over a second.
  let registrationBatchDepth = 0;
  let registrationBatchId = 0;
  let pendingItems: Map<string, CommandItemData> | null = null;
  let hasUnsentChanges = false;
  // Almost every id has just one mounted item. Only allocate a set for shared ids.
  type ItemListener = () => void;
  const itemListeners = new Map<string, ItemListener | Set<ItemListener>>();
  let lastEmitted = state;

  function notifyItem(callbacks?: ItemListener | Set<ItemListener>) {
    if (typeof callbacks === "function") callbacks();
    else callbacks?.forEach((callback) => callback());
  }

  function emit() {
    if (registrationBatchDepth > 0) {
      hasUnsentChanges = true;
      return;
    }

    hasUnsentChanges = false;
    const previous = lastEmitted;
    lastEmitted = state;
    const { selectedId, search, filteredIds, items } = state;
    // Without a search all items are visible, even before registration. Arrow keys
    // and pointer moves only change the status of the old and new selections.
    if (Boolean(previous.search) !== Boolean(search) || (search && previous.items !== items)) {
      for (const callbacks of itemListeners.values()) notifyItem(callbacks);
    } else {
      const selectionChanged = previous.selectedId !== selectedId;
      if (search && previous.filteredIds !== filteredIds) {
        // On successive keystrokes most items stay hidden. Notify just those entering
        // or leaving the results, excluding selections notified separately below.
        const before = filteredIdSet(previous.filteredIds);
        const after = filteredIdSet(filteredIds);
        const changingSelection = (id: string) =>
          selectionChanged && (id === previous.selectedId || id === selectedId);
        for (const id of before) {
          if (!after.has(id) && !changingSelection(id)) notifyItem(itemListeners.get(id));
        }
        for (const id of after) {
          if (!before.has(id) && !changingSelection(id)) notifyItem(itemListeners.get(id));
        }
      }
      if (selectionChanged) {
        if (previous.selectedId !== null) notifyItem(itemListeners.get(previous.selectedId));
        if (selectedId !== null) notifyItem(itemListeners.get(selectedId));
      }
    }

    for (const listener of listeners) {
      listener();
    }
  }

  /** Applies the registrations collected by an open batch, without notifying subscribers. */
  function applyPendingItems() {
    if (!pendingItems) {
      return;
    }

    const items = pendingItems;
    pendingItems = null;

    state = syncSelection({
      ...state,
      items,
      filteredIds: computeFilteredIds(items, state.search),
      selectedId:
        state.selectedId !== null && items.has(state.selectedId) ? state.selectedId : null,
    });
    hasUnsentChanges = true;
  }

  function computeFilteredIds(items: Map<string, CommandItemData>, search: string): string[] {
    if (!config.shouldFilter || search === "") {
      return Array.from(items.keys());
    }

    return fuzzySearch(items, search, config.filter);
  }

  /** True while results are ordered by score instead of the order the items were written in. */
  function isRanking() {
    return config.shouldFilter && state.search !== "";
  }

  /**
   * Walks filteredIds from the current selection and returns the next enabled item, or null
   * when there is none. Disabled items are skipped instead of stopping the walk.
   */
  function findEnabledNeighbor(direction: 1 | -1) {
    const { filteredIds, selectedId, items } = state;
    const count = filteredIds.length;
    const currentIndex = selectedId ? filteredIds.indexOf(selectedId) : -1;

    if (currentIndex === -1) {
      // With nothing selected, moving up only makes sense when the list wraps around.
      return direction === -1 && config.loop
        ? findLastEnabledId(filteredIds, items)
        : findFirstEnabledId(filteredIds, items);
    }

    for (let offset = 1; offset < count; offset += 1) {
      let index = currentIndex + direction * offset;

      if (config.loop) {
        index = ((index % count) + count) % count;
      } else if (index < 0 || index >= count) {
        return null;
      }

      const id = filteredIds[index];
      if (id !== undefined && isEnabledItem(items, id)) {
        return id;
      }
    }

    return null;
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
      applyPendingItems();
      return state;
    },

    beginRegistrationBatch() {
      registrationBatchDepth += 1;
      if (registrationBatchDepth > 1) {
        return;
      }

      // A render error can skip the effect that ends a batch. Close it once the current task's
      // microtasks run, so the store never stops notifying for good.
      const batch = (registrationBatchId += 1);
      queueMicrotask(() => {
        if (batch === registrationBatchId && registrationBatchDepth > 0) {
          registrationBatchDepth = 0;
          registrationBatchId += 1;
          applyPendingItems();
          if (hasUnsentChanges) {
            emit();
          }
        }
      });
    },

    endRegistrationBatch() {
      if (registrationBatchDepth === 0) {
        return;
      }

      registrationBatchDepth -= 1;
      if (registrationBatchDepth > 0) {
        return;
      }

      registrationBatchId += 1;

      applyPendingItems();
      if (hasUnsentChanges) {
        emit();
      }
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

    // React subscribes and checks the snapshot between sibling registration effects.
    // Neither operation should copy the item map or filter the partial list.
    getSnapshot() {
      return state;
    },

    subscribeItem(id, callback) {
      const current = itemListeners.get(id);
      if (!current) itemListeners.set(id, callback);
      else if (typeof current === "function") itemListeners.set(id, new Set([current, callback]));
      else current.add(callback);

      return () => {
        const callbacks = itemListeners.get(id);
        if (callbacks instanceof Set) {
          callbacks.delete(callback);
          if (!callbacks.size) itemListeners.delete(id);
        } else if (callbacks === callback) {
          itemListeners.delete(id);
        }
      };
    },

    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },

    configure(nextOptions: CommandStoreOptions) {
      applyPendingItems();
      const previousFilter = config.filter;
      const previousShouldFilter = config.shouldFilter;

      updateConfig(nextOptions);

      // Recomputing puts the results back in score order, which the list then has to turn into
      // visible order again. Only do it when the filtering itself changed.
      const filteringChanged =
        config.filter !== previousFilter || config.shouldFilter !== previousShouldFilter;

      const nextState = syncSelection({
        ...state,
        filteredIds: filteringChanged
          ? computeFilteredIds(state.items, state.search)
          : state.filteredIds,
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
      applyPendingItems();
      if (state.search === value) {
        return;
      }

      const nextState = {
        ...state,
        search: value,
        filteredIds: computeFilteredIds(state.items, value),
      };

      if (config.value !== undefined) {
        state = syncSelection(nextState);
        emit();
        return;
      }

      // A new search starts from the top result.
      const selectedId = findFirstEnabledId(nextState.filteredIds, nextState.items);
      state = {
        ...nextState,
        selectedId,
        value: getItemValue(nextState.items, selectedId) ?? nextState.value,
      };
      selectFirstOnNextSync = true;
      emit();
    },

    syncOrder(ids: string[]) {
      applyPendingItems();
      // On mount the DOM usually matches registration order. Still run selection below:
      // a new search can request the first enabled result even when nothing moved.
      let filteredIds = state.filteredIds;
      if (!arraysEqual(ids, filteredIds)) {
        const position = new Map<string, number>();
        for (const [index, id] of ids.entries()) {
          position.set(id, index);
        }
        filteredIds = reorderByPosition(filteredIds, position);
      }
      const orderChanged =
        filteredIds !== state.filteredIds && !arraysEqual(filteredIds, state.filteredIds);

      // While nothing is being ranked, the visible order is the order the items were written
      // in. Remember it, so that order can be restored after a search.
      let items = state.items;
      if (orderChanged && !isRanking()) {
        // Without ranking, filteredIds contains every item in written order.
        items = new Map();
        for (const key of filteredIds) {
          const item = state.items.get(key);
          if (item) items.set(key, item);
        }
      }

      let selectedId = state.selectedId;
      let value = state.value;

      if (selectFirstOnNextSync) {
        selectFirstOnNextSync = false;
        // The top result is now selected. Later reorders keep it, so the selection does not
        // jump while the user reads the results.
        selectionIsAutomatic = false;

        if (config.value === undefined) {
          selectedId = findFirstEnabledId(filteredIds, items);
          value = getItemValue(items, selectedId) ?? state.value;
        }
      } else if (selectionIsAutomatic && config.value === undefined && !isRanking()) {
        selectedId = findFirstEnabledId(filteredIds, items);
        value = getItemValue(items, selectedId) ?? state.value;
      }

      if (
        !orderChanged &&
        items === state.items &&
        selectedId === state.selectedId &&
        value === state.value
      ) {
        return;
      }

      state = {
        ...state,
        items,
        filteredIds: orderChanged ? filteredIds : state.filteredIds,
        selectedId,
        value,
      };
      emit();
    },

    setValue(value: string | null, notify = true) {
      applyPendingItems();
      const nextId = findIdByValue(state.filteredIds, state.items, value);

      if (config.value !== undefined) {
        if (notify && value !== null) {
          config.onValueChange?.(value);
        }
        return;
      }

      selectionIsAutomatic = false;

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
      applyPendingItems();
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

      selectionIsAutomatic = false;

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
      applyPendingItems();
      const nextId = findEnabledNeighbor(1);
      if (nextId) {
        this.selectItem(nextId);
      }
    },

    selectPrev() {
      applyPendingItems();
      const prevId = findEnabledNeighbor(-1);
      if (prevId) {
        this.selectItem(prevId);
      }
    },

    /**
     * Adds an item, or updates it in place when the id is already registered. Updating keeps
     * the item's position, so changing a keyword or the disabled flag does not move it.
     */
    registerItem(id: string, data: CommandItemData) {
      const previous = (pendingItems ?? state.items).get(id);
      if (previous && itemDataEqual(previous, data)) {
        return;
      }

      if (registrationBatchDepth > 0) {
        pendingItems ??= new Map(state.items);
        pendingItems.set(id, data);
        return;
      }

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
      if (!(pendingItems ?? state.items).has(id)) {
        return;
      }

      if (registrationBatchDepth > 0) {
        pendingItems ??= new Map(state.items);
        pendingItems.delete(id);
        return;
      }

      const nextItems = new Map(state.items);
      nextItems.delete(id);

      // Always store the new item map, also when the item is not among the current results.
      // Skipping that for an item a search had filtered out left it registered for good: it
      // came back into the results once the search was cleared, with no element on screen.
      state = syncSelection({
        ...state,
        items: nextItems,
        filteredIds: computeFilteredIds(nextItems, state.search),
        selectedId: state.selectedId === id ? null : state.selectedId,
      });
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
