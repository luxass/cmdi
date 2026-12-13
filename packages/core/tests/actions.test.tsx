import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { renderWithUser, screen, within } from "../../../test/test-utils";
import {
  CommandActions,
  CommandList,
  CommandProvider,
  createCommandStore,
  useCommandActions,
} from "../src/index.js";

function ActionPalette({ palette, children }: React.PropsWithChildren<{ palette: string }>) {
  const [store] = React.useState(() => createCommandStore());

  return (
    <CommandProvider store={store} palette={palette}>
      {children}
      <CommandList aria-label={palette}>
        <CommandActions />
      </CommandList>
    </CommandProvider>
  );
}

function HouseActions() {
  useCommandActions("house", [{ value: "Add room", onSelect: vi.fn() }]);
  return null;
}

function LocalActions() {
  useCommandActions([{ value: "Open settings", onSelect: vi.fn() }]);
  return null;
}

describe("useCommandActions", () => {
  it("shows actions only in the matching palette", () => {
    renderWithUser(
      <>
        <HouseActions />
        <ActionPalette palette="house" />
        <ActionPalette palette="company" />
      </>,
    );

    const house = within(screen.getByLabelText("house"));
    const company = within(screen.getByLabelText("company"));

    expect(house.getByText("Add room")).not.toBeNull();
    expect(company.queryByText("Add room")).toBeNull();
  });

  it("unregisters actions on unmount", () => {
    const { rerender } = renderWithUser(
      <>
        <ActionPalette palette="house" />
        <HouseActions />
      </>,
    );

    expect(screen.getByText("Add room")).not.toBeNull();

    rerender(<ActionPalette palette="house" />);

    expect(screen.queryByText("Add room")).toBeNull();
  });

  it("infers the palette from local context", () => {
    renderWithUser(
      <ActionPalette palette="local">
        <LocalActions />
      </ActionPalette>,
    );

    expect(screen.getByText("Open settings")).not.toBeNull();
  });

  it("runs the handler from the latest render", async () => {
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
        <ActionPalette palette="counter" />
      </>,
    );

    await user.click(screen.getByText("Increment"));
    await user.click(screen.getByText("Increment"));
    await user.click(screen.getByText("Report count"));

    expect(reported).toEqual([2]);
  });
});
