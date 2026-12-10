---
title: "Styling"
description: "cmdi has zero built-in styles. You have complete control via CSS using cmd-* attributes."
---

cmdi has **zero built-in styles**. You have complete control via CSS using `cmd-*` attributes.

## Quick Start

cmdi does not render the dialog, so the dialog parts carry no `cmd-*` attribute. Give them your own class names:

```tsx
<Dialog.Overlay className="cmd-overlay" />
<Dialog.Content className="cmd-dialog">
  <Command>{/* ... */}</Command>
</Dialog.Content>
```

With Base UI, the same classes go on `Dialog.Backdrop` and `Dialog.Popup`.

Here's a complete, copy-pasteable theme:

```css
/* cmdi-theme.css */

/* Overlay - the backdrop */
.cmd-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

/* Dialog - the main container */
.cmd-dialog {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  max-width: 640px;
  max-height: 80vh;
  background: #0f0f0f;
  border: 1px solid #1f1f1f;
  border-radius: 16px;
  overflow: hidden;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05),
    0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

/* Input */
[cmd-input] {
  width: 100%;
  background: transparent;
  color: #fff;
  font-size: 18px;
  padding: 20px 24px;
  border-bottom: 1px solid #1f1f1f;
  outline: none;
}

[cmd-input]::placeholder {
  color: #525252;
}

/* List container */
[cmd-list] {
  max-height: 400px;
  overflow-y: auto;
  padding: 8px;
}

/* Scrollbar styling */
[cmd-list]::-webkit-scrollbar {
  width: 8px;
}

[cmd-list]::-webkit-scrollbar-track {
  background: transparent;
}

[cmd-list]::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 4px;
}

/* Item */
[cmd-item] {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: #e5e5e5;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}

[cmd-item]:hover {
  background: #171717;
}

[cmd-item][data-selected="true"] {
  background: #262626;
  color: #fff;
}

[cmd-item][data-disabled="true"] {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Icon */
[data-slot="icon"] {
  width: 18px;
  height: 18px;
  color: #737373;
  flex-shrink: 0;
}

[cmd-item][data-selected="true"] [data-slot="icon"] {
  color: #a3a3a3;
}

/* Shortcut */
[data-slot="shortcut"] {
  margin-left: auto;
  font-size: 12px;
  color: #525252;
  background: #171717;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}

/* Group */
[cmd-group-heading] {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #525252;
  padding: 16px 16px 8px;
}

/* Separator */
[cmd-separator] {
  height: 1px;
  background: #1f1f1f;
  margin: 8px 0;
}

/* Empty state */
[cmd-empty] {
  text-align: center;
  color: #525252;
  padding: 32px;
  font-size: 14px;
}

/* Loading */
[cmd-loading] {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  color: #525252;
}
```

## Attribute Reference

### Main Elements

| Element | Attribute   | Description                |
| ------- | ----------- | -------------------------- |
| Root    | `cmd-root`  | The `Command` root element |
| Input   | `cmd-input` | Search input field         |
| List    | `cmd-list`  | Container for items        |

The dialog and its backdrop come from your dialog library and have no `cmd-*` attribute.

### Items

| Element       | Attribute           | Description                     |
| ------------- | ------------------- | ------------------------------- |
| Item          | `cmd-item`          | Individual selectable item      |
| Group         | `cmd-group`         | Group container                 |
| Group Heading | `cmd-group-heading` | Group title                     |
| Group Items   | `cmd-group-items`   | Items wrapper inside group      |
| Empty         | `cmd-empty`         | Shown when no results           |
| Separator     | `cmd-separator`     | Visual divider                  |
| Loading       | `cmd-loading`       | Loading indicator               |
| Actions       | `cmd-actions`       | Container for useCommandActions |

### Data Attributes

These are added automatically based on state:

```css
/* Selected state */
[cmd-item][data-selected="true"] {
  background: blue;
}

/* Disabled state */
[cmd-item][data-disabled="true"] {
  opacity: 0.5;
}

/* Visible state (filtered) */
[cmd-item][data-visible="true"] {
  /* shown */
}
```

A group with no matching item, and a `Command.Actions` block with no matching action, get the `hidden` attribute. If your CSS sets `display` on `[cmd-group]` or `[cmd-actions]`, add a rule such as `[cmd-group][hidden] { display: none; }` so they still hide.

### Icons and shortcuts

cmdi renders no icon or shortcut elements. Put your own inside an item and mark them with `data-slot`:

```tsx
<Command.Item onSelect={openSettings}>
  <SettingsIcon data-slot="icon" />
  Settings
  <kbd data-slot="shortcut">⌘,</kbd>
</Command.Item>
```

```css
[data-slot="icon"] {
}

[data-slot="shortcut"] {
}
```

Elements marked this way are also left out when an item's value is taken from its text.

## Custom Classes

Every component accepts a `className` prop. No default class is added, so there is nothing to override:

```tsx
<Command className="my-command" />
<Command.Input className="my-input" />
<Command.Item className="my-item" />
```

## Animations

Add smooth transitions:

```css
[cmd-item] {
  transition:
    background 0.15s,
    color 0.15s;
}

.cmd-dialog {
  animation: dialogIn 0.2s ease-out;
}

.cmd-overlay {
  animation: overlayIn 0.2s ease-out;
}

@keyframes dialogIn {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes overlayIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
```
