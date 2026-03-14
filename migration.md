# Migrating from `cmdk` + shadcn/ui to `cmdi`

This guide covers the common setup where you use:

- `cmdk` for command palette behavior
- shadcn/ui's `CommandDialog`, `CommandInput`, `CommandList`, and related wrappers

The goal is to move to `cmdi` while keeping:

- a `cmdk`-like component shape
- your existing shadcn-style classes
- route-specific command registration
- separate palettes for different parts of the app

## What changes

With `cmdi`, the main differences are:

- you import from `@cmdi/radix` or `@cmdi/base-ui`
- you render `Command.Dialog`, `Command.Input`, `Command.List`, and friends directly
- route or feature actions are registered with `useCommandActions(palette, actions)`
- registered actions render where you place `Command.Actions`
- the `Cmd/Ctrl+K` shortcut is userland, not automatic

## Install

Choose one adapter:

```bash
pnpm add @cmdi/radix
```

or:

```bash
pnpm add @cmdi/base-ui
```

You can then remove `cmdk` once the migration is complete.

## Component mapping

If you use the shadcn/ui command dialog wrapper, the rough mapping is:

| `cmdk` / shadcn | `cmdi` |
| --- | --- |
| `CommandDialog` | `Command.Dialog` |
| `CommandInput` | `Command.Input` |
| `CommandList` | `Command.List` |
| `CommandEmpty` | `Command.Empty` |
| `CommandGroup` | `Command.Group` |
| `CommandSeparator` | `Command.Separator` |
| `CommandItem` | `Command.Item` |
| manual extra item rendering | `Command.Actions` + `useCommandActions()` |

`cmdi` also adds:

- `palette` on `Command.Dialog` or `Command`
- `Command.Actions`
- `useCommandActions`
- `useCommandShortcutDefault`

## Before: typical shadcn/ui + `cmdk`

```tsx
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

function AppCommandMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem onSelect={() => setOpen(false)}>Profile</CommandItem>
          <CommandItem onSelect={() => setOpen(false)}>Billing</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Links">
          <CommandItem onSelect={() => setOpen(false)}>Home</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
```

## After: `cmdi`

This example uses the Radix adapter, but the Base UI version is the same API.

```tsx
import { Command, useCommandShortcutDefault } from "@cmdi/radix";

const palette = "app";

function AppCommandMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  useCommandShortcutDefault(() => setOpen(true), !open);

  return (
    <Command.Dialog
      palette={palette}
      open={open}
      onOpenChange={setOpen}
      overlayClassName="fixed inset-0 bg-black/80"
      contentClassName="fixed inset-x-0 top-24 mx-auto w-full max-w-lg rounded-xl border bg-popover p-0 shadow-xl"
      className="flex flex-col overflow-hidden"
    >
      <Command.Input
        placeholder="Type a command..."
        className="border-b px-4 py-3 text-sm outline-none"
      />

      <Command.List className="max-h-96 overflow-y-auto p-2">
        <Command.Empty className="px-4 py-6 text-sm text-muted-foreground">
          No results found.
        </Command.Empty>

        <Command.Group heading="Suggestions">
          <Command.Item value="profile" onSelect={() => setOpen(false)}>
            Profile
          </Command.Item>
          <Command.Item value="billing" onSelect={() => setOpen(false)}>
            Billing
          </Command.Item>
        </Command.Group>

        <Command.Separator className="my-2 h-px bg-border" />

        <Command.Group heading="Links">
          <Command.Item value="home" onSelect={() => setOpen(false)}>
            Home
          </Command.Item>
        </Command.Group>

        <Command.Actions />
      </Command.List>
    </Command.Dialog>
  );
}
```

## Keeping your shadcn styling

You do not need to throw away your shadcn classes.

In most cases:

- move dialog shell classes to `contentClassName`
- move overlay classes to `overlayClassName`
- keep inner layout classes on `className`
- keep item/input/group/separator classes directly on `Command.Item`, `Command.Input`, `Command.Group`, and `Command.Separator`

You can also target the built-in attributes:

- `[cmd-dialog]`
- `[cmd-overlay]`
- `[cmd-input]`
- `[cmd-list]`
- `[cmd-item]`
- `[cmd-group]`
- `[cmd-group-heading]`
- `[cmd-separator]`
- `[cmd-empty]`
- `[cmd-loading]`
- `[cmd-actions]`

## Migrating route-specific actions

This is where `cmdi` goes beyond `cmdk`.

If you want separate palettes for `/house/*` and `/company/*`, give each one a stable `palette` id and register actions against that id.

### House palette

```tsx
import { Command, useCommandActions } from "@cmdi/radix";

const HOUSE_PALETTE = "house";

function HouseRouteActions() {
  useCommandActions(HOUSE_PALETTE, [
    {
      id: "house.add-room",
      value: "Add room",
      keywords: ["create", "room"],
      onSelect: () => openAddRoom(),
    },
  ]);

  return null;
}

function HousePalette({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <Command.Dialog palette={HOUSE_PALETTE} open={open} onOpenChange={setOpen}>
      <HouseRouteActions />
      <Command.Input placeholder="Search house..." />
      <Command.List>
        <Command.Empty>No house commands.</Command.Empty>
        <Command.Actions />
      </Command.List>
    </Command.Dialog>
  );
}
```

### Company palette

```tsx
import { Command, useCommandActions } from "@cmdi/radix";

const COMPANY_PALETTE = "company";

function CompanyRouteActions() {
  useCommandActions(COMPANY_PALETTE, [
    {
      id: "company.invite-user",
      value: "Invite user",
      keywords: ["team", "member"],
      onSelect: () => openInviteDialog(),
    },
  ]);

  return null;
}

function CompanyPalette({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <Command.Dialog palette={COMPANY_PALETTE} open={open} onOpenChange={setOpen}>
      <CompanyRouteActions />
      <Command.Input placeholder="Search company..." />
      <Command.List>
        <Command.Empty>No company commands.</Command.Empty>
        <Command.Actions />
      </Command.List>
    </Command.Dialog>
  );
}
```

Because the palette ids differ, actions do not leak between them.

## Action registration shape

Registered actions are data, not hand-written list items:

```tsx
useCommandActions("house", [
  {
    id: "house.add-room",
    value: "Add room",
    keywords: ["create", "room"],
    onSelect: () => openAddRoom(),
    icon: <PlusIcon className="size-4" />,
    shortcut: "⌘N",
  },
]);
```

Available fields:

- `id`
- `value`
- `keywords`
- `onSelect`
- `icon`
- `shortcut`
- `children`
- `disabled`
- `className`
- `forceMount`

## Controlled search value

If you previously controlled `cmdk` search state, use `value` and `onValueChange` on `Command` or `Command.Dialog`:

```tsx
const [search, setSearch] = useState("");

<Command.Dialog
  palette="app"
  open={open}
  onOpenChange={setOpen}
  value={search}
  onValueChange={setSearch}
>
  <Command.Input placeholder="Search..." />
  <Command.List>{/* ... */}</Command.List>
</Command.Dialog>
```

## Migration checklist

1. Replace shadcn `CommandDialog` imports with `Command.Dialog`.
2. Replace shadcn command parts with the `Command.*` parts from `@cmdi/radix` or `@cmdi/base-ui`.
3. Move your dialog styling to `overlayClassName`, `contentClassName`, and normal `className` props.
4. Add a stable `palette` id anywhere you want route-level or feature-level action registration.
5. Replace custom out-of-tree command injection with `useCommandActions(palette, actions)`.
6. Insert `Command.Actions` exactly where registered actions should render.
7. Keep keyboard shortcuts in userland with `useCommandShortcutDefault`.
8. Remove `cmdk` once all palettes are migrated.

## When to use `createCommandPalette`

If you want a palette-bound helper instead of manually repeating the palette id, `createCommandPalette()` is still available:

```tsx
import { createCommandPalette } from "@cmdi/radix";

const house = createCommandPalette();

function HouseActions() {
  house.usePaletteActions([
    {
      id: "house.add-room",
      value: "Add room",
      onSelect: () => openAddRoom(),
    },
  ]);

  return null;
}

function HousePalette() {
  return (
    <house.Command.Dialog open={open} onOpenChange={setOpen}>
      <HouseActions />
      <house.Command.Input placeholder="Search..." />
      <house.Command.List>
        <house.Command.Actions />
      </house.Command.List>
    </house.Command.Dialog>
  );
}
```

This is optional. If you want the most `cmdk`-like API, use `Command.Dialog palette="..."` and `useCommandActions(palette, ...)`.
