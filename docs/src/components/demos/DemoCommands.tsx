import { Command } from "@cmdi/base-ui";

interface DemoCommandsProps {
  /** Receives the value of the command that was run. */
  onRun: (value: string) => void;
}

/**
 * The command list that the basic and the dialog demo share. It shows groups, keywords, a shortcut
 * hint, a separator, and a disabled item.
 */
export function DemoCommands({ onRun }: DemoCommandsProps) {
  return (
    <>
      <Command.Input placeholder="Type a command or search..." />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>

        <Command.Group heading="Navigation">
          <Command.Item onSelect={onRun}>Go to dashboard</Command.Item>
          <Command.Item keywords={["preferences", "options"]} onSelect={onRun}>
            Open settings
            <kbd data-slot="shortcut">⌘,</kbd>
          </Command.Item>
          <Command.Item keywords={["people", "members"]} onSelect={onRun}>
            Invite a teammate
          </Command.Item>
        </Command.Group>

        <Command.Separator />

        <Command.Group heading="Project">
          <Command.Item onSelect={onRun}>Build project</Command.Item>
          <Command.Item onSelect={onRun}>Deploy project</Command.Item>
          <Command.Item disabled onSelect={onRun}>
            Delete project
            <span data-slot="shortcut">disabled</span>
          </Command.Item>
        </Command.Group>
      </Command.List>
    </>
  );
}
