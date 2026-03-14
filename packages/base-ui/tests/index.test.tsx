import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Command } from "../src/index.js";

describe("@cmdi/base-ui", () => {
  it("renders without requiring an external store", () => {
    render(
      <Command>
        <Command.List>
          <Command.Item value="apple">Apple</Command.Item>
        </Command.List>
      </Command>,
    );

    expect(screen.getByText("Apple")).toBeTruthy();
  });
});
