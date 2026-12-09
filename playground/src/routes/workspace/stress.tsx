import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";
import { createFileRoute } from "@tanstack/react-router";
import React from "react";

export const Route = createFileRoute("/workspace/stress")({
  component: StressPage,
});

const COUNTS = [0, 100, 500, 1000, 2000];

const VERBS = ["Open", "Close", "Rename", "Archive", "Export", "Share", "Duplicate", "Pin"];

const NOUNS = [
  "invoice",
  "report",
  "dashboard",
  "customer",
  "pipeline",
  "branch",
  "document",
  "release",
  "contract",
  "ticket",
];

/** Distinct, realistic labels such as "Export invoice 17", so searches match a spread of them. */
function createCommands(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const verb = VERBS[index % VERBS.length];
    const noun = NOUNS[Math.floor(index / VERBS.length) % NOUNS.length];
    const value = `${verb} ${noun} ${index + 1}`;

    return {
      value,
      onSelect: () => {
        workspace.note(`Ran "${value}"`);
      },
    };
  });
}

function StressPage() {
  const [count, setCount] = React.useState(0);
  const commands = React.useMemo(() => createCommands(count), [count]);

  useCommandActions(WORKSPACE_PALETTE_ID, commands);

  return (
    <div className="rounded-xl border bg-card p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Stress test</h2>
      <p className="text-sm text-muted-foreground">
        Register many commands from this page, then open the palette. Its footer shows how many
        commands it holds, how long it took to open, and how long the last search took.
      </p>
      <div className="flex flex-wrap gap-2">
        {COUNTS.map((option) => (
          <button
            key={option}
            type="button"
            data-testid={`stress-${option}`}
            onClick={() => setCount(option)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors cursor-pointer ${
              option === count
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <p className="text-sm">
        <span data-testid="stress-count">{count}</span> commands registered by this page.
      </p>
    </div>
  );
}
