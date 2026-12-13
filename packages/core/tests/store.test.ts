import { describe, expect, it, vi } from "vitest";

import type { CommandStore, CommandStoreOptions } from "../src/index.js";
import { createCommandStore } from "../src/index.js";

interface TestItem {
  id: string;
  disabled?: boolean;
  keywords?: string[];
}

function createStoreWithItems(items: Array<string | TestItem>, options?: CommandStoreOptions) {
  const store = createCommandStore(options);

  for (const entry of items) {
    const item = typeof entry === "string" ? { id: entry } : entry;
    store.registerItem(item.id, {
      id: item.id,
      value: item.id,
      disabled: item.disabled,
      keywords: item.keywords,
    });
  }

  return store;
}

function walk(store: CommandStore, move: "selectNext" | "selectPrev", steps: number) {
  const visited: Array<string | null> = [];

  for (let step = 0; step < steps; step += 1) {
    store[move]();
    visited.push(store.getState().selectedId);
  }

  return visited;
}

describe("selection", () => {
  it("selects the first enabled item", () => {
    const store = createStoreWithItems([{ id: "a", disabled: true }, "b", "c"]);

    expect(store.getState().selectedId).toBe("b");
    expect(store.getState().value).toBe("b");
  });

  it("selects nothing when every item is disabled", () => {
    const store = createStoreWithItems([
      { id: "a", disabled: true },
      { id: "b", disabled: true },
    ]);

    expect(store.getState().selectedId).toBeNull();

    store.selectNext();
    expect(store.getState().selectedId).toBeNull();
  });

  it("skips disabled items and loops", () => {
    const store = createStoreWithItems([
      "a",
      { id: "b", disabled: true },
      "c",
      { id: "d", disabled: true },
    ]);

    const forward = walk(store, "selectNext", 3);
    const backward = walk(store, "selectPrev", 3);

    expect(forward).toEqual(["c", "a", "c"]);
    expect(backward).toEqual(["a", "c", "a"]);
  });

  it("stops at the ends when loop is off", () => {
    const store = createStoreWithItems(
      [{ id: "a", disabled: true }, "b", { id: "c", disabled: true }, "d"],
      { loop: false },
    );

    const forward = walk(store, "selectNext", 3);
    const backward = walk(store, "selectPrev", 3);

    expect(forward).toEqual(["d", "d", "d"]);
    expect(backward).toEqual(["b", "b", "b"]);
  });

  it("selects the best match when the search changes", () => {
    const store = createStoreWithItems(["crab apple", "apple", "pineapple"]);
    store.selectItem("pineapple");

    store.setSearch("app");

    expect(store.getState().filteredIds).toEqual(["apple", "crab apple", "pineapple"]);
    expect(store.getState().selectedId).toBe("apple");
  });

  it("keeps a controlled value selected when the search changes", () => {
    const store = createStoreWithItems(["crab apple", "apple", "pineapple"], {
      value: "pineapple",
    });

    store.setSearch("app");

    expect(store.getState().selectedId).toBe("pineapple");
  });
});

describe("registerItem", () => {
  it("updates an item in place", () => {
    const store = createStoreWithItems(["a", "b", "c"]);
    store.selectItem("a");

    store.registerItem("a", { id: "a", value: "a", keywords: ["first"] });

    expect(Array.from(store.getState().items.keys())).toEqual(["a", "b", "c"]);
    expect(store.getState().filteredIds).toEqual(["a", "b", "c"]);
    expect(store.getState().selectedId).toBe("a");
  });

  it("does not notify when nothing changed", () => {
    const store = createStoreWithItems([{ id: "a", keywords: ["first"] }]);
    const listener = vi.fn();
    store.subscribe(listener);

    store.registerItem("a", { id: "a", value: "a", keywords: ["first"] });

    expect(listener).not.toHaveBeenCalled();
  });
});

describe("unregisterItem", () => {
  it("removes an item that the current search filters out", () => {
    const store = createStoreWithItems(["apple", "banana"]);

    store.setSearch("app");
    expect(store.getState().filteredIds).toEqual(["apple"]);

    store.unregisterItem("banana");
    store.setSearch("");

    expect(Array.from(store.getState().items.keys())).toEqual(["apple"]);
    expect(store.getState().filteredIds).toEqual(["apple"]);
  });

  it("notifies when a filtered-out item is removed", () => {
    const store = createStoreWithItems(["apple", "banana"]);
    store.setSearch("app");
    const listener = vi.fn();
    store.subscribe(listener);

    store.unregisterItem("banana");

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("item subscriptions", () => {
  it("only wakes the previous and next selections when navigating", () => {
    const store = createStoreWithItems(["a", "b", "c"]);
    const updates: string[] = [];
    const all = vi.fn();
    store.subscribe(all);
    for (const id of ["a", "b", "c"]) {
      store.subscribeItem?.(id, () => updates.push(id));
    }

    store.selectNext();
    store.selectItem("c");
    store.setLoading(true);
    expect(updates).toEqual(["a", "b", "b", "c"]);
    expect(all).toHaveBeenCalledTimes(3);
  });

  it("skips unchanged options as a query narrows and broadens", () => {
    const store = createStoreWithItems(["apple", "apricot", "pear"]);
    const updates: string[] = [];
    for (const id of ["apple", "apricot", "pear"]) {
      store.subscribeItem?.(id, () => updates.push(id));
    }
    store.setSearch("ap");
    updates.length = 0;
    store.setSearch("app");
    expect(updates).toEqual(["apricot"]);
    store.setSearch("ap");
    expect(updates).toEqual(["apricot", "apricot"]);
  });

  it("notifies remaining listeners once after a batch and restores unfiltered items", () => {
    const store = createStoreWithItems(["a", "b"]);
    const removed = vi.fn();
    const active = vi.fn();
    const unsubscribe = store.subscribeItem?.("b", removed);
    store.subscribeItem?.("b", active);
    unsubscribe?.();
    store.beginRegistrationBatch();
    store.setSearch("a");
    store.registerItem("aa", { id: "aa", value: "aa" });
    expect(active).not.toHaveBeenCalled();
    store.endRegistrationBatch();
    expect(active).toHaveBeenCalledTimes(1);
    store.setSearch("");
    expect(active).toHaveBeenCalledTimes(2);
    expect(removed).not.toHaveBeenCalled();
  });
});

describe("registration batches", () => {
  it("sends one notification for the entire registration batch", () => {
    const store = createStoreWithItems(["a"]);
    const listener = vi.fn();
    store.subscribe(listener);

    store.beginRegistrationBatch();
    store.registerItem("b", { id: "b", value: "b" });
    store.registerItem("c", { id: "c", value: "c" });
    store.unregisterItem("a");

    expect(listener).not.toHaveBeenCalled();

    store.endRegistrationBatch();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getState().filteredIds).toEqual(["b", "c"]);
    expect(store.getState().selectedId).toBe("b");
  });

  it("does not rebuild the partial list when React subscribes and checks the snapshot", () => {
    const store = createStoreWithItems(["a"]);
    const before = store.getState();
    const listener = vi.fn();

    store.beginRegistrationBatch();
    store.registerItem("b", { id: "b", value: "b" });
    store.subscribe(listener);

    expect(store.getSnapshot?.()).toBe(before);

    store.registerItem("c", { id: "c", value: "c" });

    expect(store.getSnapshot?.()).toBe(before);

    store.endRegistrationBatch();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot?.().filteredIds).toEqual(["a", "b", "c"]);
  });

  it("returns the collected items while a batch is open", () => {
    const store = createStoreWithItems(["a"]);

    store.beginRegistrationBatch();
    store.registerItem("b", { id: "b", value: "b" });

    expect(store.getState().filteredIds).toEqual(["a", "b"]);
    store.endRegistrationBatch();
  });

  it("notifies only when the outermost batch ends", () => {
    const store = createCommandStore();
    const listener = vi.fn();
    store.subscribe(listener);

    store.beginRegistrationBatch();
    store.beginRegistrationBatch();
    store.registerItem("a", { id: "a", value: "a" });
    store.endRegistrationBatch();

    expect(listener).not.toHaveBeenCalled();

    store.endRegistrationBatch();

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("closes a batch that is never ended once microtasks run", async () => {
    const store = createCommandStore();
    const listener = vi.fn();
    store.subscribe(listener);

    store.beginRegistrationBatch();
    store.registerItem("a", { id: "a", value: "a" });

    await Promise.resolve();

    expect(listener).toHaveBeenCalledTimes(1);

    store.registerItem("b", { id: "b", value: "b" });

    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("syncOrder", () => {
  it("makes navigation follow the visible order", () => {
    const store = createStoreWithItems(["a", "b", "c"]);
    store.selectItem("a");

    store.syncOrder(["c", "a", "b"]);

    expect(store.getState().filteredIds).toEqual(["c", "a", "b"]);
    expect(store.getState().selectedId).toBe("a");
    expect(walk(store, "selectNext", 2)).toEqual(["b", "c"]);
  });

  it("leaves items it was not told about in their position", () => {
    const store = createStoreWithItems(["a", "b", "c", "d"]);

    store.syncOrder(["d", "a", "unknown"]);

    expect(store.getState().filteredIds).toEqual(["d", "b", "c", "a"]);
  });

  it("selects the top visible result after a search", () => {
    const store = createStoreWithItems(["crab apple", "apple", "pineapple"]);

    store.setSearch("app");
    store.syncOrder(["pineapple", "apple", "crab apple"]);

    expect(store.getState().selectedId).toBe("pineapple");

    store.syncOrder(["apple", "pineapple", "crab apple"]);

    expect(store.getState().selectedId).toBe("pineapple");
  });

  it("remembers the written order only while nothing is ranked", () => {
    const store = createStoreWithItems(["crab apple", "apple", "pineapple"]);

    store.syncOrder(["apple", "pineapple", "crab apple"]);
    expect(Array.from(store.getState().items.keys())).toEqual(["apple", "pineapple", "crab apple"]);

    store.setSearch("app");
    store.syncOrder(["pineapple", "apple", "crab apple"]);
    store.setSearch("");

    expect(store.getState().filteredIds).toEqual(["apple", "pineapple", "crab apple"]);
  });

  it("selects the first visible item when items registered out of order", () => {
    const store = createStoreWithItems(["b", "a"]);
    expect(store.getState().selectedId).toBe("b");

    store.syncOrder(["a", "b"]);

    expect(store.getState().selectedId).toBe("a");
    expect(store.getState().value).toBe("a");
  });

  it("keeps an item the user selected when the order changes", () => {
    const store = createStoreWithItems(["b", "a"]);
    store.selectItem("b");

    store.syncOrder(["a", "b"]);

    expect(store.getState().selectedId).toBe("b");
  });

  it("keeps the initial value selected when the order changes", () => {
    const store = createStoreWithItems(["b", "a"], { initialValue: "b" });

    store.syncOrder(["a", "b"]);

    expect(store.getState().selectedId).toBe("b");
  });

  it("does not notify when the order is unchanged", () => {
    const store = createStoreWithItems(["a", "b"]);
    const listener = vi.fn();
    store.subscribe(listener);

    store.syncOrder(["a", "b"]);

    expect(listener).not.toHaveBeenCalled();
  });
});
