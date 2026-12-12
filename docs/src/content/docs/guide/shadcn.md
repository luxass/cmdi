---
title: "shadcn/ui Registry"
description: "Install a shadcn/ui command component that uses cmdi and accepts actions from other parts of your app."
---

The cmdi registry installs a styled command component in an existing shadcn/ui project. The component uses shadcn/ui’s Nova design and needs React 19 and Tailwind CSS 4.

## Install the command component

In `components.json`, look at `style` to find your project’s component library. If the style starts with `radix-`, run:

```fish
pnpm dlx shadcn@latest add https://cmdi.luxass.dev/r/command-radix.json
```

If the style starts with `base-`, run:

```fish
pnpm dlx shadcn@latest add https://cmdi.luxass.dev/r/command-base-ui.json
```

Install only one item. Both write `command.tsx` to the directory at `aliases.ui`, usually `components/ui/`. The command also installs the matching cmdi adapter and the shadcn/ui `dialog` and `input-group` components.

If you already have a `command.tsx`, review the changes before you overwrite it. To keep your existing wrapper, follow the [migration guide](/guide/migrating-from-cmdk-shadcn/).

### Install by name

To use shorter commands, add `@cmdi` to `registries` in `components.json`. Keep any other entries in `registries`.

```json
{
  "registries": {
    "@cmdi": "https://cmdi.luxass.dev/r/{name}.json"
  }
}
```

For Radix UI, run `pnpm dlx shadcn@latest add @cmdi/command-radix`. For Base UI, run `pnpm dlx shadcn@latest add @cmdi/command-base-ui`.

## Register page actions

A command palette is a searchable list of actions. Give `<Command>` a palette ID and place `<CommandActions />` in its list. A page can call `useCommandActions` with that ID even if the page is outside the palette. Its actions disappear when the page unmounts.

Both registry items export the same names. This example opens the palette from a button and closes it after an action runs.

```tsx
"use client";

import {
  Command,
  CommandActions,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  useCommandActions,
} from "@/components/ui/command";
import { useState } from "react";

const PALETTE_ID = "workspace";

function ProjectsPage({ onNewProject }: { onNewProject: () => void }) {
  useCommandActions(PALETTE_ID, [
    {
      value: "New project",
      keywords: ["create"],
      onSelect: onNewProject,
    },
  ]);

  return <h2>Projects</h2>;
}

export function Workspace() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("Ready");

  function runCommand(message: string) {
    setStatus(message);
    setOpen(false);
  }

  return (
    <>
      <ProjectsPage onNewProject={() => runCommand("New project selected")} />
      <button type="button" onClick={() => setOpen(true)}>
        Open commands
      </button>
      <p role="status">{status}</p>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command palette={PALETTE_ID}>
          <CommandInput aria-label="Search commands" placeholder="Search commands…" />
          <CommandList>
            <CommandEmpty>No commands found.</CommandEmpty>
            <CommandGroup heading="Workspace">
              <CommandItem onSelect={() => runCommand("Workspace selected")}>
                Open workspace
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Projects">
              <CommandActions />
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
```

Search for `create` to find the action from `ProjectsPage`. Use the arrow keys to move the selection and Enter to run it. If you want a Cmd/Ctrl+K shortcut, add a keyboard handler that sets `open` to `true`.

See the [Workspace playground](/playground/workspace/) for a palette shared by several pages.
