import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/projects/")({
  component: ProjectsIndex,
});

function ProjectsIndex() {
  return (
    <div className="rounded-xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Pick a project, or open the palette: this page registers "New project" and one "Open ..."
        command per project.
      </p>
    </div>
  );
}
