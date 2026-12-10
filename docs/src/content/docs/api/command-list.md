---
title: "Command List"
description: "Container for command items. Handles scrolling and keyboard navigation."
---

Container for command items. Handles scrolling and keyboard navigation.

## Usage

```tsx
<Command.List>
  <Command.Item value="one">One</Command.Item>
  <Command.Item value="two">Two</Command.Item>
</Command.List>
```

## Props

### children

The child items to render.

### className

Custom CSS class for styling.

## Notes

- Place `Command.Actions` inside the list where registered actions should render
- Handles keyboard navigation (arrow keys)
- Manages scroll position
- Sets its own `id`, which `Command.Input` references through `aria-controls`. An `id` prop is ignored.

## Result order

When the search is empty, items appear in the order you wrote them.

While the user types, the list shows the best match first and selects it:

- items are ordered by score inside their group
- groups and `Command.Actions` are ordered by their best item
- everything else in the list, such as `Command.Empty` or your own elements, stays where it is

The written order comes back when the search is cleared. Arrow keys always follow the order on screen and skip disabled items.

To show the best match first, the list moves the item elements in the DOM.

Known limitation: an item that is inserted between two visible results while a search is active can end up after those results once the search is cleared. Items added at the end of a list or group are not affected.

With `shouldFilter={false}`, nothing is filtered or reordered.

## Attributes

- `cmd-list` - Applied to the list container
