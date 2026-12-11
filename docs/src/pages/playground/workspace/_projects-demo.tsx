import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { goTo, projectPath } from "@/lib/paths";
import { useWorkspace, workspace, type WorkspaceProject } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";

/** The project the page shows, from `?id=`. Projects live in memory, so the id is not a path. */
function readSelectedProjectId(): string | null {
  return new URLSearchParams(window.location.search).get("id");
}

function openProject(projectId: string) {
  goTo(projectPath(projectId));
}

/**
 * The live part of the Projects page (projects.astro): the list of projects, and the selected
 * project below it. Both change while the page is open, and the list's commands must register
 * before the project's, so they stay one island instead of moving parts into the page.
 */
export function ProjectsDemo() {
  const { projects } = useWorkspace();
  const selectedId = readSelectedProjectId();
  const selectedProject = projects.find((project) => project.id === selectedId);

  // Commands built from data: one "Open ..." per project. They stay registered while a project is
  // open, so they sit next to the ones ProjectDetails registers.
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
              <a
                href={projectPath(project.id)}
                aria-current={project.id === selectedId ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors ${
                  project.id === selectedId ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                {project.name}
                {project.archived ? (
                  <span className="text-xs text-muted-foreground">archived</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {selectedId === null ? (
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            Pick a project, or open the palette: this page registers "New project" and one "Open
            ..." command per project.
          </p>
        </div>
      ) : selectedProject ? (
        <ProjectDetails project={selectedProject} />
      ) : (
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            There is no project with this id. Projects you create only last until the page reloads.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * The open project. It registers its commands while the list's commands are still there. The
 * labels carry the project name, so they change when the project is renamed.
 */
function ProjectDetails({ project }: { project: WorkspaceProject }) {
  useCommandActions(WORKSPACE_PALETTE_ID, [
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
  ]);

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
