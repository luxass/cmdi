import { describe, it, expect, vi } from "vitest";
import { render, act, waitFor } from "@testing-library/react";
import {
  CommandProvider,
  useCommandItem,
  useCommandState,
  createCommandStore,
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
      state = useCommandState((s) => s);
      return null;
    }

    render(
      <CommandProvider store={store}>
        <TestComponent />
      </CommandProvider>
    );

    expect(state).toMatchObject({
      search: "",
      selectedId: null,
      items: new Map(),
      filteredIds: [],
      loading: false,
      open: false,
    });
  });

  it("registers items automatically", async () => {
    let state: unknown;
    const store = createCommandStore();

    function TestComponent() {
      state = useCommandState((s) => s);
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
      </CommandProvider>
    );

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(2);
    });
  });

  it("filters items based on search", async () => {
    let state: unknown;
    const store = createCommandStore();

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(2);
    });

    await act(async () => {
      store.setSearch("app");
    });

    await waitFor(() => {
      expect((state as { filteredIds: string[] }).filteredIds).toHaveLength(1);
    });
  });

  it("auto-selects first item when items are registered", async () => {
    let state: unknown;
    const store = createCommandStore();

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect(filteredIds).toHaveLength(2);
      expect((state as { selectedId: string | null }).selectedId).toBe(filteredIds[0]);
    });
  });

  it("selects next item with selectNext", async () => {
    let state: unknown;
    const store = createCommandStore();

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
    });

    const filteredIds = (state as { filteredIds: string[] }).filteredIds;

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[1]);
  });

  it("selects previous item with selectPrev", async () => {
    let state: unknown;
    const store = createCommandStore();

    function Wrapper() {
      state = useCommandState((st) => st);
      return (
        <>
          <TestItem value="apple" testId="apple" />
          <TestItem value="banana" testId="banana" />
          <TestItem value="cherry" testId="cherry" />
        </>
      );
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>
    );

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
    });

    const filteredIds = (state as { filteredIds: string[] }).filteredIds;

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[1]);

    await act(async () => {
      store.selectPrev();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
  });

  it("loops navigation when loop is true", async () => {
    let state: unknown;
    const store = createCommandStore({ loop: true });

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
    });

    const filteredIds = (state as { filteredIds: string[] }).filteredIds;

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[1]);

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
  });

  it("does not loop navigation when loop is false", async () => {
    let state: unknown;
    const store = createCommandStore({ loop: false });

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect((state as { selectedId: string }).selectedId).toBe(filteredIds[0]);
    });

    const filteredIds = (state as { filteredIds: string[] }).filteredIds;

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[1]);

    await act(async () => {
      store.selectNext();
    });

    expect((state as { selectedId: string }).selectedId).toBe(filteredIds[1]);
  });

  it("calls onValueChange when search changes", async () => {
    const onValueChange = vi.fn();
    const store = createCommandStore({ onValueChange });

    function Wrapper() {
      return null;
    }

    render(
      <CommandProvider store={store}>
        <Wrapper />
      </CommandProvider>
    );

    await act(async () => {
      store.setSearch("test");
    });

    expect(onValueChange).toHaveBeenCalledWith("test");
  });

  it("handles custom filter function", async () => {
    const customFilter = vi.fn((value: string, search: string) => {
      if (value.includes(search)) return 1;
      return 0;
    });

    let state: unknown;
    const store = createCommandStore({ filter: customFilter });

    function Wrapper() {
      state = useCommandState((st) => st);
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
      </CommandProvider>
    );

    await act(async () => {
      store.setSearch("hello");
    });

    expect(customFilter).toHaveBeenCalled();

    await waitFor(() => {
      const filteredIds = (state as { filteredIds: string[] }).filteredIds;
      expect(filteredIds).toHaveLength(1);
    });
  });
});
