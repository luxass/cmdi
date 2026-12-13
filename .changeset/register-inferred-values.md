---
"@cmdi/core": patch
---

Open large palettes faster when items have no `value` prop. Such items read their value from their text and used to register one at a time, after a second render. They now register together with the rest of the list. In Chrome, a shadcn/ui palette with 2,000 items written this way opened in about 0.44 seconds instead of about 1.9 seconds.
