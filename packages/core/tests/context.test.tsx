import { act, render, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import {
  CommandProvider,
  createCommandStore,
  useCommandItem,
  useCommandState,
} from "../src/index.js";

function TestItem({
  value,
  keywords,
  disabled,
  testId,
}: {
  value: string;
  keywords?: string[];
  disabled?: boolean;
  testId: string;
}) {
  const { isSelected, isVisible } = useCommandItem(value, keywords, disabled);

  return (
    <div data-testid={testId} data-selected={isSelected} data-visible={isVisible}>
      {value}
    </div>
  );
}

describe("CommandProvider", () => {
  it("provides initial state", () => {
    let state: unknown;
    const store = createCommandStore();

    function TestComponent() {
      state = useCommandState((snapshot) => snapshot);
      return null;
    }

    render(
      <CommandProvider store={store}>
        <TestComponent />
      </CommandProvider>,
    );

    expect(state).toMatchObject({
      search: "",
      value: null,
      selectedId: null,
      items: new Map(),
      filteredIds: [],
      loading: false,
    });
  });

  it("registers items automatically and tracks the selected value", async () => {
    let state: unknown;
    const store = createCommandStore();

    function TestComponent() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <TestComponent />
      </CommandProvider>,
    );

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(2);
      expect((state as { value: string | null }).value).toBe("apple");
    });
  });

  it("filters items based on search", async () => {
    let state: unknown;
    const store = createCommandStore();

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await act(async () => {
      store.setSearch("app");
    });

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(1);
      expect((state as { value: string | null }).value).toBe("apple");
    });
  });

  it("supports a controlled selected value", async () => {
    let state: unknown;
    const store = createCommandStore({ value: "banana" });

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await waitFor(() => {
      expect((state as { value: string | null }).value).toBe("banana");
      expect((state as { selectedId: string | null }).selectedId).not.toBeNull();
    });
  });

  it("calls onValueChange when selection changes", async () => {
    const onValueChange = vi.fn();
    let state: unknown;
    const store = createCommandStore({ onValueChange });

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await waitFor(() => {
      expect((state as { value: string | null }).value).toBe("apple");
    });

    await act(async () => {
      store.selectNext();
    });

    expect(onValueChange).toHaveBeenCalledWith("banana");
    expect((state as { value: string | null }).value).toBe("banana");
  });

  it("loops navigation when loop is true", async () => {
    let state: unknown;
    const store = createCommandStore({ loop: true });

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await act(async () => {
      store.selectNext();
      store.selectNext();
    });

    expect((state as { value: string | null }).value).toBe("apple");
  });

  it("does not loop navigation when loop is false", async () => {
    let state: unknown;
    const store = createCommandStore({ loop: false });

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await act(async () => {
      store.selectNext();
      store.selectNext();
    });

    expect((state as { value: string | null }).value).toBe("banana");
  });

  it("handles a custom filter function", async () => {
    const customFilter = vi.fn((value: string, search: string) => {
      if (value.includes(search)) {
        return 1;
      }
      return 0;
    });

    let state: unknown;
    const store = createCommandStore({ filter: customFilter });

    function Wrapper() {
      state = useCommandState((snapshot) => snapshot);
      return (
        <>
          <TestItem value="hello world" testId="hello" />
          <TestItem value="goodbye world" testId="goodbye" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>,
    );

    await act(async () => {
      store.setSearch("hello");
    });

    expect(customFilter).toHaveBeenCalled();

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(1);
    });
  });
});
