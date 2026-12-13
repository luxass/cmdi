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

### `virtualized`

For a large list of registered actions, set `virtualized` to render only the rows in view, a few extra rows, and the active option. All actions remain searchable. Arrow keys can move to any enabled action, including one outside the current view.

```tsx
<Command.List style={{ maxHeight: 320, overflowY: "auto" }}>
  <Command.Actions virtualized itemHeight={32} overscan={4} />
</Command.List>
```

Give `Command.List` a height or maximum height and let it scroll vertically. Each action needs the same height. Keep labels on one line and avoid vertical margins, gaps, or padding on the actions wrapper. You can still put ordinary `Command.Item` rows before or after the block. Those rows stay mounted.

The default is `false`. Leave it off for variable-height rows or if you need every option in the DOM, for example for the browser's Find command. The virtual list keeps the active option mounted for `aria-activedescendant` and gives each rendered action its position and the full result count.

### `itemHeight`

Height of each virtual row in pixels. The default is `32`, including padding and borders.

### `overscan`

Number of extra rows to render above and below the visible area. The default is `4`. Increase it if you see gaps when scrolling quickly.

## Notes

- actions render only where `Command.Actions` is placed
- when `palette` is omitted, the component uses the nearest palette from `Command`
- if there are no registered actions for the resolved palette, nothing renders
- while a search matches none of the registered actions, the wrapper gets the `hidden` attribute, the same way an empty `Command.Group` does
- inside a `Command.Group`, the actions count as items of that group

## Attributes

- `cmd-actions` - Applied to the actions wrapper
