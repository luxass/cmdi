---
title: "Migrating from cmdk + shadcn/ui"
description: "The migration target is simple: keep your wrapper file, swap the cmdk primitive import, and only opt into cmdi extras when you need route-scoped actions."
---

The migration target is simple: keep your wrapper file, swap the `cmdk` primitive import, and only opt into `cmdi` extras when you need route-scoped actions.

If you want to install a new `command.tsx` instead, use the [shadcn/ui registry](/guide/shadcn/).

## Core Swap

For a shadcn-style wrapper, the main change is:

```tsx
import { Command as CommandPrimitive } from "@cmdi/radix";
```

or:

```tsx
import { Command as CommandPrimitive } from "@cmdi/base-ui";
```

Everything else in your wrapper can stay close to the existing shadcn shape.

## CSS Selector Migration

`cmdi` uses `cmd-*` attributes instead of `cmdk-*`. Update your CSS selectors:

| cmdk                   | cmdi                  |
| ---------------------- | --------------------- |
| `[cmdk-root]`          | `[cmd-root]`          |
| `[cmdk-input]`         | `[cmd-input]`         |
| `[cmdk-list]`          | `[cmd-list]`          |
| `[cmdk-item]`          | `[cmd-item]`          |
| `[cmdk-group]`         | `[cmd-group]`         |
| `[cmdk-group-heading]` | `[cmd-group-heading]` |
| `[cmdk-group-items]`   | `[cmd-group-items]`   |
| `[cmdk-empty]`         | `[cmd-empty]`         |
| `[cmdk-separator]`     | `[cmd-separator]`     |
| `[cmdk-loading]`       | `[cmd-loading]`       |

A quick find-and-replace of `cmdk-` → `cmd-` in your CSS files handles this in one pass.

Two `cmdk` hooks have no counterpart: `cmdi` renders no `[cmdk-list-sizer]` element and sets no `--cmdk-list-height` variable. If your styles animate the list height with them, remove those rules.

## What Stays the Same

- `CommandPrimitive`
- `CommandPrimitive.Input`
- `CommandPrimitive.List`
- `CommandPrimitive.Empty`
- `CommandPrimitive.Group`
- `CommandPrimitive.Item`
- `CommandPrimitive.Separator`
- value inference from rendered item text

## Dialog Shell

Keep your existing shadcn dialog wrapper. `cmdi` does not need to own it.

If you want to build directly from the adapter package, use the re-exported dialog primitives:

```tsx
import { Dialog } from "@cmdi/radix";
```

or:

```tsx
import { Dialog } from "@cmdi/base-ui";
```

## Route-Scoped Actions

This is the main feature `cmdi` adds beyond `cmdk`.

```tsx
import { Command, useCommandActions } from "@cmdi/radix";
import { Outlet } from "@tanstack/react-router";

const HOUSE_PALETTE = "house";

function HouseLayout() {
  return (
    <>
      <Outlet />

      <Command palette={HOUSE_PALETTE}>
        <Command.Input placeholder="Search house..." />
        <Command.List>
          <Command.Empty>No house commands.</Command.Empty>
          <Command.Actions />
        </Command.List>
      </Command>
    </>
  );
}

function HouseRoomsPage() {
  useCommandActions(HOUSE_PALETTE, [
    {
      value: "Add room",
      keywords: ["create", "room"],
      onSelect: () => openAddRoom(),
    },
  ]);

  return <div>Rooms</div>;
}
```

The important part is the stable shared id. The palette can live in a layout file, and subpages can register actions with `useCommandActions(HOUSE_PALETTE, ...)` from completely different files.

## Migration Checklist

1. Swap the `cmdk` primitive import to `@cmdi/radix` or `@cmdi/base-ui`.
2. Update CSS selectors from `[cmdk-*]` to `[cmd-*]`.
3. Keep your existing dialog wrapper or use the adapter's dialog re-exports.
4. Keep your existing utility classes on the wrapper parts.
5. Add `palette` only where you need route-safe registered actions.
6. Replace custom injected items with `useCommandActions()` and `Command.Actions`.
7. Keep `Cmd/Ctrl+K` in userland with your own local keyboard handler or hook.
