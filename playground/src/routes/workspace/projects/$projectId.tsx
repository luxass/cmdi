import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { useWorkspace, workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/projects/$projectId")({
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  const { projects } = useWorkspace();
  const project = projects.find((candidate) => candidate.id === projectId);

  // Registered by the child route while the parent's commands are still there. The labels carry
  // the project name, so they change when the project is renamed.
  useCommandActions(
    WORKSPACE_PALETTE_ID,
    project
      ? [
          {
            id: `rename-project-${project.id}`,
            value: `Rename ${project.name}`,
            keywords: ["project", "name"],
            onSelect: () => {
              workspace.renameProject(project.id);
            },
          },
          {
            id: `archive-project-${project.id}`,
            value: project.archived ? `Restore ${project.name}` : `Archive ${project.name}`,
            keywords: ["project"],
            onSelect: () => {
              workspace.setProjectArchived(project.id, !project.archived);
            },
          },
        ]
      : [],
  );

  if (!project) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">There is no project with this id.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-6 flex flex-col gap-3">
      <h3 data-testid="project-name" className="text-lg font-semibold">
        {project.name}
      </h3>
      <p className="text-sm text-muted-foreground">
        {project.archived ? "This project is archived." : "This project is active."} The palette now
        also has "Rename {project.name}" and "{project.archived ? "Restore" : "Archive"}{" "}
        {project.name}".
      </p>
    </div>
  );
}
