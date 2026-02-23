# Command Dialog

Wraps your command palette in a dialog with overlay.

## Usage

```tsx
<Command.Dialog open={open} onOpenChange={setOpen}>
  <Command.Input placeholder="Search..." />
  <Command.List>
    <Command.Item value="one">One</Command.Item>
  </Command.List>
</Command.Dialog>
```

## Props

### open

```tsx
<Command.Dialog open={isOpen} />
```

Controlled open state.

### onOpenChange

```tsx
<Command.Dialog onOpenChange={setOpen} />
```

Callback when open state changes.

### defaultOpen

```tsx
<Command.Dialog defaultOpen={false} />
```

Initial open state.

### className

```tsx
<Command.Dialog className="my-dialog" />
```

ClassName for the dialog content.

### overlayClassName

```tsx
<Command.Dialog overlayClassName="my-overlay" />
```

ClassName for the overlay/backdrop.

### contentClassName

```tsx
<Command.Dialog contentClassName="my-content" />
```

Alias for `className` on the content element.

## Keyboard Shortcuts

The dialog automatically opens with `⌘K` (Mac) or `Ctrl+K` (Windows/Linux).

## Attributes

- `cmd-dialog` - Applied to the dialog content
- `cmd-overlay` - Applied to the overlay backdrop
