import { Command, Dialog } from "@cmdi/base-ui";
import { useState } from "react";

import { DemoCommands } from "./DemoCommands";

/**
 * The palette inside the Base UI dialog that `@cmdi/base-ui` re-exports. It opens from a button
 * and not from Cmd/Ctrl+K, because the docs site uses that shortcut for its search.
 */
export function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);

  const handleRun = (value: string) => {
    setLastRun(value);
    setOpen(false);
  };

  return (
    <div className="not-content cmdi-demo">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className="cmdi-demo-button">Open the command palette</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="cmdi-demo-overlay" />
          <Dialog.Popup className="cmdi-demo-dialog">
            <Dialog.Title className="cmdi-demo-visually-hidden">Command palette</Dialog.Title>
            <Command label="Demo commands" className="cmdi-demo-palette">
              <DemoCommands onRun={handleRun} />
            </Command>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <p className="cmdi-demo-status" aria-live="polite">
        {lastRun ? `Ran: ${lastRun}` : "Running a command closes the dialog."}
      </p>
    </div>
  );
}
