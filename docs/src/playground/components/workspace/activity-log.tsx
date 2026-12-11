import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { useWorkspace, workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";

/**
 * A plain component, not a page. It is mounted on every Workspace page, so its command is always
 * in the palette: any mounted component can register commands, wherever it sits.
 */
export function ActivityLog() {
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
