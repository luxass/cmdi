---
"@cmdi/core": patch
---

Select the first item in the list when a palette opens. An item without a `value` prop infers its value from its text and registers a render later, so an item further down that had a `value` could be selected first. Until the user or the `value` and `defaultValue` props pick an item, the selection now follows the visible order.
