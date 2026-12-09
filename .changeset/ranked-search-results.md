---
"@cmdi/core": minor
---

Show search results best match first, as `cmdk` does. While a search is active, items are ordered by score inside their group, groups and `Command.Actions` blocks are ordered by their best item, and the top result is selected. Arrow keys follow the order on screen, and clearing the search restores the written order.

Breaking changes: typing resets the selection to the top result, `Command.List` sets its own `id` and ignores an `id` prop, and `CommandStore` has a new required `syncOrder` method.
