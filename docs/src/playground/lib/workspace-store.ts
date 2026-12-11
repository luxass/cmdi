import { useSyncExternalStore } from "react";

/**
 * In-memory state for the Workspace demo. It lives outside React so that palette actions, which
 * are plain callbacks, can change it without a context provider.
 */

export interface WorkspaceProject {
  id: string;
  name: string;
  archived: boolean;
}

export interface WorkspaceState {
  unread: number;
  projects: WorkspaceProject[];
  /** Newest first. */
  log: string[];
}

const LOG_LIMIT = 8;

/** The projects the Workspace demo starts with. The docs site writes a page for each of them. */
export const SEED_PROJECTS: readonly WorkspaceProject[] = [
  { id: "atlas", name: "Atlas", archived: false },
  { id: "borealis", name: "Borealis", archived: false },
  { id: "cascade", name: "Cascade", archived: false },
];

let state: WorkspaceState = {
  unread: 3,
  projects: [...SEED_PROJECTS],
  log: [],
};

let createdProjectCount = 0;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function update(logEntry: string, changes: Partial<Omit<WorkspaceState, "log">> = {}) {
  state = {
    ...state,
    ...changes,
    log: [logEntry, ...state.log].slice(0, LOG_LIMIT),
  };

  for (const listener of listeners) {
    listener();
  }
}

function updateProject(id: string, change: (project: WorkspaceProject) => WorkspaceProject) {
  return state.projects.map((project) => (project.id === id ? change(project) : project));
}

/** "Atlas" becomes "Atlas v2", and "Atlas v2" becomes "Atlas v3". */
function nextProjectName(name: string) {
  const match = /^(.*) v(\d+)$/.exec(name);
  if (!match) {
    return `${name} v2`;
  }

  return `${match[1]} v${Number(match[2]) + 1}`;
}

function note(entry: string) {
  update(entry);
}

function receiveMessage() {
  update("Received a test message", { unread: state.unread + 1 });
}

function markAllRead() {
  update(`Marked ${state.unread} messages as read`, { unread: 0 });
}

function addProject(): WorkspaceProject {
  createdProjectCount += 1;
  const project: WorkspaceProject = {
    id: `project-${createdProjectCount}`,
    name: `New project ${createdProjectCount}`,
    archived: false,
  };

  update(`Created "${project.name}"`, { projects: [...state.projects, project] });
  return project;
}

function renameProject(id: string) {
  const current = state.projects.find((project) => project.id === id);
  if (!current) {
    return;
  }

  const name = nextProjectName(current.name);
  update(`Renamed "${current.name}" to "${name}"`, {
    projects: updateProject(id, (project) => ({ ...project, name })),
  });
}

function setProjectArchived(id: string, archived: boolean) {
  const current = state.projects.find((project) => project.id === id);
  if (!current) {
    return;
  }

  update(`${archived ? "Archived" : "Restored"} "${current.name}"`, {
    projects: updateProject(id, (project) => ({ ...project, archived })),
  });
}

function clearLog() {
  state = { ...state, log: [] };

  for (const listener of listeners) {
    listener();
  }
}

/** Plain functions, so each one can be passed directly as a command's `onSelect`. */
export const workspace = {
  note,
  receiveMessage,
  markAllRead,
  addProject,
  renameProject,
  setProjectArchived,
  clearLog,
};

export function useWorkspace(): WorkspaceState {
  return useSyncExternalStore(subscribe, getSnapshot);
}
