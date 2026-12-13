import { describe, expect, it, vi } from "vitest";

import { renderWithUser, screen } from "../../../test/test-utils";
import { Command, Dialog, createCommandPalette, useCommandActions } from "../src/index.js";

function CommandDialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="overlay" />
        <Dialog.Content data-testid="content">{children}</Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function HouseActionRegistration() {
  useCommandActions("house-actions", [
    {
      value: "Add room",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

function ActionPalette({ id }: { id: string }) {
  return (
    <Command palette={id}>
      <Command.List>
        <Command.Actions />
      </Command.List>
    </Command>
  );
}

function createTestPalette(actionValue: string) {
  const { Command, usePaletteActions } = createCommandPalette();

  function RegisterAction() {
    usePaletteActions([{ value: actionValue, onSelect: vi.fn() }]);

    return null;
  }

  return function TestPalette() {
    return (
      <Command>
        <RegisterAction />
        <Command.List>
          <Command.Actions />
        </Command.List>
      </Command>
    );
  };
}

describe("@cmdi/radix", () => {
  it("filters items inside a manually composed command dialog", async () => {
    const { user } = renderWithUser(
      <CommandDialog open onOpenChange={() => {}}>
        <Command>
          <Command.Input placeholder="Search..." />
          <Command.List>
            <Command.Item>Apple</Command.Item>
            <Command.Item>Banana</Command.Item>
          </Command.List>
        </Command>
      </CommandDialog>,
    );

    expect(screen.getByTestId("overlay")).not.toBeNull();
    expect(screen.getByTestId("content")).not.toBeNull();

    await user.type(screen.getByPlaceholderText("Search..."), "app");

    expect(screen.getByText("Apple")).not.toBeNull();
    expect(screen.queryByText("Banana")).toBeNull();
  });

  it("passes the item label without the keyboard shortcut to onSelect", async () => {
    const onSelect = vi.fn();

    const { user } = renderWithUser(
      <Command>
        <Command.List>
          <Command.Item onSelect={onSelect}>
            <span>Copy</span>
            <span data-slot="command-shortcut">⌘C</span>
          </Command.Item>
        </Command.List>
      </Command>,
    );

    await user.click(screen.getByText("Copy"));

    expect(onSelect).toHaveBeenCalledWith("Copy");
  });

  it("renders palette actions only for the matching palette id", () => {
    renderWithUser(
      <>
        <HouseActionRegistration />

        <ActionPalette id="house-actions" />
        <ActionPalette id="company-actions" />
      </>,
    );

    expect(screen.getAllByText("Add room")).toHaveLength(1);
  });

  it("keeps actions separate across createCommandPalette calls", () => {
    const HousePalette = createTestPalette("House action");
    const CompanyPalette = createTestPalette("Company action");

    renderWithUser(
      <>
        <HousePalette />
        <CompanyPalette />
      </>,
    );

    expect(screen.getByText("House action")).not.toBeNull();
    expect(screen.getByText("Company action")).not.toBeNull();
  });

  it("selects only the item whose value matches the command root value", () => {
    renderWithUser(
      <Command value="banana">
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
          <Command.Item value="banana">Banana</Command.Item>
        </Command.List>
      </Command>,
    );

    expect(screen.getByText("Banana").getAttribute("data-selected")).toBe("true");
    expect(screen.getByText("Apple").getAttribute("data-selected")).toBe("false");
  });
});
