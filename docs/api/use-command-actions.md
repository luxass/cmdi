# useCommandActions

Register custom actions against a specific command palette without wrapping the app in a provider.

## Usage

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
            <Command palette={HOUSE_PALETTE}>
              <Command.Input placeholder="Search house..." />
              <Command.List>
                <Command.Empty>No results.</Command.Empty>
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

## Signature

```ts
useCommandActions(palette, actions);
useCommandActions(actions); // only when a palette is already available from context
```

## Action shape

```ts
type CommandAction = {
  id?: string;
  value: string;
  onSelect: () => void;
  keywords?: string[];
  disabled?: boolean;
};
```

Give an action an `id` when its `value` can change, for example a label that contains a count or a name. The `id` keeps it the same command while the label changes.

## Notes

- `onSelect` always runs the handler from the latest render, so it can read current state
- actions render as text: the `value` is the label. They cannot carry an icon or a shortcut yet
- actions appear in the order their components mounted
- actions only render where you place `Command.Actions`
- `palette` ids isolate actions from one palette to another
- actions unregister automatically when the component unmounts
- use a stable palette id per route family, such as `"house"` or `"company"`
- the common pattern is: mount the palette in a layout, then call `useCommandActions(palette, actions)` from subpages in that route branch
- only use `useCommandActions(actions)` without a palette when the hook runs under the `Command` root itself
