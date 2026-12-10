---
title: "Command Input"
description: "The search input."
---

The search input.

## Usage

```tsx
<Command.Input placeholder="Search..." />
```

## Props

Accepts the native `<input>` props, plus:

### value and onValueChange

```tsx
const [search, setSearch] = useState("");

<Command.Input value={search} onValueChange={setSearch} />;
```

Control the search text yourself. Without `value`, the input keeps the search text itself.

### defaultValue

```tsx
<Command.Input defaultValue="settings" />
```

The initial search text when the input is not controlled.

## Keyboard

- Arrow Down and Arrow Up move the selection. They skip disabled items and wrap around unless `loop={false}` is set on `Command`.
- Enter runs the selected item.

Your own `onKeyDown` handler is called after these.

## Attributes

- `cmd-input` - Applied to the input element
- `role="combobox"`, with `aria-controls` pointing at the list and `aria-activedescendant` pointing at the selected item
