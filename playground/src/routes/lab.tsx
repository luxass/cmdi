import { Command, useCommandActions } from "@cmdi/radix";
import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";
import React from "react";

export const Route = createFileRoute("/lab")({
  component: LabPage,
});

const LAB_PALETTE_ID = "lab-playground";

const LOG_LIMIT = 6;

/** Long enough to make the list scroll, with names that overlap so searches have several ranks. */
const PRODUCE = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Blueberry",
  "Cherry",
  "Clementine",
  "Coconut",
  "Crab apple",
  "Cranberry",
  "Date",
  "Dragon fruit",
  "Elderberry",
  "Fig",
  "Gooseberry",
  "Grape",
  "Grapefruit",
  "Guava",
  "Kiwi",
  "Kumquat",
  "Lemon",
  "Lime",
  "Lychee",
  "Mango",
  "Melon",
  "Mulberry",
  "Nectarine",
  "Orange",
  "Papaya",
  "Passion fruit",
  "Peach",
  "Pear",
  "Persimmon",
  "Pineapple",
  "Plum",
  "Pomegranate",
  "Quince",
  "Raspberry",
  "Strawberry",
  "Tangerine",
  "Watermelon",
];

const controlButtonClass =
  "inline-flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer";

function DisabledTag() {
  return (
    <span data-slot="command-shortcut" className="ml-auto text-xs text-muted-foreground">
      disabled
    </span>
  );
}

/**
 * Edge cases that the Radix and Base UI demos do not have: disabled items, a list long enough to
 * scroll, an action whose handler reads component state, and items that change while the palette
 * is mounted. The palette is inline, not in a dialog, so every state stays visible.
 */
function LabPage() {
  const [counter, setCounter] = React.useState(0);
  const [deployDisabled, setDeployDisabled] = React.useState(false);
  const [loop, setLoop] = React.useState(true);
  const [dynamicItemCount, setDynamicItemCount] = React.useState(1);
  const [log, setLog] = React.useState<string[]>([]);

  const addLogEntry = React.useCallback((entry: string) => {
    setLog((current) => [entry, ...current].slice(0, LOG_LIMIT));
  }, []);

  const handleSelect = React.useCallback(
    (value: string) => {
      addLogEntry(`Selected: ${value}`);
    },
    [addLogEntry],
  );

  // The handler reads `counter`, so it only reports the right number when the palette runs the
  // handler from the latest render.
  useCommandActions(LAB_PALETTE_ID, [
    {
      value: "Report counter",
      keywords: ["count", "state"],
      onSelect: () => {
        addLogEntry(`Counter is ${counter}`);
      },
    },
  ]);

  const dynamicItems = Array.from(
    { length: dynamicItemCount },
    (_, index) => `Dynamic item ${index + 1}`,
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">Playground</p>
          <h1 className="text-3xl font-semibold tracking-tight inline-flex items-center gap-3">
            <FlaskConical className="w-7 h-7" />
            Lab
          </h1>
          <p className="text-sm text-muted-foreground">
            Edge cases for manual and automated testing: disabled items, a long list, an action that
            reads state, and items that change while the palette is open.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border bg-card p-4 flex flex-col gap-2">
              <h2 className="text-sm font-medium mb-1">Controls</h2>
              <button
                type="button"
                data-testid="lab-increment"
                className={controlButtonClass}
                onClick={() => setCounter((current) => current + 1)}
              >
                <span>Increment counter</span>
                <code data-testid="lab-counter">{counter}</code>
              </button>
              <button
                type="button"
                data-testid="lab-toggle-deploy"
                className={controlButtonClass}
                onClick={() => setDeployDisabled((current) => !current)}
              >
                <span>"Deploy project" is</span>
                <code>{deployDisabled ? "disabled" : "enabled"}</code>
              </button>
              <button
                type="button"
                data-testid="lab-add-item"
                className={controlButtonClass}
                onClick={() => setDynamicItemCount((current) => current + 1)}
              >
                <span>Add a dynamic item</span>
                <code>{dynamicItemCount}</code>
              </button>
              <button
                type="button"
                data-testid="lab-toggle-loop"
                className={controlButtonClass}
                onClick={() => setLoop((current) => !current)}
              >
                <span>Arrow keys wrap around</span>
                <code>{loop ? "on" : "off"}</code>
              </button>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-medium mb-2">Log</h2>
              {log.length === 0 ? (
                <p className="text-sm text-muted-foreground">Run an item to see it here.</p>
              ) : (
                <ol data-testid="lab-log" className="text-sm space-y-1">
                  {log.map((entry, index) => (
                    <li
                      key={`${log.length - index}-${entry}`}
                      className={index === 0 ? "text-foreground" : "text-muted-foreground"}
                    >
                      {entry}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <Command
            palette={LAB_PALETTE_ID}
            loop={loop}
            label="Lab palette"
            className="rounded-xl border bg-popover text-popover-foreground overflow-hidden self-start"
          >
            <div className="border-b">
              <Command.Input placeholder="Search the lab..." />
            </div>
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>

              <Command.Group heading="Edge cases">
                <Command.Item value="Archived project" disabled onSelect={handleSelect}>
                  Archived project
                  <DisabledTag />
                </Command.Item>
                <Command.Item value="Build project" onSelect={handleSelect}>
                  Build project
                </Command.Item>
                <Command.Item
                  value="Deploy project"
                  disabled={deployDisabled}
                  onSelect={handleSelect}
                >
                  Deploy project
                  {deployDisabled ? <DisabledTag /> : null}
                </Command.Item>
                <Command.Item value="Delete project" disabled onSelect={handleSelect}>
                  Delete project
                  <DisabledTag />
                </Command.Item>
                <Command.Item value="Rollback project" onSelect={handleSelect}>
                  Rollback project
                </Command.Item>
              </Command.Group>

              <Command.Separator />

              <Command.Group heading="Dynamic">
                {dynamicItems.map((item) => (
                  <Command.Item key={item} value={item} onSelect={handleSelect}>
                    {item}
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Separator />

              <Command.Group heading={`Produce (${PRODUCE.length} items)`}>
                {PRODUCE.map((item) => (
                  <Command.Item key={item} value={item} onSelect={handleSelect}>
                    {item}
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Actions />
            </Command.List>
          </Command>
        </div>
      </div>
    </div>
  );
}
