---
"@cmdi/core": patch
---

Remove an item from the palette when it unmounts while a search is hiding it. It used to stay registered, came back into the results once the search was cleared, and kept its group visible with nothing in it.
