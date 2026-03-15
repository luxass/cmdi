import { describe, expect, it, vi } from "vitest";
import { renderWithUser, screen } from "../../../test/test-utils";
import {
  CommandActions,
  CommandList,
  CommandProvider,
  createCommandStore,
  useCommandActions,
} from "../src/index.js";

function HouseActions() {
  useCommandActions("house", [
    {
      label: "Add room",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

function LocalActions() {
  useCommandActions([
    {
      label: "Open settings",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

describe("useCommandActions", () => {
  it("isolates actions by palette id", () => {
    const houseStore = createCommandStore();
    const companyStore = createCommandStore();

    renderWithUser(
        <>
        <HouseActions />

        <CommandProvider store={houseStore} palette="house">
          <CommandList>
            <CommandActions />
          </CommandList>
        </CommandProvider>

        <CommandProvider store={companyStore} palette="company">
          <CommandList>
            <CommandActions />
          </CommandList>
        </CommandProvider>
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
          <CommandProvider store={houseStore} palette="house">
            <CommandList>
              <CommandActions />
            </CommandList>
          </CommandProvider>
        </>
      );
    }

    const { rerender } = renderWithUser(<Wrapper show />);

    expect(screen.getByText("Add room")).toBeInTheDocument();

    rerender(<Wrapper show={false} />);

    expect(screen.queryByText("Add room")).not.toBeInTheDocument();
  });

  it("can infer the palette from local context", () => {
    const store = createCommandStore();

    renderWithUser(
      <CommandProvider store={store} palette="local">
        <LocalActions />
        <CommandList>
          <CommandActions />
        </CommandList>
      </CommandProvider>,
    );

    expect(screen.getByText("Open settings")).toBeInTheDocument();
  });
});
