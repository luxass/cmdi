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
  let container: HTMLDivElement | null = null;

  afterEach(() => {
    container?.remove();
    container = null;
    vi.restoreAllMocks();
  });

  it("renders a palette to a string without throwing", () => {
    const html = renderToString(<Palette />);

    expect(html).toContain("cmd-root");
    expect(html).toContain("cmd-input");
  });

  it("hydrates the server markup and then shows every item", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    container = document.createElement("div");
    container.innerHTML = renderToString(<Palette />);
    document.body.append(container);

    await act(async () => {
      hydrateRoot(container as HTMLDivElement, <Palette />);
    });

    expect(optionTexts(container)).toEqual(["Apple", "Banana", "Registered action"]);
    expect(consoleError).not.toHaveBeenCalled();
  });
});
