---
"@cmdi/core": minor
---

Add opt-in virtualization to `Command.Actions`. Set `virtualized` inside a scrollable `Command.List` to keep all registered actions searchable while rendering only the visible rows, a buffer, and the active option. Use `itemHeight` and `overscan` to adjust the fixed row height and buffer size.
