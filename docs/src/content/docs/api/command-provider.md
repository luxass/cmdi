---
title: "CommandProvider"
description: "CommandProvider is an advanced @cmdi/core primitive."
---

`CommandProvider` is an advanced `@cmdi/core` primitive.

Most users should not use it directly. The `Command` root creates the internal store and provider for you.

Use `CommandProvider` only when you are building custom primitives on top of `@cmdi/core` and need to wire your own `createCommandStore()` instance.

For the public integration path, start with:

- **[Command](/api/command-root/)**
- **[Dialog Composition](/api/command-dialog/)**
- **[useCommandActions](/api/use-command-actions/)**
