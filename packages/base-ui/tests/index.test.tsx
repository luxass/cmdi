import { describe, expect, it, vi } from "vitest";
import { renderWithUser, screen } from "../../../test/test-utils";
import { Command, createCommandPalette, useCommandActions } from "../src/index.js";

describe("@cmdi/base-ui", () => {
  it("filters items through the command input", async () => {
    const { user } = renderWithUser(
      <Command>
        <Command.Input placeholder="Search..." />
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
          <Command.Item value="banana">Banana</Command.Item>
        </Command.List>
      </Command>,
    );

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Search..."), "app");

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();
  });

  it("renders dialog content and overlay when controlled open", () => {
    renderWithUser(
      <Command.Dialog
        open
        onOpenChange={() => {}}
        overlayClassName="overlay-class"
        contentClassName="content-class"
      >
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
        </Command.List>
      </Command.Dialog>,
    );

    const overlay = document.querySelector("[cmd-overlay]");
    const content = document.querySelector("[cmd-dialog]");

    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass("overlay-class");
    expect(content).toBeInTheDocument();
    expect(content).toHaveClass("content-class");
    expect(screen.getByText("Apple")).toBeInTheDocument();
  });

  it("renders palette actions only for the matching palette id", () => {
    function HouseActionRegistration() {
      useCommandActions("house-actions", [
        {
          id: "house.add-room",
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

    expect(screen.getByText("Add room")).toBeInTheDocument();
    expect(screen.getAllByText("Add room")).toHaveLength(1);
  });

  it("keeps actions isolated between createCommandPalette factories", () => {
    const house = createCommandPalette();
    const company = createCommandPalette();

    function HousePaletteActions() {
      house.usePaletteActions([
        {
          id: "house.action",
          value: "House action",
          onSelect: vi.fn(),
        },
      ]);

      return null;
    }

    function CompanyPaletteActions() {
      company.usePaletteActions([
        {
          id: "company.action",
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
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("applies a controlled value as the search state", () => {
    renderWithUser(
      <Command value="app">
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
          <Command.Item value="banana">Banana</Command.Item>
        </Command.List>
      </Command>,
    );

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();
  });
});
