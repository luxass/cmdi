import { expect, it, vi } from "vitest";

import { renderWithUser, screen } from "../../../test/test-utils";
import { Command, useCommandActions } from "../src/index.js";

function Palette({ names, onSelect }: { names: string[]; onSelect: (name: string) => void }) {
  useCommandActions(
    "mounted-order",
    names.map((value) => ({ id: value, value, onSelect: () => onSelect(value) })),
  );

  return (
    <Command palette="mounted-order" label="Actions">
      <Command.Input placeholder="Search" />
      <Command.List>
        <Command.Actions />
      </Command.List>
    </Command>
  );
}

it("moves down from the selected action to its new neighbor after a reorder", async () => {
  const onSelect = vi.fn();
  const { user, rerender } = renderWithUser(
    <Palette names={["Open", "Save", "Close"]} onSelect={onSelect} />,
  );
  await user.click(screen.getByPlaceholderText("Search"));
  await user.keyboard("{ArrowDown}");

  rerender(<Palette names={["Save", "Open", "Close"]} onSelect={onSelect} />);

  expect(screen.getByRole("option", { selected: true }).textContent).toBe("Save");

  await user.keyboard("{ArrowDown}{Enter}");

  expect(onSelect).toHaveBeenCalledWith("Open");
});

it("keeps the new action order when a search is cleared", async () => {
  const onSelect = vi.fn();
  const { user, rerender } = renderWithUser(
    <Palette names={["Open file", "File", "Save file"]} onSelect={onSelect} />,
  );
  rerender(<Palette names={["Save file", "File", "Open file"]} onSelect={onSelect} />);

  const input = screen.getByPlaceholderText("Search");
  await user.type(input, "file");
  await user.clear(input);

  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
    "Save file",
    "File",
    "Open file",
  ]);
});
