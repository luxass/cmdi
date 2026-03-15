# Command

`Command` is the headless root primitive. Compose it inline or place it inside any dialog implementation you want.

## Usage

```tsx
<Command>
  <Command.Input placeholder="Search..." />
  <Command.List>
    <Command.Item value="home">Home</Command.Item>
  </Command.List>
</Command>
```

## Props

- `className`
- `palette`
- `value`
- `defaultValue`
- `onValueChange`
- `filter`
- `shouldFilter`
- `loop`
- `label`

## Notes

- use `palette` when actions need to be registered from outside the palette subtree
- use `value` and `onValueChange` to control the selected item value, matching `cmdk`
- use `defaultValue` to seed the initial selected item value
- `label` is applied as an accessible label on the root wrapper
