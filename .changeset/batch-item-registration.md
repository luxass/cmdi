---
"@cmdi/core": patch
---

Open large palettes faster. Items that mount or unmount together now update the store once, instead of once per item, and items render their content on the first render when no search is active. Opening a palette with 2,000 registered actions went from about 1.7 seconds to about 0.3 seconds in Chrome.
