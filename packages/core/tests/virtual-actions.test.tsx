import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fireEvent, renderWithUser, screen } from "../../../test/test-utils";
import { Command, useCommandActions } from "../src/index";

const rowHeight = 32;
const visibleRows = 4;
const overscan = 3;
const viewportHeight = visibleRows * rowHeight;
const allActions = Array.from({ length: 1000 }, (_, index) => index);

interface PaletteProps {
  actions?: number[];
  onSelect?: (index: number) => void;
  mixed?: boolean;
  virtualized?: boolean;
}

function Palette({ actions = allActions, onSelect, mixed, virtualized = true }: PaletteProps) {
  useCommandActions(
    "virtual",
    actions.map((index) => ({
      id: `action-${index}`,
      value: `Action ${index}`,
      keywords: index === 987 ? ["needle"] : undefined,
      onSelect: () => onSelect?.(index),
      disabled: index === 1,
    })),
  );

  return (
    <Command palette="virtual">
      <Command.Input placeholder="Search" />
      <Command.List style={{ height: viewportHeight, overflowY: "auto" }}>
        <Command.Empty>Nothing</Command.Empty>
        {mixed && <Command.Item value="Before">Before</Command.Item>}
        <Command.Group heading="Actions">
          <Command.Actions virtualized={virtualized} itemHeight={rowHeight} overscan={overscan} />
        </Command.Group>
        {mixed && <Command.Item value="After">After</Command.Item>}
      </Command.List>
    </Command>
  );
}

function RankedPalette() {
  useCommandActions("ranked", [
    { value: "apple", onSelect: vi.fn() },
    { value: "big apple", onSelect: vi.fn() },
  ]);

  return (
    <Command palette="ranked">
      <Command.Input />
      <Command.List>
        <Command.Group heading="Desserts">
          <Command.Item value="apple pie">apple pie</Command.Item>
        </Command.Group>
        <Command.Actions virtualized />
      </Command.List>
    </Command>
  );
}

function trackResizeObserver() {
  const observe = vi.fn();
  const unobserve = vi.fn();
  const disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
    },
  );
  return { observe, unobserve, disconnect };
}

function activeOption() {
  const id = screen.getByRole("combobox").getAttribute("aria-activedescendant");
  return id ? document.getElementById(id) : null;
}

/** The test DOM does not calculate layout. Position the requested row at the top of the list. */
async function scrollToRow(index: number) {
  const list = screen.getByRole("listbox");
  const block = list.querySelector<HTMLElement>("[cmd-virtual-actions]");
  if (!block) throw new Error("Missing virtual action block");

  Object.defineProperty(list, "clientHeight", { value: viewportHeight });
  const bounds = new DOMRect(0, -index * rowHeight, 300, allActions.length * rowHeight);
  vi.spyOn(block, "getBoundingClientRect").mockReturnValue(bounds);

  await React.act(async () => {
    list.dispatchEvent(new Event("scroll"));
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("virtualized Command.Actions", () => {
  it("reports the full result count even when only the first window is mounted", async () => {
    renderWithUser(<Palette />);

    await scrollToRow(0);

    expect(screen.getAllByRole("option")).toHaveLength(visibleRows + overscan);
    expect(activeOption()?.textContent).toBe("Action 0");
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1000");
  });

  it("skips disabled actions on ArrowDown", async () => {
    const { user } = renderWithUser(<Palette />);
    await user.click(screen.getByRole("combobox"));

    await user.keyboard("{ArrowDown}");

    expect(activeOption()?.textContent).toBe("Action 2");
  });

  it("wraps to the last action on ArrowUp", async () => {
    const { user } = renderWithUser(<Palette />);
    await user.click(screen.getByRole("combobox"));

    await user.keyboard("{ArrowUp}");

    expect(activeOption()?.textContent).toBe("Action 999");
    expect(activeOption()?.getAttribute("aria-posinset")).toBe("1000");
  });

  it("runs the newly mounted action on Enter after wrapping", async () => {
    const onSelect = vi.fn();
    const { user } = renderWithUser(<Palette onSelect={onSelect} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowUp}");

    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledWith(999);
  });

  it("keeps the active option attached when the user scrolls away", async () => {
    renderWithUser(<Palette />);
    const selected = screen.getByText("Action 0");

    await scrollToRow(500);

    const windowSize = visibleRows + 2 * overscan;
    expect(screen.getAllByRole("option")).toHaveLength(windowSize + 1);
    expect(activeOption()).toBe(selected);
    expect(screen.queryByText("Action 1")).toBeNull();
  });

  it("reports the position in the full list after scrolling", async () => {
    renderWithUser(<Palette />);

    await scrollToRow(500);

    expect(screen.getByText("Action 500").getAttribute("aria-posinset")).toBe("501");
  });

  it("selects a newly visible action on click", async () => {
    const { user } = renderWithUser(<Palette />);
    await scrollToRow(500);
    const visible = screen.getByText("Action 500");

    await user.click(visible);

    expect(activeOption()).toBe(visible);
  });

  it("matches keywords of unmounted actions", async () => {
    const { user } = renderWithUser(<Palette />);
    expect(screen.queryByText("Action 987")).toBeNull();

    await user.type(screen.getByRole("combobox"), "needle");

    expect(activeOption()?.textContent).toBe("Action 987");
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1");
  });

  it("runs the latest callback when an offscreen action becomes visible", async () => {
    const onSelect = vi.fn();
    const { user, rerender } = renderWithUser(<Palette />);
    rerender(<Palette onSelect={onSelect} />);
    await user.type(screen.getByRole("combobox"), "needle");

    await user.click(screen.getByRole("option"));

    expect(onSelect).toHaveBeenCalledWith(987);
  });

  it("restores the full result count after clearing an empty search result", async () => {
    const { user } = renderWithUser(<Palette />);
    const input = screen.getByRole("combobox");
    await user.type(input, "xyz");
    expect(screen.getByText("Nothing")).toBeTruthy();

    await user.clear(input);

    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1000");
  });

  it("enters the virtual block from the preceding static item", async () => {
    const { user } = renderWithUser(<Palette mixed />);
    await user.click(screen.getByRole("combobox"));
    expect(activeOption()?.textContent).toBe("Before");

    await user.keyboard("{ArrowDown}");

    expect(activeOption()?.textContent).toBe("Action 0");
  });

  it("enters the virtual block from the following static item", async () => {
    const { user } = renderWithUser(<Palette mixed />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowUp}");
    expect(activeOption()?.textContent).toBe("After");

    await user.keyboard("{ArrowUp}");

    expect(activeOption()?.textContent).toBe("Action 999");
  });

  it("removes unregistered actions from keyboard navigation", async () => {
    const { user, rerender } = renderWithUser(<Palette mixed />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");

    rerender(<Palette mixed actions={[]} />);
    await user.keyboard("{ArrowUp}");

    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(activeOption()?.textContent).toBe("After");
  });

  it("preserves the selected action's identity when it moves", async () => {
    const { user, rerender } = renderWithUser(<Palette actions={[0, 2, 3, 4]} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    const selected = screen.getByText("Action 2");

    rerender(<Palette actions={[0, 4, 2, 3]} />);

    expect(activeOption()).toBe(selected);
    expect(selected.getAttribute("aria-posinset")).toBe("3");
  });

  it("falls back to the first action when the selected action is removed", async () => {
    const onSelect = vi.fn();
    const { user, rerender } = renderWithUser(<Palette actions={[0, 2, 3]} onSelect={onSelect} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    expect(activeOption()?.textContent).toBe("Action 2");

    rerender(<Palette actions={[0, 3]} onSelect={onSelect} />);
    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledWith(0);
  });

  it("does not scroll to the selection when unrelated actions change", () => {
    const { rerender } = renderWithUser(<Palette />);
    const selected = screen.getByText("Action 0");
    const scroll = vi.spyOn(selected, "scrollIntoView").mockImplementation(() => {});
    scroll.mockClear();

    rerender(<Palette actions={allActions.slice(0, -1)} />);

    expect(activeOption()).toBe(selected);
    expect(scroll).not.toHaveBeenCalled();
  });

  it("scrolls to the selected option after moving its block to the front", () => {
    renderWithUser(<RankedPalette />);
    const list = screen.getByRole("listbox");
    const option = screen.getByText("apple");
    const firstBlocks: (Element | null)[] = [];
    vi.spyOn(option, "scrollIntoView").mockImplementation(() => {
      firstBlocks.push(list.firstElementChild);
    });

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "apple" } });

    expect(activeOption()).toBe(option);
    expect(firstBlocks).toEqual([list.querySelector("[cmd-virtual-actions]")]);
  });

  it("counts offscreen options when announcing static items on either side", () => {
    renderWithUser(<Palette mixed />);

    const before = screen.getByText("Before");
    const after = screen.getByText("After");

    expect(before.getAttribute("aria-posinset")).toBe("1");
    expect(before.getAttribute("aria-setsize")).toBe("1002");
    expect(screen.getByText("Action 0").getAttribute("aria-posinset")).toBe("2");
    expect(after.getAttribute("aria-posinset")).toBe("1002");
    expect(after.getAttribute("aria-setsize")).toBe("1002");
  });

  it("updates static positions when filtering removes the virtual results", async () => {
    const { user } = renderWithUser(<Palette mixed />);

    await user.type(screen.getByRole("combobox"), "After");

    const after = screen.getByText("After");
    expect(after.getAttribute("aria-posinset")).toBe("1");
    expect(after.getAttribute("aria-setsize")).toBe("1");
  });

  it("keeps the same resize subscriptions while filtering in place", async () => {
    const { observe, disconnect } = trackResizeObserver();
    const { user } = renderWithUser(<Palette />);
    observe.mockClear();
    disconnect.mockClear();

    await user.type(screen.getByRole("combobox"), "Act");

    expect(observe).not.toHaveBeenCalled();
    expect(disconnect).not.toHaveBeenCalled();
  });

  it("tracks the preceding group as ranking moves it past the virtual block and back", async () => {
    const { observe, unobserve } = trackResizeObserver();
    const { user } = renderWithUser(<RankedPalette />);
    const group = screen.getByRole("group");
    const input = screen.getByRole("combobox");
    observe.mockClear();

    await user.type(input, "apple");

    expect(unobserve).toHaveBeenCalledWith(group);

    await user.clear(input);

    expect(observe).toHaveBeenCalledWith(group);
  });

  it("observes content above the block for changes to its position", () => {
    const { observe, disconnect } = trackResizeObserver();

    const { unmount } = renderWithUser(<Palette mixed />);

    expect(observe).toHaveBeenCalledWith(screen.getByText("Before"));
    expect(observe).toHaveBeenCalledWith(screen.getByText("Actions"));

    disconnect.mockClear();
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("switches back to fully mounted actions without duplicate registrations", async () => {
    const actions = allActions.slice(0, 50);
    const { rerender } = renderWithUser(<Palette actions={actions} />);
    rerender(<Palette actions={actions} virtualized={false} />);
    expect(screen.getAllByRole("option")).toHaveLength(50);

    // A normal item's unregistration batch ends in a microtask.
    await React.act(async () => rerender(<Palette actions={actions} />));

    expect(activeOption()?.getAttribute("aria-setsize")).toBe("50");
  });
});
