# Installation

Get cmdi up and running in your project in under 2 minutes.

## Choose Your Adapter

cmdi works with your favorite UI library:

| Adapter | Package | UI Library |
|---------|---------|------------|
| Radix UI | `@cmdi/radix` | Radix UI |
| Base UI | `@cmdi/base-ui` | Base UI |

## Quick Install

### Radix UI

```bash
npm install @cmdi/radix
```

### Base UI

```bash
npm install @cmdi/base-ui
```

## Required Dependencies

### For Radix UI

```bash
npm install react react-dom @radix-ui/react-dialog
```

### For Base UI

```bash
npm install react react-dom @base-ui/react
```

## Package Overview

| Package | Description | Peer Dependencies |
|---------|-------------|-------------------|
| `@cmdi/core` | Core state management & logic | react, react-dom |
| `@cmdi/radix` | Radix UI Dialog adapter | react, react-dom, @radix-ui/react-dialog |
| `@cmdi/base-ui` | Base UI Dialog adapter | react, react-dom, @base-ui/react |

## Quick Start

### Vite

```bash
# Create project
npm create vite@latest my-app -- --template react-ts
cd my-app

# Install cmdi (choose your adapter)
npm install @cmdi/radix

# Start building!
```

### Next.js

```bash
npx create-next-app@latest my-app
cd my-app
npm install @cmdi/radix
```

## TypeScript

cmdi is written in TypeScript. Full autocomplete out of the box:

```tsx
import { Command } from "@cmdi/radix";

<Command.Item 
  value="my-action"
  onSelect={() => {}}
  // All props fully typed
/>
```

## What's Next?

- **[Getting Started](/guide/getting-started)** - Build your first command palette
- **[Basic Usage](/guide/basic-usage)** - Learn all components
- **[Styling](/guide/styling)** - Make it look amazing
