import { WORKSPACE_PALETTE_ID, WorkspacePalette } from "@/components/workspace-palette";
import { usePaletteShortcut } from "@/hooks/use-palette-shortcut";
import { useWorkspace, workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { CommandIcon, FolderKanban, Gauge, Inbox, LayoutDashboard } from "lucide-react";
import React from "react";

export const Route = createFileRoute("/workspace")({
  component: WorkspaceLayout,
});

const navLinkClass =
  "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors";

const activeNavLinkProps = { className: "bg-accent text-accent-foreground font-medium" };

/**
 * A plain component, not a route. It is mounted on every Workspace page, so its command is always
 * in the palette: any mounted component can register commands, wherever it sits in the tree.
 */
function ActivityLog() {
  const { log } = useWorkspace();

  useCommandActions(WORKSPACE_PALETTE_ID, [
    {
      value: "Clear activity log",
      keywords: ["reset", "history"],
      disabled: log.length === 0,
      onSelect: workspace.clearLog,
    },
  ]);

  return (
    <div className="rounded-xl border bg-card p-4">
      <h2 className="text-sm font-medium mb-2">Activity</h2>
      {log.length === 0 ? (
        <p className="text-sm text-muted-foreground">Commands you run show up here.</p>
      ) : (
        <ol data-testid="workspace-log" className="text-sm space-y-1">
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
  );
}

/**
 * The app shell of the Workspace demo. The palette is mounted here, once. Child routes never
 * render it or receive it as a prop; they add their commands with `useCommandActions`.
 */
function WorkspaceLayout() {
  const [open, setOpen] = React.useState(false);
  const [openedAt, setOpenedAt] = React.useState(0);
  const { unread } = useWorkspace();

  const openPalette = React.useCallback(() => {
    setOpenedAt(performance.now());
    setOpen(true);
  }, []);

  usePaletteShortcut(openPalette, !open);

  return (
    <>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <p className="text-xs text-muted-foreground">Playground</p>
            <h1 className="text-3xl font-semibold tracking-tight">Workspace</h1>
            <p className="text-sm text-muted-foreground">
              One global palette in the layout. Each page and component adds its own commands while
              it is mounted, and they disappear when it unmounts.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={openPalette}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors cursor-pointer"
            >
              <CommandIcon className="w-4 h-4" />
              <span>Open Command Palette</span>
              <kbd className="ml-2 px-2 py-0.5 text-xs bg-primary/20 rounded font-mono">⌘K</kbd>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <aside className="flex flex-col gap-4">
              <nav className="rounded-xl border bg-card p-2 flex flex-col gap-1">
                <Link
                  to="/workspace/"
                  activeOptions={{ exact: true }}
                  activeProps={activeNavLinkProps}
                  className={navLinkClass}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Overview
                </Link>
                <Link
                  to="/workspace/inbox/"
                  activeProps={activeNavLinkProps}
                  className={navLinkClass}
                >
                  <Inbox className="w-4 h-4" />
                  <span className="flex-1">Inbox</span>
                  {unread > 0 ? (
                    <span
                      data-testid="workspace-unread"
                      className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground"
                    >
                      {unread}
                    </span>
                  ) : null}
                </Link>
                <Link
                  to="/workspace/projects/"
                  activeProps={activeNavLinkProps}
                  className={navLinkClass}
                >
                  <FolderKanban className="w-4 h-4" />
                  Projects
                </Link>
                <Link
                  to="/workspace/stress/"
                  activeProps={activeNavLinkProps}
                  className={navLinkClass}
                >
                  <Gauge className="w-4 h-4" />
                  Stress test
                </Link>
              </nav>

              <ActivityLog />
            </aside>

            <section className="min-w-0">
              <Outlet />
            </section>
          </div>
        </div>
      </div>

      <WorkspacePalette open={open} setOpen={setOpen} openedAt={openedAt} />
    </>
  );
}
