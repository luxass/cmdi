# Command List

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

- Renders registered actions from `useCommandActions` automatically
- Children render first, then actions
- Handles keyboard navigation (arrow keys)
- Manages scroll position

## Attributes

- `cmd-list` - Applied to the list container
