import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CommandProvider,
  type CommandStoreOptions,
  createCommandStore,
  useCommandItem,
  useCommandState,
} from "../src/index.js";

function TestItem({ value }: { value: string }) {
  useCommandItem(value);
  return null;
}

function renderCommandState(options: CommandStoreOptions = {}, values = ["apple", "banana"]) {
  const store = createCommandStore(options);
  const { result } = renderHook(() => useCommandState((state) => state), {
    wrapper: ({ children }) => (
      <CommandProvider store={store}>
        {children}
        {values.map((value) => (
          <TestItem key={value} value={value} />
        ))}
      </CommandProvider>
    ),
  });

  return { store, result };
}

describe("CommandProvider", () => {
  it("provides initial state before any items register", () => {
    const { result } = renderCommandState({}, []);

    expect(result.current).toMatchObject({
      search: "",
      value: null,
      selectedId: null,
      items: new Map(),
      filteredIds: [],
      loading: false,
    });
  });

  it("automatically registers mounted items", async () => {
    const { result } = renderCommandState();

    await waitFor(() => expect(result.current.filteredIds).toHaveLength(2));
  });

  it("selects the first item by default", async () => {
    const { result } = renderCommandState();

    await waitFor(() => expect(result.current.value).toBe("apple"));
  });

  it("filters items based on search", async () => {
    const { store, result } = renderCommandState();

    await act(async () => {
      store.setSearch("app");
    });

    expect(result.current.filteredIds).toHaveLength(1);
    expect(result.current.value).toBe("apple");
  });

  it("selects the item matching the controlled value", async () => {
    const { result } = renderCommandState({ value: "banana" });

    await waitFor(() => expect(result.current.selectedId).not.toBeNull());
    expect(result.current.value).toBe("banana");
  });

  it("calls onValueChange with the new selection", async () => {
    const onValueChange = vi.fn();
    const { store, result } = renderCommandState({ onValueChange });
    await waitFor(() => expect(result.current.value).toBe("apple"));

    await act(async () => {
      store.selectNext();
    });

    expect(onValueChange).toHaveBeenCalledWith("banana");
    expect(result.current.value).toBe("banana");
  });

  it.each([
    { loop: true, expected: "apple" },
    { loop: false, expected: "banana" },
  ])("selects $expected past the last item with loop=$loop", async ({ loop, expected }) => {
    const { store, result } = renderCommandState({ loop });
    await waitFor(() => expect(result.current.value).toBe("apple"));

    await act(async () => {
      store.selectNext();
      store.selectNext();
    });

    expect(result.current.value).toBe(expected);
  });

  it("uses the custom filter to match items", async () => {
    const filter = vi.fn((value: string, search: string) => (value.includes(search) ? 1 : 0));
    const { store, result } = renderCommandState({ filter }, ["hello world", "goodbye world"]);

    await act(async () => {
      store.setSearch("hello");
    });

    expect(filter).toHaveBeenCalled();
    expect(result.current.filteredIds).toHaveLength(1);
  });
});
