---
title: "Command.Actions"
description: "Renders actions registered with useCommandActions()."
---

Renders actions registered with `useCommandActions()`.

## Usage

```tsx
<Command.List>
  <Command.Group heading="Static items">
    <Command.Item value="home">Home</Command.Item>
  </Command.Group>
  <Command.Actions />
</Command.List>
```

To give the registered actions a heading, put `Command.Actions` inside a group. The group hides itself while there is nothing to show:

```tsx
<Command.Group heading="This page">
  <Command.Actions />
</Command.Group>
```

## Props

### `palette`

Optionally override the palette id used to resolve registered actions.

### `className`

Custom class applied to the actions wrapper.

## Notes

- actions render only where `Command.Actions` is placed
- when `palette` is omitted, the component uses the nearest palette from `Command`
- if there are no registered actions for the resolved palette, nothing renders
- while a search matches none of the registered actions, the wrapper gets the `hidden` attribute, the same way an empty `Command.Group` does
- inside a `Command.Group`, the actions count as items of that group

## Attributes

- `cmd-actions` - Applied to the actions wrapper
