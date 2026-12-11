import { Command, Dialog, useCommandState } from "@cmdi/radix";
import { useNavigate } from "@tanstack/react-router";
import { FolderKanban, Gauge, Inbox, LayoutDashboard, SearchIcon } from "lucide-react";
import React from "react";

/** Every route and component that adds commands to the Workspace palette registers under this id. */
export const WORKSPACE_PALETTE_ID = "workspace";

interface WorkspacePaletteProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** `performance.now()` at the moment the palette was asked to open. */
  openedAt: number;
}

/** Two frames later the browser has painted the update that was pending when this was called. */
function afterNextPaint(callback: () => void) {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

/**
 * Shows how many commands the palette holds and how long it took to open and to filter, so the
 * cost of registered commands is visible. It must render after `Command.List`: its mount effect
 * then runs after every item has registered.
 */
function PaletteStatus({ openedAt, searchMs }: { openedAt: number; searchMs: number | null }) {
  const shown = useCommandState((state) => state.filteredIds.length);
  const total = useCommandState((state) => state.items.size);
  const [openMs, setOpenMs] = React.useState<number | null>(null);

  React.useEffect(() => {
    afterNextPaint(() => {
      setOpenMs(Math.round(performance.now() - openedAt));
    });
  }, [openedAt]);

  return (
    <div
      data-testid="workspace-palette-status"
      data-shown={shown}
      data-total={total}
      data-open-ms={openMs ?? undefined}
      data-search-ms={searchMs ?? undefined}
      className="flex items-center justify-between gap-4 border-t px-3 py-2 text-xs text-muted-foreground"
    >
      <span>
        {shown} of {total} commands
      </span>
      <span>
        {openMs === null ? "opening…" : `opened in ${openMs} ms`}
        {searchMs === null ? "" : ` · last search ${searchMs} ms`}
      </span>
    </div>
  );
}

/**
 * The one palette of the Workspace demo. It is mounted once, in the layout route. It only knows
 * the "Go to" commands; everything under "This view" is registered by whichever routes and
 * components are mounted, through `useCommandActions(WORKSPACE_PALETTE_ID, [...])`.
 */
export function WorkspacePalette({ open, setOpen, openedAt }: WorkspacePaletteProps) {
  const navigate = useNavigate();
  // Tagged with the opening it belongs to, so a reopened palette does not show an old number.
  const [lastSearch, setLastSearch] = React.useState<{ openedAt: number; ms: number } | null>(null);
  const searchMs = lastSearch?.openedAt === openedAt ? lastSearch.ms : null;

  const goTo = (
    to: "/workspace/" | "/workspace/inbox/" | "/workspace/projects/" | "/workspace/stress/",
  ) => {
    void navigate({ to });
  };

  // The capture phase runs before Command.Input filters, so the measurement includes filtering.
  const handleInputCapture = () => {
    const startedAt = performance.now();
    afterNextPaint(() => {
      setLastSearch({ openedAt, ms: Math.round(performance.now() - startedAt) });
    });
  };

  // Registered commands do not know about this dialog, so the palette closes itself when any
  // enabled command runs. Enter also arrives here: Command.Input turns it into a click.
  const handleCommandClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("[cmd-item]:not([data-disabled='true'])")) {
      setOpen(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed inset-x-0 top-1/4 z-50 mx-auto w-full max-w-lg overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          <Dialog.Title className="sr-only">Workspace command palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search for a command to run...
          </Dialog.Description>

          <Command
            palette={WORKSPACE_PALETTE_ID}
            label="Workspace commands"
            className="workspace-palette"
            onClick={handleCommandClick}
          >
            <div className="flex items-center border-b pl-3" onInputCapture={handleInputCapture}>
              <SearchIcon className="size-4 shrink-0 opacity-50" />
              <Command.Input placeholder="Type a command or search..." />
            </div>

            <Command.List>
              <Command.Empty>No results found.</Command.Empty>

              <Command.Group heading="This view">
                <Command.Actions />
              </Command.Group>

              <Command.Group heading="Go to">
                <Command.Item value="Overview" onSelect={() => goTo("/workspace/")}>
                  <LayoutDashboard data-slot="icon" />
                  Overview
                </Command.Item>
                <Command.Item
                  value="Inbox"
                  keywords={["messages", "mail"]}
                  onSelect={() => goTo("/workspace/inbox/")}
                >
                  <Inbox data-slot="icon" />
                  Inbox
                </Command.Item>
                <Command.Item value="Projects" onSelect={() => goTo("/workspace/projects/")}>
                  <FolderKanban data-slot="icon" />
                  Projects
                </Command.Item>
                <Command.Item
                  value="Stress test"
                  keywords={["performance", "speed"]}
                  onSelect={() => goTo("/workspace/stress/")}
                >
                  <Gauge data-slot="icon" />
                  Stress test
                </Command.Item>
              </Command.Group>
            </Command.List>

            <PaletteStatus openedAt={openedAt} searchMs={searchMs} />
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
