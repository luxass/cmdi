import { Command, useCommandActions } from "@cmdi/base-ui";
import type { Dispatch, SetStateAction } from "react";
import { useRef, useState } from "react";

/** The pages below register their commands under this id, and the palette renders them. */
const ACTIONS_DEMO_PALETTE_ID = "docs-actions-demo";

type DemoPage = "inbox" | "projects" | "settings";

const DEMO_PAGES: DemoPage[] = ["inbox", "projects", "settings"];

const PAGE_LABELS: Record<DemoPage, string> = {
  inbox: "Inbox",
  projects: "Projects",
  settings: "Settings",
};

interface InboxPageProps {
  unread: number;
  setUnread: Dispatch<SetStateAction<number>>;
  report: (entry: string) => void;
}

function InboxPage({ unread, setUnread, report }: InboxPageProps) {
  // The label and the disabled flag follow the unread count. The id keeps it one command while
  // its label changes.
  useCommandActions(ACTIONS_DEMO_PALETTE_ID, [
    {
      id: "inbox-mark-all-read",
      value: unread === 0 ? "Mark all as read" : `Mark ${unread} messages as read`,
      keywords: ["inbox", "unread"],
      disabled: unread === 0,
      onSelect: () => {
        report(`Marked ${unread} messages as read`);
        setUnread(0);
      },
    },
    {
      value: "Receive a message",
      keywords: ["inbox", "new"],
      onSelect: () => {
        report("Received a message");
        setUnread((current) => current + 1);
      },
    },
  ]);

  return (
    <p>
      {unread === 0 ? "No unread messages." : `${unread} unread messages.`} This page registers two
      commands.
    </p>
  );
}

interface ProjectsPageProps {
  projects: string[];
  setProjects: Dispatch<SetStateAction<string[]>>;
  report: (entry: string) => void;
}

function ProjectsPage({ projects, setProjects, report }: ProjectsPageProps) {
  const createdCount = useRef(0);

  // Commands built from data: one per project.
  useCommandActions(ACTIONS_DEMO_PALETTE_ID, [
    {
      value: "New project",
      keywords: ["create", "add"],
      onSelect: () => {
        createdCount.current += 1;
        const name = `Project ${createdCount.current}`;
        report(`Created ${name}`);
        setProjects((current) => [...current, name]);
      },
    },
    ...projects.map((project) => ({
      id: `archive-${project}`,
      value: `Archive ${project}`,
      keywords: ["project", "remove"],
      onSelect: () => {
        report(`Archived ${project}`);
        setProjects((current) => current.filter((candidate) => candidate !== project));
      },
    })),
  ]);

  return (
    <p>
      {projects.length === 0 ? "No projects." : `Projects: ${projects.join(", ")}.`} This page
      registers one command per project.
    </p>
  );
}

function SettingsPage() {
  return <p>This page registers no commands, so "This page" disappears from the palette.</p>;
}

/**
 * A small app with three pages next to one palette. Each page registers its own commands while it
 * is mounted. The palette never imports a page, and no page imports the palette.
 */
export function ActionsDemo() {
  const [page, setPage] = useState<DemoPage>("inbox");
  const [unread, setUnread] = useState(3);
  const [projects, setProjects] = useState(["Atlas", "Borealis"]);
  const [lastRun, setLastRun] = useState<string | null>(null);

  const goTo = (target: DemoPage) => {
    setPage(target);
    setLastRun(`Went to ${PAGE_LABELS[target]}`);
  };

  return (
    <div className="not-content cmdi-demo cmdi-demo-split">
      <div className="cmdi-demo-app">
        <div className="cmdi-demo-tabs">
          {DEMO_PAGES.map((candidate) => (
            <button
              key={candidate}
              type="button"
              className="cmdi-demo-tab"
              aria-pressed={candidate === page}
              onClick={() => setPage(candidate)}
            >
              {PAGE_LABELS[candidate]}
            </button>
          ))}
        </div>

        <div className="cmdi-demo-page">
          {page === "inbox" ? (
            <InboxPage unread={unread} setUnread={setUnread} report={setLastRun} />
          ) : null}
          {page === "projects" ? (
            <ProjectsPage projects={projects} setProjects={setProjects} report={setLastRun} />
          ) : null}
          {page === "settings" ? <SettingsPage /> : null}
        </div>

        <p className="cmdi-demo-status" aria-live="polite">
          {lastRun ? `Last command: ${lastRun}` : "Switch pages and watch the palette change."}
        </p>
      </div>

      <Command
        palette={ACTIONS_DEMO_PALETTE_ID}
        label="Demo commands"
        className="cmdi-demo-palette"
      >
        <Command.Input placeholder="Search commands..." />
        <Command.List>
          <Command.Empty>No results found.</Command.Empty>

          <Command.Group heading="This page">
            <Command.Actions />
          </Command.Group>

          <Command.Group heading="Go to">
            {DEMO_PAGES.map((candidate) => (
              <Command.Item
                key={candidate}
                value={`Go to ${PAGE_LABELS[candidate]}`}
                onSelect={() => goTo(candidate)}
              >
                Go to {PAGE_LABELS[candidate]}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
