import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { useWorkspace, workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/projects")({
  component: ProjectsLayout,
});

function ProjectsLayout() {
  const { projects } = useWorkspace();
  const navigate = useNavigate();

  const openProject = (projectId: string) => {
    void navigate({ to: "/workspace/projects/$projectId/", params: { projectId } });
  };

  // Commands built from data: one "Open ..." per project. This layout stays mounted while a
  // project page is open, so its commands sit next to the ones the project page registers.
  useCommandActions(WORKSPACE_PALETTE_ID, [
    {
      value: "New project",
      keywords: ["create", "add"],
      onSelect: () => {
        openProject(workspace.addProject().id);
      },
    },
    ...projects
      .filter((project) => !project.archived)
      .map((project) => ({
        id: `open-project-${project.id}`,
        value: `Open ${project.name}`,
        keywords: ["project"],
        onSelect: () => {
          openProject(project.id);
        },
      })),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border bg-card p-6 flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Projects</h2>
        <ul className="flex flex-wrap gap-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                to="/workspace/projects/$projectId/"
                params={{ projectId: project.id }}
                activeProps={{ className: "bg-accent text-accent-foreground" }}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {project.name}
                {project.archived ? (
                  <span className="text-xs text-muted-foreground">archived</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Outlet />
    </div>
  );
}
