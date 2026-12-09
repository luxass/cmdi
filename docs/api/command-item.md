# Command Item

An individual command that can be selected and run.

## Usage

```tsx
<Command.Item onSelect={() => console.log("selected!")}>My Action</Command.Item>
```

## Props

### value

```tsx
<Command.Item value="settings">Open settings</Command.Item>
```

The text that search matches and that `onSelect` receives. It is optional: without it, the value is the item's text content, as in `cmdk`.

### keywords

```tsx
<Command.Item keywords={["preferences", "options"]}>Settings</Command.Item>
```

Extra words that search also matches. They are not shown.

### onSelect

```tsx
<Command.Item onSelect={(value) => handleAction(value)}>Action Label</Command.Item>
```

Called when the item is run with a click or the Enter key. Receives the item's value.

### disabled

```tsx
<Command.Item disabled>Disabled Action</Command.Item>
```

A disabled item stays visible but cannot be run. It is never selected, and arrow keys skip it.

### forceMount

```tsx
<Command.Item forceMount>Always Visible</Command.Item>
```

Render the item even when the search filters it out.

### className

Custom CSS class for styling. Other props are passed to the item's `div`.

## Icons and shortcuts

`Command.Item` has no `icon` or `shortcut` prop. Put your own elements inside the item:

```tsx
<Command.Item onSelect={openSettings}>
  <SettingsIcon data-slot="icon" />
  Settings
  <kbd data-slot="shortcut">⌘,</kbd>
</Command.Item>
```

When the value comes from the text content, these elements are left out of it: anything with `data-slot="icon"`, `data-slot="shortcut"` or `data-slot="command-shortcut"`, and every `<kbd>` and `<svg>`. The value of the item above is `Settings`.

## Attributes

- `cmd-item` - Applied to the item element
- `data-selected="true"` - The item is the selected one
- `data-disabled="true"` - The item is disabled
- `data-visible` - Whether the item matches the search
- `data-value` - The item's value
- `role="option"`, `aria-selected` and `aria-disabled` are set for assistive technology
