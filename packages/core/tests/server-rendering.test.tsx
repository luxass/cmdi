import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Command, useCommandActions } from "../src/index.js";

function RegisteredActions() {
  useCommandActions("server-rendering", [{ value: "Registered action", onSelect: () => {} }]);
  return null;
}

function Palette() {
  return (
    <>
      <RegisteredActions />
      <Command palette="server-rendering" label="Commands">
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Group heading="Fruit">
            <Command.Item value="Apple">Apple</Command.Item>
            <Command.Item>Banana</Command.Item>
          </Command.Group>
          <Command.Actions />
        </Command.List>
      </Command>
    </>
  );
}

function optionTexts(container: Element) {
  return Array.from(container.querySelectorAll("[role=option]")).map(
    (option) => option.textContent,
  );
}

describe("server rendering", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("includes the command root and input in the server markup", () => {
    const html = renderToString(<Palette />);

    expect(html).toContain("cmd-root");
    expect(html).toContain("cmd-input");
  });

  it("hydrates the server markup and then shows every item", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Palette />);
    document.body.append(container);

    const root = await act(async () => hydrateRoot(container, <Palette />));

    try {
      expect(optionTexts(container)).toEqual(["Apple", "Banana", "Registered action"]);
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      await act(async () => root.unmount());
      container.remove();
    }
  });
});
