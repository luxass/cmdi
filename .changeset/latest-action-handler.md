---
"@cmdi/core": patch
---

Run the `onSelect` handler from the latest render for actions registered with `useCommandActions`. A handler that reads component state no longer sees stale values.
