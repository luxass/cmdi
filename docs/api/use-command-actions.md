# useCommandActions

Register custom actions against a specific command palette without wrapping the app in a provider.

## Usage

```tsx
import { Command, useCommandActions } from "@cmdi/radix";

const palette = "house";

function HouseRouteActions() {
  useCommandActions(palette, [
    {
      id: "house.add-room",
      value: "Add room",
      keywords: ["create", "room"],
      onSelect: () => openAddRoom(),
    },
  ]);

  return null;
}

function HousePalette() {
  return (
    <Command.Dialog palette={palette} open={open} onOpenChange={setOpen}>
      <HouseRouteActions />
      <Command.Input placeholder="Search house..." />
      <Command.List>
        <Command.Empty>No results.</Command.Empty>
        <Command.Actions />
      </Command.List>
    </Command.Dialog>
  );
}
```

## Signature

```ts
useCommandActions(palette, actions)
useCommandActions(actions) // only when a palette is already available from context
```

## Action shape

```ts
type CommandAction = {
  id: string
  value: string
  onSelect: () => void
  keywords?: string[]
  disabled?: boolean
  icon?: ReactNode
  shortcut?: ReactNode
  children?: ReactNode
  className?: string
  forceMount?: boolean
}
```

## Notes

- Actions only render where you place `Command.Actions`
- `palette` ids isolate actions from one palette to another
- Actions unregister automatically when the component unmounts
- Use a stable palette id per route family, such as `"house"` or `"company"`
