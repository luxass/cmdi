---
title: "Basic Usage"
description: "cmdi keeps the core command API headless and close to cmdk."
---

`cmdi` keeps the core command API headless and close to `cmdk`.

## Static Items

```tsx
import { Command } from "@cmdi/radix";

function StaticPalette() {
  return (
    <Command>
      <Command.Input placeholder="Search..." />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>
        <Command.Group heading="Navigation">
          <Command.Item value="home" onSelect={() => navigate("/")}>
            Home
          </Command.Item>
          <Command.Item value="settings" onSelect={() => navigate("/settings")}>
            Settings
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command>
  );
}
```

Place `Command` inline or inside a dialog wrapper built from the adapter's re-exported dialog primitives.

## Registered Actions

```tsx
import { Command, Dialog, useCommandActions } from "@cmdi/radix";
import { Outlet } from "@tanstack/react-router";

const HOUSE_PALETTE = "house";

function HouseLayout() {
  return (
    <>
      <Outlet />

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content>
            <Dialog.Title>House commands</Dialog.Title>
            <Command palette={HOUSE_PALETTE}>
              <Command.Input placeholder="Search house..." />
              <Command.List>
                <Command.Empty>No house commands.</Command.Empty>
                <Command.Actions />
              </Command.List>
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function HouseRoomsPage() {
  useCommandActions(HOUSE_PALETTE, [
    {
      id: "house.add-room",
      value: "Add room",
      keywords: ["create", "room"],
      onSelect: () => openAddRoom(),
    },
  ]);

  return <div>Rooms</div>;
}
```

Rules:

- `palette` ids isolate one action registry from another
- actions unregister automatically on unmount
- `Command.Actions` is the explicit render point
- a layout-mounted palette and subpage-mounted actions are the intended route pattern

## Controlled Selection

Use `value` and `onValueChange` on `Command` when you want to control the selected item value.

```tsx
const [selectedValue, setSelectedValue] = useState("home");

<Command value={selectedValue} onValueChange={setSelectedValue}>
  <Command.Input placeholder="Search..." />
  <Command.List>{/* ... */}</Command.List>
</Command>;
```

## Controlled Search

Use `Command.Input value=... onValueChange=...` when you want to control the search string.

```tsx
const [search, setSearch] = useState("");

<Command>
  <Command.Input value={search} onValueChange={setSearch} />
  <Command.List>{/* ... */}</Command.List>
</Command>;
```

## Filtering and Navigation

`Command` supports:

- `filter` for custom scoring
- `shouldFilter={false}` to disable built-in filtering
- `loop={false}` to stop keyboard navigation at list edges
- `defaultValue` to seed the initial selected item value
- `disablePointerSelection` so that moving the pointer over an item does not select it

While the user types, results are shown best match first, and the top result is selected. When the search is empty, items appear in the order you wrote them. Arrow keys follow the order on screen and skip disabled items.

## Component Notes

- `Command.Item` can infer its value from rendered text, matching `cmdk`
- `Command.Item onSelect` receives the resolved item value
- `Command.Group` hides itself when none of its items are visible
- `Command.Separator` hides while searching unless `alwaysRender` is set

## Low-Level APIs

Most users do not need store or provider APIs directly. If you are building your own primitives on top of `@cmdi/core`, use `CommandProvider` and `createCommandStore()` as advanced internals.
