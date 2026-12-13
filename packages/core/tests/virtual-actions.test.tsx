import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { renderWithUser, screen } from "../../../test/test-utils";
import { Command, useCommandActions } from "../src/index";

function Palette({
  count = 1000,
  onSelect = () => {},
  mixed = false,
  virtualized = true,
}: {
  count?: number;
  onSelect?: (index: number) => void;
  mixed?: boolean;
  virtualized?: boolean;
}) {
  useCommandActions(
    "virtual",
    Array.from({ length: count }, (_, index) => ({
      value: `Action ${index}`,
      keywords: index === 987 ? ["needle"] : undefined,
      onSelect: () => onSelect(index),
      disabled: index === 1,
    })),
  );
  return (
    <Command palette="virtual">
      <Command.Input placeholder="Search" />
      <Command.List style={{ height: 128, overflowY: "auto" }}>
        <Command.Empty>Nothing</Command.Empty>
        {mixed && <Command.Item value="Before">Before</Command.Item>}
        <Command.Group heading="Actions">
          <Command.Actions virtualized={virtualized} itemHeight={32} overscan={3} />
        </Command.Group>
        {mixed && <Command.Item value="After">After</Command.Item>}
      </Command.List>
    </Command>
  );
}

function activeOption() {
  const id = screen.getByPlaceholderText("Search").getAttribute("aria-activedescendant");
  return id ? document.getElementById(id) : null;
}

describe("virtualized Command.Actions", () => {
  it("keeps the active row mounted through wrapping and skips disabled actions", async () => {
    const onSelect = vi.fn();
    const { user } = renderWithUser(<Palette onSelect={onSelect} />);
    expect(screen.getAllByRole("option").length).toBeLessThan(30);
    expect(activeOption()?.textContent).toBe("Action 0");
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1000");
    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("{ArrowDown}");
    expect(activeOption()?.textContent).toBe("Action 2");
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(activeOption()?.getAttribute("aria-posinset")).toBe("1000");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(999);
  });

  it("updates the window on scroll while keeping the active option attached", async () => {
    const { user } = renderWithUser(<Palette />);
    const list = screen.getByRole("listbox");
    const block = list.querySelector<HTMLElement>("[cmd-virtual-actions]");
    if (!block) throw new Error("Missing virtual action block");
    Object.defineProperty(list, "clientHeight", { value: 128 });
    vi.spyOn(block, "getBoundingClientRect").mockReturnValue(new DOMRect(0, -16000, 300, 32000));
    await React.act(async () => list.dispatchEvent(new Event("scroll")));
    expect(screen.getAllByRole("option")).toHaveLength(11);
    expect(activeOption()?.textContent).toBe("Action 0");
    expect(screen.queryByText("Action 1")).toBeNull();
    const visible = screen.getByText("Action 500");
    expect(visible.getAttribute("aria-posinset")).toBe("501");
    await user.click(visible);
    expect(activeOption()).toBe(visible);
  });

  it("searches unmounted keywords, restores the full list and uses the latest callback", async () => {
    const onSelect = vi.fn();
    const { user, rerender } = renderWithUser(<Palette />);
    expect(screen.queryByText("Action 987")).toBeNull();
    rerender(<Palette onSelect={onSelect} />);
    const input = screen.getByPlaceholderText("Search");
    await user.type(input, "needle");
    expect(activeOption()?.textContent).toBe("Action 987");
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1");
    await user.click(screen.getByRole("option"));
    expect(onSelect).toHaveBeenCalledWith(987);
    await user.type(input, "xyz");
    expect(screen.getByText("Nothing")).toBeTruthy();
    await user.clear(input);
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("1000");
  });

  it("navigates through the full block between static siblings and removes stale rows", async () => {
    const { user, rerender } = renderWithUser(<Palette mixed />);
    expect(activeOption()?.textContent).toBe("Before");
    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("{ArrowDown}");
    expect(activeOption()?.textContent).toBe("Action 0");
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(activeOption()?.textContent).toBe("After");
    await user.keyboard("{ArrowUp}");
    expect(activeOption()?.textContent).toBe("Action 999");
    rerender(<Palette mixed count={0} />);
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await user.keyboard("{ArrowUp}");
    expect(activeOption()?.textContent).toBe("After");
  });

  it("supports switching back to fully mounted actions without duplicate registrations", async () => {
    const { rerender } = renderWithUser(<Palette count={50} />);
    rerender(<Palette count={50} virtualized={false} />);
    expect(screen.getAllByRole("option")).toHaveLength(50);
    // A normal item's unregistration batch ends in a microtask.
    await React.act(async () => rerender(<Palette count={50} />));
    expect(activeOption()?.getAttribute("aria-setsize")).toBe("50");
  });
});
