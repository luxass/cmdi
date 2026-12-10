import { Command } from "@cmdi/base-ui";
import { useState } from "react";

import { DemoCommands } from "./DemoCommands";

/** An inline palette, without a dialog, so it is visible on the page straight away. */
export function BasicDemo() {
  const [lastRun, setLastRun] = useState<string | null>(null);

  return (
    <div className="not-content cmdi-demo">
      <Command label="Demo commands" className="cmdi-demo-palette">
        <DemoCommands onRun={setLastRun} />
      </Command>
      <p className="cmdi-demo-status" aria-live="polite">
        {lastRun ? `Ran: ${lastRun}` : "Run a command with Enter or a click."}
      </p>
    </div>
  );
}
