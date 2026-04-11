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
        <Dialog.Content data-testid="content">
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

describe("@cmdi/radix", () => {
  it("supports a shadcn-style wrapper with manual dialog composition", async () => {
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

    expect(screen.getByTestId("overlay")).toBeInTheDocument();
    expect(screen.getByTestId("content")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Search..."), "app");

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();
  });

  it("infers item value from rendered text and passes it to onSelect", async () => {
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
    function HouseActionRegistration() {
      useCommandActions("house-actions", [
        {
          value: "Add room",
          onSelect: vi.fn(),
        },
      ]);

      return null;
    }

    renderWithUser(
      <>
        <HouseActionRegistration />

        <Command palette="house-actions">
          <Command.List>
            <Command.Actions />
          </Command.List>
        </Command>

        <Command palette="company-actions">
          <Command.List>
            <Command.Actions />
          </Command.List>
        </Command>
      </>,
    );

    expect(screen.getAllByText("Add room")).toHaveLength(1);
  });

  it("keeps actions isolated between createCommandPalette factories", () => {
    const house = createCommandPalette();
    const company = createCommandPalette();

    function HousePaletteActions() {
      house.usePaletteActions([
        {
          value: "House action",
          onSelect: vi.fn(),
        },
      ]);

      return null;
    }

    function CompanyPaletteActions() {
      company.usePaletteActions([
        {
          value: "Company action",
          onSelect: vi.fn(),
        },
      ]);

      return null;
    }

    renderWithUser(
      <>
        <house.Command>
          <HousePaletteActions />
          <house.Command.List>
            <house.Command.Actions />
          </house.Command.List>
        </house.Command>

        <company.Command>
          <CompanyPaletteActions />
          <company.Command.List>
            <company.Command.Actions />
          </company.Command.List>
        </company.Command>
      </>,
    );

    expect(screen.getByText("House action")).toBeInTheDocument();
    expect(screen.getByText("Company action")).toBeInTheDocument();
  });

  it("treats root value as the selected item value", () => {
    renderWithUser(
      <Command value="banana">
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
          <Command.Item value="banana">Banana</Command.Item>
        </Command.List>
      </Command>,
    );

    expect(screen.getByText("Banana")).toHaveAttribute("data-selected", "true");
    expect(screen.getByText("Apple")).toHaveAttribute("data-selected", "false");
  });
});
