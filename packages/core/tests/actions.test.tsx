import * as React from "react";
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
      value: "Add room",
      onSelect: vi.fn(),
    },
  ]);

  return null;
}

function LocalActions() {
  useCommandActions([
    {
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
    expect(screen.getByText("Add room")).not.toBeNull();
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

    expect(screen.getByText("Add room")).not.toBeNull();

    rerender(<Wrapper show={false} />);

    expect(screen.queryByText("Add room")).toBeNull();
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

    expect(screen.getByText("Open settings")).not.toBeNull();
  });

  it("runs the handler from the latest render", async () => {
    const store = createCommandStore();
    const reported: number[] = [];

    function CounterActions() {
      const [count, setCount] = React.useState(0);

      useCommandActions("counter", [
        {
          value: "Report count",
          onSelect: () => {
            reported.push(count);
          },
        },
      ]);

      return <button onClick={() => setCount((current) => current + 1)}>Increment</button>;
    }

    const { user } = renderWithUser(
      <>
        <CounterActions />
        <CommandProvider store={store} palette="counter">
          <CommandList>
            <CommandActions />
          </CommandList>
        </CommandProvider>
      </>,
    );

    await user.click(screen.getByText("Increment"));
    await user.click(screen.getByText("Increment"));
    await user.click(screen.getByText("Report count"));

    expect(reported).toEqual([2]);
  });
});
