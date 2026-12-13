---
"@cmdi/core": patch
---

Open large palettes faster. Items without a `value` prop now register their text without a second render. React subscriptions no longer rebuild the list after each item registers.
