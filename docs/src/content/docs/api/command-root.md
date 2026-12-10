---
title: "Command"
description: "Command is the headless root primitive. Compose it inline or place it inside any dialog implementation you want."
---

`Command` is the headless root primitive. Compose it inline or place it inside any dialog implementation you want.

## Usage

```tsx
<Command>
  <Command.Input placeholder="Search..." />
  <Command.List>
    <Command.Item>Home</Command.Item>
  </Command.List>
</Command>
```

## Props

| Prop                      | Type                                   | Default          | Description                                                                                                            |
| ------------------------- | -------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `palette`                 | `string`                               | none             | Id that `useCommandActions` registers against. Needed when commands are registered from outside the `Command` subtree. |
| `value`                   | `string`                               | none             | The selected item value, when you control it.                                                                          |
| `defaultValue`            | `string`                               | none             | The selected item value at first render.                                                                               |
| `onValueChange`           | `(value: string) => void`              | none             | Called when the selected item changes.                                                                                 |
| `filter`                  | `(value, search, keywords?) => number` | built-in scoring | Custom scoring. Return `0` to hide an item; a higher score ranks it earlier.                                           |
| `shouldFilter`            | `boolean`                              | `true`           | Set to `false` to turn off filtering and ranking, for example when you filter on a server.                             |
| `loop`                    | `boolean`                              | `true`           | Whether arrow keys wrap around at the ends of the list.                                                                |
| `disablePointerSelection` | `boolean`                              | `false`          | Set to `true` so that moving the pointer over an item does not select it.                                              |
| `label`                   | `string`                               | none             | Accessible label for the root element.                                                                                 |
| `className`               | `string`                               | none             | Custom CSS class. Other props are passed to the root `div`.                                                            |

## Notes

- `value` and `onValueChange` control the selected item, matching `cmdk`. The search text belongs to `Command.Input`.
- While a search is active, results are shown best match first. See [Command List](/api/command-list/#result-order).

## Attributes

- `cmd-root` - Applied to the root element
