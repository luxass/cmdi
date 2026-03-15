# Command.Actions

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

## Props

### `palette`

Optionally override the palette id used to resolve registered actions.

### `className`

Custom class applied to the actions wrapper.

## Notes

- actions render only where `Command.Actions` is placed
- when `palette` is omitted, the component uses the nearest palette from `Command`
- if there are no registered actions for the resolved palette, nothing renders
