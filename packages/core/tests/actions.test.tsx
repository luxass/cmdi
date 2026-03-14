import { describe, expect, it, vi } from "vitest";
import { render, screen } from "../../../test/test-utils";
import {
  CommandActions,
  CommandList,
  CommandPaletteProvider,
  CommandProvider,
  createCommandStore,
  useCommandActions,
} from "../src/index.js";

function HouseActions() {
  useCommandActions("house", [
    {
      id: "house.add-room",
      value: "Add room",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

function LocalActions() {
  useCommandActions([
    {
      id: "local.settings",
      value: "Open settings",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

describe("useCommandActions", () => {
  it("isolates actions by palette id", () => {
    const houseStore = createCommandStore();
    const companyStore = createCommandStore();

    render(
      <>
        <HouseActions />

        <CommandPaletteProvider palette="house">
          <CommandProvider store={houseStore}>
            <CommandList>
              <CommandActions />
            </CommandList>
          </CommandProvider>
        </CommandPaletteProvider>

        <CommandPaletteProvider palette="company">
          <CommandProvider store={companyStore}>
            <CommandList>
              <CommandActions />
            </CommandList>
          </CommandProvider>
        </CommandPaletteProvider>
      </>,
    );

    expect(screen.getAllByText("Add room")).toHaveLength(1);
    expect(screen.getByText("Add room")).toBeInTheDocument();
  });

  it("unregisters actions on unmount", () => {
    const houseStore = createCommandStore();

    function Wrapper({ show }: { show: boolean }) {
      return (
        <>
          {show ? <HouseActions /> : null}
          <CommandPaletteProvider palette="house">
            <CommandProvider store={houseStore}>
              <CommandList>
                <CommandActions />
              </CommandList>
            </CommandProvider>
          </CommandPaletteProvider>
        </>
      );
    }

    const { rerender } = render(<Wrapper show />);

    expect(screen.getByText("Add room")).toBeInTheDocument();

    rerender(<Wrapper show={false} />);

    expect(screen.queryByText("Add room")).not.toBeInTheDocument();
  });

  it("can infer the palette from local context", () => {
    const store = createCommandStore();

    render(
      <CommandPaletteProvider palette="local">
        <LocalActions />
        <CommandProvider store={store}>
          <CommandList>
            <CommandActions />
          </CommandList>
        </CommandProvider>
      </CommandPaletteProvider>,
    );

    expect(screen.getByText("Open settings")).toBeInTheDocument();
  });
});
