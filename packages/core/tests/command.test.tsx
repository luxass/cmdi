import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { renderWithUser, screen } from "../../../test/test-utils";
import { Command, useCommandActions, useStore } from "../src/index.js";

/** Option texts in the order they appear in the DOM, which is the order the user sees. */
function shownOptions() {
  return screen.getAllByRole("option").map((option) => option.textContent);
}

function selectedOption() {
  const selected = screen
    .getAllByRole("option")
    .filter((option) => option.getAttribute("aria-selected") === "true")
    .map((option) => option.textContent);

  expect(selected.length).toBeLessThanOrEqual(1);
  return selected[0] ?? null;
}

async function walkResults(user: ReturnType<typeof renderWithUser>["user"], count: number) {
  const visited = [selectedOption()];

  for (let step = 1; step < count; step += 1) {
    await user.keyboard("{ArrowDown}");
    visited.push(selectedOption());
  }

  return visited;
}

function FruitPalette({ items, loop }: { items: string[]; loop?: boolean }) {
  return (
    <Command loop={loop}>
      <Command.Input placeholder="Search" />
      <Command.List>
        {items.map((item) => (
          <Command.Item key={item} value={item}>
            {item}
          </Command.Item>
        ))}
      </Command.List>
    </Command>
  );
}

function DisabledPalette({ loop, twoDisabled }: { loop?: boolean; twoDisabled?: boolean }) {
  return (
    <Command loop={loop}>
      <Command.Input placeholder="Search" />
      <Command.List>
        <Command.Item value="One" disabled>
          One
        </Command.Item>
        <Command.Item value="Two" disabled={twoDisabled}>
          Two
        </Command.Item>
        <Command.Item value="Three" disabled>
          Three
        </Command.Item>
        <Command.Item value="Four">Four</Command.Item>
      </Command.List>
    </Command>
  );
}

function InlineKeywordsPalette() {
  const [, setRenderCount] = React.useState(0);

  return (
    <>
      <button onClick={() => setRenderCount((count) => count + 1)}>Render again</button>
      <Command disablePointerSelection>
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Item value="Alpha" keywords={["first"]}>
            Alpha
          </Command.Item>
          <Command.Item value="Beta">Beta</Command.Item>
          <Command.Item value="Gamma" keywords={["third"]}>
            Gamma
          </Command.Item>
        </Command.List>
      </Command>
    </>
  );
}

function MixedLayoutActions() {
  useCommandActions("mixed-layout", [
    { value: "Open map", keywords: ["navigate"], onSelect: () => {} },
    { value: "Map settings", onSelect: () => {} },
  ]);

  return null;
}

function ResultOrderActions() {
  useCommandActions("result-order", [
    { value: "Crab apple", onSelect: () => {} },
    { value: "Apple", onSelect: () => {} },
  ]);

  return null;
}

/** Counts store notifications. Render it as the first child so it subscribes before items register. */
function StoreNotificationCounter({ notifications }: { notifications: { count: number } }) {
  const store = useStore();

  React.useEffect(
    () =>
      store.subscribe(() => {
        notifications.count += 1;
      }),
    [store],
  );

  return null;
}

function CountingPalette({
  items,
  notifications,
  inferValues = false,
}: {
  items: string[];
  notifications: { count: number };
  /** Leave out the value prop, so each item reads its value from its text. */
  inferValues?: boolean;
}) {
  return (
    <Command>
      <StoreNotificationCounter notifications={notifications} />
      <Command.Input placeholder="Search" />
      <Command.List>
        <Command.Group heading="Fruit">
          {items.map((item) => (
            <Command.Item key={item} value={inferValues ? undefined : item}>
              {item}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command>
  );
}

const manyItems = Array.from({ length: 200 }, (_, index) => `Item ${index + 1}`);

function ManyRegisteredActions() {
  useCommandActions(
    "many-actions",
    manyItems.map((value) => ({ value, onSelect: () => {} })),
  );
  return null;
}

function MixedLayoutPalette() {
  return (
    <>
      <MixedLayoutActions />
      <Command palette="mixed-layout">
        <div data-slot="command-input-wrapper">
          <Command.Input placeholder="Search" />
        </div>
        <Command.List>
          <Command.Loading />
          <Command.Empty>Nothing found</Command.Empty>
          <Command.Group heading="Navigation">
            <Command.Item value="Go home">Go home</Command.Item>
            <Command.Item value="Go to the map page">Go to the map page</Command.Item>
          </Command.Group>
          <Command.Separator />
          <Command.Group heading="Utilities">
            <Command.Item value="Copy URL">Copy URL</Command.Item>
            <Command.Item value="Map legend">Map legend</Command.Item>
          </Command.Group>
          <Command.Actions />
        </Command.List>
      </Command>
    </>
  );
}

function GroupedPalette() {
  return (
    <Command>
      <Command.Input placeholder="Search" />
      <Command.List>
        <Command.Empty>Nothing found</Command.Empty>
        <Command.Group heading="Fruit">
          <Command.Item value="Crab apple">Crab apple</Command.Item>
          <Command.Item value="Pineapple">Pineapple</Command.Item>
        </Command.Group>
        <Command.Separator />
        <Command.Group heading="Companies">
          <Command.Item value="Banana Republic">Banana Republic</Command.Item>
          <Command.Item value="Apple">Apple</Command.Item>
        </Command.Group>
      </Command.List>
    </Command>
  );
}

function listLayout() {
  const list = screen.getByRole("listbox");

  return Array.from(list.children).map((child) => {
    if (child.hasAttribute("cmd-separator")) return "separator";
    if (child.hasAttribute("cmd-actions")) return "actions";
    return child.querySelector("[cmd-group-heading]")?.textContent ?? child.textContent;
  });
}

function OpenCommandPalette({
  label,
  value,
  onSelect,
}: {
  label: string;
  value?: string;
  onSelect: (value: string) => void;
}) {
  return (
    <Command>
      <Command.Input placeholder="Search" />
      <Command.List>
        <Command.Item value={value} onSelect={onSelect}>
          <span data-slot="icon">Icon</span>
          <span>Open</span> {label}
          <kbd>⌘O</kbd>
        </Command.Item>
        <Command.Item value="Other">Other</Command.Item>
      </Command.List>
    </Command>
  );
}

describe("inferred item values", () => {
  it("ignores icons and keyboard shortcuts when inferring the clicked label", async () => {
    const onSelect = vi.fn();
    const { user } = renderWithUser(<OpenCommandPalette label="file" onSelect={onSelect} />);
    const option = screen.getByRole("option", { name: /Open/ });

    await user.click(option);

    expect(option.getAttribute("data-value")).toBe("Open file");
    expect(onSelect).toHaveBeenCalledWith("Open file");
  });

  it("uses the updated label when a hidden option returns and Enter selects it", async () => {
    const onSelect = vi.fn();
    const { user, rerender } = renderWithUser(
      <OpenCommandPalette label="file" onSelect={onSelect} />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "Other");
    expect(screen.queryByText("Open")).toBeNull();

    rerender(<OpenCommandPalette label="folder" onSelect={onSelect} />);
    await user.clear(input);

    const option = screen.getByRole("option", { name: /Open/ });
    expect(option.getAttribute("data-value")).toBe("Open folder");

    await user.type(input, "folder{Enter}");

    expect(onSelect).toHaveBeenCalledWith("Open folder");
  });

  it("switches between inferred and explicit values without keeping a stale label", async () => {
    const onSelect = vi.fn();
    const { user, rerender } = renderWithUser(
      <OpenCommandPalette label="file" onSelect={onSelect} />,
    );

    rerender(<OpenCommandPalette label="folder" value="custom" onSelect={onSelect} />);
    await user.click(screen.getByText("Open"));

    expect(onSelect).toHaveBeenNthCalledWith(1, "custom");

    rerender(<OpenCommandPalette label="tab" onSelect={onSelect} />);
    await user.click(screen.getByText("Open"));

    expect(onSelect).toHaveBeenNthCalledWith(2, "Open tab");
    expect(onSelect).toHaveBeenCalledTimes(2);
  });
});

describe("registration batching", () => {
  it("updates the store a few times, not once per item, when a list mounts", () => {
    const notifications = { count: 0 };
    renderWithUser(<CountingPalette items={manyItems} notifications={notifications} />);

    expect(screen.getAllByRole("option")).toHaveLength(200);
    expect(selectedOption()).toBe("Item 1");
    expect(notifications.count).toBeLessThan(5);
  });

  it("batches registration when items infer their values from text", () => {
    const notifications = { count: 0 };

    renderWithUser(<CountingPalette items={manyItems} notifications={notifications} inferValues />);

    expect(screen.getAllByRole("option")).toHaveLength(manyItems.length);
    expect(selectedOption()).toBe("Item 1");
    expect(notifications.count).toBeLessThan(5);
  });

  it("finds items by their inferred values after batch registration", async () => {
    const { user } = renderWithUser(
      <CountingPalette items={manyItems} notifications={{ count: 0 }} inferValues />,
    );

    await user.type(screen.getByPlaceholderText("Search"), "Item 150");

    expect(shownOptions()).toEqual(["Item 150"]);
  });

  it("updates the store a few times when items are added to a mounted list", () => {
    const notifications = { count: 0 };
    const { rerender } = renderWithUser(
      <CountingPalette items={manyItems.slice(0, 1)} notifications={notifications} />,
    );
    notifications.count = 0;

    rerender(<CountingPalette items={manyItems} notifications={notifications} />);

    expect(screen.getAllByRole("option")).toHaveLength(200);
    expect(notifications.count).toBeLessThan(5);
  });

  it("batches store updates when many items unmount together", async () => {
    const notifications = { count: 0 };
    const { rerender } = renderWithUser(
      <CountingPalette items={manyItems} notifications={notifications} />,
    );
    notifications.count = 0;

    rerender(<CountingPalette items={manyItems.slice(0, 1)} notifications={notifications} />);
    await Promise.resolve();

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(notifications.count).toBeLessThan(5);
  });

  it("registers many actions with a few store updates", () => {
    const notifications = { count: 0 };

    renderWithUser(
      <>
        <ManyRegisteredActions />
        <Command palette="many-actions">
          <StoreNotificationCounter notifications={notifications} />
          <Command.List>
            <Command.Actions />
          </Command.List>
        </Command>
      </>,
    );

    expect(screen.getAllByRole("option")).toHaveLength(200);
    expect(notifications.count).toBeLessThan(5);
  });
});

describe("disabled items", () => {
  it("does not select a disabled item first", () => {
    renderWithUser(<DisabledPalette />);

    expect(selectedOption()).toBe("Two");
  });

  it("skips disabled items with the arrow keys", async () => {
    const { user } = renderWithUser(<DisabledPalette />);
    await user.click(screen.getByPlaceholderText("Search"));

    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Four");

    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Two");

    await user.keyboard("{ArrowUp}");
    expect(selectedOption()).toBe("Four");
  });

  it("stops at the last enabled item when loop is off", async () => {
    const { user } = renderWithUser(<DisabledPalette loop={false} />);
    await user.click(screen.getByPlaceholderText("Search"));

    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(selectedOption()).toBe("Four");

    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(selectedOption()).toBe("Two");
  });

  it("moves the selection off an item that becomes disabled", () => {
    const { rerender } = renderWithUser(<DisabledPalette />);
    expect(selectedOption()).toBe("Two");

    rerender(<DisabledPalette twoDisabled />);

    expect(selectedOption()).toBe("Four");
  });
});

describe("re-rendering", () => {
  it("keeps the selection and the order when keywords are written inline", async () => {
    const { user } = renderWithUser(<InlineKeywordsPalette />);
    expect(selectedOption()).toBe("Alpha");

    await user.click(screen.getByText("Render again"));
    expect(selectedOption()).toBe("Alpha");

    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Beta");

    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Gamma");
  });
});

describe("result order", () => {
  const fruit = ["Banana", "Crab apple", "Apple", "Cherry", "Pineapple"];

  it("shows the best match first and selects it", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);

    await user.type(screen.getByPlaceholderText("Search"), "app");

    expect(shownOptions()).toEqual(["Apple", "Crab apple", "Pineapple"]);
    expect(selectedOption()).toBe("Apple");
  });

  it("moves through the results in the order they are shown", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);
    await user.type(screen.getByPlaceholderText("Search"), "app");

    const expected = shownOptions();
    const visited = await walkResults(user, expected.length);

    expect(visited).toEqual(expected);
  });

  it("wraps to the top ranked result after the last match", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);
    await user.type(screen.getByRole("combobox"), "app");

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");

    expect(selectedOption()).toBe("Apple");
  });

  it("restores the written order when the search is cleared", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);
    const input = screen.getByPlaceholderText("Search");

    await user.type(input, "app");
    expect(shownOptions()).toEqual(["Apple", "Crab apple", "Pineapple"]);

    await user.clear(input);

    expect(shownOptions()).toEqual(fruit);
    expect(selectedOption()).toBe("Banana");
  });

  it("re-ranks as the search changes", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);
    const input = screen.getByPlaceholderText("Search");

    await user.type(input, "an");
    expect(shownOptions()).toEqual(["Banana"]);

    await user.clear(input);
    await user.type(input, "ch");
    expect(shownOptions()).toEqual(["Cherry"]);

    await user.clear(input);
    await user.type(input, "p");
    expect(shownOptions()).toEqual(["Pineapple", "Crab apple", "Apple"]);

    await user.clear(input);
    expect(shownOptions()).toEqual(fruit);
  });

  it("keeps ranking while characters are deleted one at a time", async () => {
    const { user } = renderWithUser(<FruitPalette items={fruit} />);
    const input = screen.getByPlaceholderText("Search");

    await user.type(input, "pine");
    expect(shownOptions()).toEqual(["Pineapple"]);

    await user.keyboard("{Backspace}{Backspace}{Backspace}");
    expect(shownOptions()).toEqual(["Pineapple", "Crab apple", "Apple"]);

    await user.keyboard("{Backspace}");
    expect(shownOptions()).toEqual(fruit);
  });

  it("restores the written order under StrictMode", async () => {
    const { user } = renderWithUser(
      <React.StrictMode>
        <FruitPalette items={fruit} />
      </React.StrictMode>,
    );
    const input = screen.getByPlaceholderText("Search");

    expect(shownOptions()).toEqual(fruit);
    expect(selectedOption()).toBe("Banana");

    await user.type(input, "app");
    expect(shownOptions()).toEqual(["Apple", "Crab apple", "Pineapple"]);

    await user.clear(input);
    expect(shownOptions()).toEqual(fruit);

    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Crab apple");
  });

  describe("groups with a separator and registered actions", () => {
    const writtenOptions = [
      "Go home",
      "Go to the map page",
      "Copy URL",
      "Map legend",
      "Open map",
      "Map settings",
    ];
    const writtenLayout = ["Navigation", "separator", "Utilities", "actions"];

    it("orders blocks by their best match", async () => {
      const { user } = renderWithUser(<MixedLayoutPalette />);

      await user.type(screen.getByRole("combobox"), "map");

      expect(listLayout()).toEqual(["Utilities", "actions", "Navigation"]);
      expect(shownOptions()).toEqual([
        "Map legend",
        "Map settings",
        "Open map",
        "Go to the map page",
      ]);
      expect(selectedOption()).toBe("Map legend");
    });

    it("navigates through ranked groups and actions in their displayed order", async () => {
      const { user } = renderWithUser(<MixedLayoutPalette />);
      await user.type(screen.getByRole("combobox"), "map");
      const expected = shownOptions();

      const visited = await walkResults(user, expected.length);

      expect(visited).toEqual(expected);
    });

    it("restores the original layout after clearing a ranked search", async () => {
      const { user } = renderWithUser(<MixedLayoutPalette />);
      const input = screen.getByRole("combobox");
      expect(shownOptions()).toEqual(writtenOptions);
      expect(listLayout()).toEqual(writtenLayout);

      await user.type(input, "map");
      await user.clear(input);

      expect(shownOptions()).toEqual(writtenOptions);
      expect(listLayout()).toEqual(writtenLayout);
    });

    it("restores the layout after a second search with no matches", async () => {
      const { user } = renderWithUser(<MixedLayoutPalette />);
      const input = screen.getByRole("combobox");
      await user.type(input, "map");
      await user.clear(input);
      await user.type(input, "zzz");
      expect(screen.getByText("Nothing found")).toBeTruthy();

      await user.clear(input);

      expect(shownOptions()).toEqual(writtenOptions);
      expect(listLayout()).toEqual(writtenLayout);
    });
  });

  it("moves the group with the best match to the front", async () => {
    const { user } = renderWithUser(<GroupedPalette />);

    await user.type(screen.getByRole("combobox"), "app");

    expect(shownOptions()).toEqual(["Apple", "Crab apple", "Pineapple"]);
    expect(listLayout()).toEqual(["Companies", "Fruit"]);
    expect(selectedOption()).toBe("Apple");
  });

  it("moves from the best match into the next group on ArrowDown", async () => {
    const { user } = renderWithUser(<GroupedPalette />);
    await user.type(screen.getByRole("combobox"), "app");

    await user.keyboard("{ArrowDown}");

    expect(selectedOption()).toBe("Crab apple");
  });

  it("restores the original groups and separator after clearing the search", async () => {
    const { user } = renderWithUser(<GroupedPalette />);
    const input = screen.getByRole("combobox");
    expect(listLayout()).toEqual(["Fruit", "separator", "Companies"]);

    await user.type(input, "app");
    await user.clear(input);

    expect(shownOptions()).toEqual(["Crab apple", "Pineapple", "Banana Republic", "Apple"]);
    expect(listLayout()).toEqual(["Fruit", "separator", "Companies"]);
  });

  it("ranks registered actions", async () => {
    const { user } = renderWithUser(
      <>
        <ResultOrderActions />
        <Command palette="result-order">
          <Command.Input placeholder="Search" />
          <Command.List>
            <Command.Actions />
          </Command.List>
        </Command>
      </>,
    );

    await user.type(screen.getByPlaceholderText("Search"), "app");

    expect(shownOptions()).toEqual(["Apple", "Crab apple"]);
  });

  it("hides the action block while none of its actions match", async () => {
    const { user, container } = renderWithUser(
      <>
        <ResultOrderActions />
        <Command palette="result-order">
          <Command.Input placeholder="Search" />
          <Command.List>
            <Command.Item value="Banana">Banana</Command.Item>
            <Command.Actions />
          </Command.List>
        </Command>
      </>,
    );
    const input = screen.getByPlaceholderText("Search");
    const actionBlock = container.querySelector("[cmd-actions]");

    expect(actionBlock).not.toBeNull();
    expect(actionBlock?.hasAttribute("hidden")).toBe(false);

    await user.type(input, "ban");

    expect(shownOptions()).toEqual(["Banana"]);
    expect(actionBlock?.hasAttribute("hidden")).toBe(true);

    await user.clear(input);

    expect(shownOptions()).toEqual(["Banana", "Crab apple", "Apple"]);
    expect(actionBlock?.hasAttribute("hidden")).toBe(false);
  });

  it("keeps a group visible when only its registered actions match", async () => {
    const { user, container } = renderWithUser(
      <>
        <ResultOrderActions />
        <Command palette="result-order">
          <Command.Input placeholder="Search" />
          <Command.List>
            <Command.Group heading="Fruit">
              <Command.Item value="Banana">Banana</Command.Item>
              <Command.Actions />
            </Command.Group>
          </Command.List>
        </Command>
      </>,
    );

    await user.type(screen.getByPlaceholderText("Search"), "app");

    expect(shownOptions()).toEqual(["Apple", "Crab apple"]);
    expect(container.querySelector("[cmd-group]")?.hasAttribute("hidden")).toBe(false);
    expect(container.querySelector("[cmd-actions]")?.hasAttribute("hidden")).toBe(false);
  });

  it("forgets an item that unmounts while a search hides it", async () => {
    const { user, rerender, container } = renderWithUser(
      <Command>
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Group heading="Fruit">
            <Command.Item value="Banana">Banana</Command.Item>
          </Command.Group>
          <Command.Item value="Apple">Apple</Command.Item>
        </Command.List>
      </Command>,
    );
    const input = screen.getByPlaceholderText("Search");

    await user.type(input, "app");
    expect(shownOptions()).toEqual(["Apple"]);

    // Banana unmounts while the search hides it.
    rerender(
      <Command>
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Group heading="Fruit">{null}</Command.Group>
          <Command.Item value="Apple">Apple</Command.Item>
        </Command.List>
      </Command>,
    );
    await user.clear(input);

    expect(shownOptions()).toEqual(["Apple"]);
    expect(container.querySelector("[cmd-group]")?.hasAttribute("hidden")).toBe(true);

    // Arrow keys must not stop on an item that is no longer there.
    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Apple");
  });

  it("follows the written order for an item added later", async () => {
    const { user, rerender } = renderWithUser(<FruitPalette items={["Apple", "Cherry"]} />);

    rerender(<FruitPalette items={["Apple", "Banana", "Cherry"]} />);
    expect(shownOptions()).toEqual(["Apple", "Banana", "Cherry"]);

    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Banana");

    await user.keyboard("{ArrowDown}");
    expect(selectedOption()).toBe("Cherry");
  });

  it("leaves the order alone when shouldFilter is false", async () => {
    const { user } = renderWithUser(
      <Command shouldFilter={false}>
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Item value="Crab apple">Crab apple</Command.Item>
          <Command.Item value="Apple">Apple</Command.Item>
        </Command.List>
      </Command>,
    );

    await user.type(screen.getByPlaceholderText("Search"), "app");

    expect(shownOptions()).toEqual(["Crab apple", "Apple"]);
  });
});

describe("accessibility", () => {
  it("points the input at the list and at the selected option", async () => {
    const { user } = renderWithUser(<FruitPalette items={["Apple", "Banana"]} />);
    const input = screen.getByPlaceholderText("Search");
    const list = screen.getByRole("listbox");

    expect(list.id).not.toBe("");
    expect(input.getAttribute("aria-controls")).toBe(list.id);
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByText("Apple").id);

    await user.click(input);
    await user.keyboard("{ArrowDown}");

    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByText("Banana").id);
  });

  it("has no active option when nothing matches", async () => {
    const { user } = renderWithUser(<FruitPalette items={["Apple", "Banana"]} />);
    const input = screen.getByPlaceholderText("Search");

    await user.type(input, "zzz");

    expect(screen.queryAllByRole("option")).toEqual([]);
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });
});

describe("first selection", () => {
  it("selects the first item shown when earlier items infer their value from text", () => {
    renderWithUser(
      <Command>
        <Command.Input placeholder="Search" />
        <Command.List>
          <Command.Group heading="Inferred">
            <Command.Item>Open workspace</Command.Item>
            <Command.Item>Open settings</Command.Item>
          </Command.Group>
          <Command.Group heading="Explicit">
            <Command.Item value="New project">New project</Command.Item>
          </Command.Group>
        </Command.List>
      </Command>,
    );

    expect(selectedOption()).toBe("Open workspace");
  });

  it("selects the first item shown when registered actions follow inferred items", () => {
    renderWithUser(
      <>
        <ResultOrderActions />
        <Command palette="result-order">
          <Command.Input placeholder="Search" />
          <Command.List>
            <Command.Item>Open workspace</Command.Item>
            <Command.Actions />
          </Command.List>
        </Command>
      </>,
    );

    expect(selectedOption()).toBe("Open workspace");
  });
});
