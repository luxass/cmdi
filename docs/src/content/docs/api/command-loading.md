---
title: "Command.Loading"
description: "A loading indicator for commands that are still being fetched."
---

A loading indicator for commands that are still being fetched.

## Usage

```tsx
<Command.Loading>Loading...</Command.Loading>
```

## Props

- `progress` - A number from 0 to 100. Passing it shows the indicator and reports the value to assistive technology.
- `label` - Accessible label. Defaults to `Loading...`.
- `children`
- `className`

## Notes

The indicator renders when `progress` is passed, or when the store's loading flag is set. A component inside `Command` sets the flag with the store:

```tsx
import { useStore } from "@cmdi/radix";
import { useEffect } from "react";

function RemoteCommands() {
  const store = useStore();

  useEffect(() => {
    store.setLoading(true);
    loadCommands().finally(() => store.setLoading(false));
  }, [store]);

  return null;
}
```

## Attributes

- `cmd-loading`
