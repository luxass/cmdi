import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/")({
  component: WorkspaceOverview,
});

function WorkspaceOverview() {
  return (
    <div className="rounded-xl border bg-card p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">What to try</h2>
      <ol className="text-sm text-muted-foreground space-y-2 list-decimal pl-5">
        <li>
          Open the palette here. "This view" holds one command, registered by the Activity panel on
          the left.
        </li>
        <li>
          Go to <span className="text-foreground">Inbox</span> and open it again. The inbox commands
          are there, and one of them shows the live unread count.
        </li>
        <li>
          Go to <span className="text-foreground">Projects</span>, then open a project. The list
          page and the project page both contribute commands at the same time.
        </li>
        <li>Rename the project from the palette. The command's own label follows the new name.</li>
        <li>
          Use <span className="text-foreground">Stress test</span> to register hundreds of commands
          and read the timings in the palette footer.
        </li>
      </ol>
      <p className="text-sm text-muted-foreground">
        No page on this list imports the palette. Each one calls{" "}
        <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">
          useCommandActions
        </code>{" "}
        with the palette id.
      </p>
    </div>
  );
}
