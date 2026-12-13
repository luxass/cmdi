# @cmdi/core

## 0.2.0

### Minor Changes

- [#36](https://github.com/luxass/cmdi/pull/36) [`891afd2`](https://github.com/luxass/cmdi/commit/891afd276ac5dbce3a36dea0b22edf9066d4c608) Thanks [@luxass](https://github.com/luxass)! - Add opt-in virtualization to `Command.Actions`. Set `virtualized` inside a scrollable `Command.List` to keep all registered actions searchable while rendering only the visible rows, a buffer, and the active option. Use `itemHeight` and `overscan` to adjust the fixed row height and buffer size.

### Patch Changes

- [#32](https://github.com/luxass/cmdi/pull/32) [`92d0488`](https://github.com/luxass/cmdi/commit/92d04883984b39c47d98f6e1f02db29beea20607) Thanks [@luxass](https://github.com/luxass)! - Open large palettes faster. Items without a `value` prop now register their text without a second render. React subscriptions no longer rebuild the list after each item registers.

- [#39](https://github.com/luxass/cmdi/pull/39) [`a22f2c9`](https://github.com/luxass/cmdi/commit/a22f2c9f2e7fca00940b86931eec6462d10b8094) Thanks [@luxass](https://github.com/luxass)! - Keep keyboard navigation in sync with the displayed order when registered actions move.

- [#35](https://github.com/luxass/cmdi/pull/35) [`bf0bf64`](https://github.com/luxass/cmdi/commit/bf0bf6461ce2f0d718ad807b456c7d8472c038d8) Thanks [@luxass](https://github.com/luxass)! - Reduce work when searching and navigating large palettes. Commands now skip redundant sorting, keep unchanged rows in place, and notify only the affected items when the selection moves.

## 0.1.1

### Patch Changes

- [#28](https://github.com/luxass/cmdi/pull/28) [`b118742`](https://github.com/luxass/cmdi/commit/b118742836800b5c0c070fc3916a8571c0ee859e) Thanks [@luxass](https://github.com/luxass)! - Open large palettes faster. Items that mount or unmount together now update the store once, instead of once per item, and items render their content on the first render when no search is active. Opening a palette with 2,000 registered actions went from about 1.7 seconds to about 0.3 seconds in Chrome.

- [#29](https://github.com/luxass/cmdi/pull/29) [`39a4b67`](https://github.com/luxass/cmdi/commit/39a4b677169876847300009d5c20418a5b37acca) Thanks [@luxass](https://github.com/luxass)! - Select the first item in the list when a palette opens. An item without a `value` prop infers its value from its text and registers a render later, so an item further down that had a `value` could be selected first. Until the user or the `value` and `defaultValue` props pick an item, the selection now follows the visible order.

## 0.1.0

### Minor Changes

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Show search results best match first, as `cmdk` does. While a search is active, items are ordered by score inside their group, groups and `Command.Actions` blocks are ordered by their best item, and the top result is selected. Arrow keys follow the order on screen, and clearing the search restores the written order.

  Breaking changes: typing resets the selection to the top result, `Command.List` sets its own `id` and ignores an `id` prop, and `CommandStore` has a new required `syncOrder` method.

### Patch Changes

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Mount large lists faster. Mounting 2,000 items takes about one seventh of the time it did.

- [#17](https://github.com/luxass/cmdi/pull/17) [`9ad2990`](https://github.com/luxass/cmdi/commit/9ad29903199a3cc58625797ac99999a802e7e29d) Thanks [@luxass](https://github.com/luxass)! - Remove an item from the palette when it unmounts while a search is hiding it. It used to stay registered, came back into the results once the search was cleared, and kept its group visible with nothing in it.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Hide the `Command.Actions` wrapper while none of its actions match the search, the same way an empty `Command.Group` hides.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Set `aria-controls` and `aria-activedescendant` on `Command.Input`, so assistive technology can follow the selected item.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Run the `onSelect` handler from the latest render for actions registered with `useCommandActions`. A handler that reads component state no longer sees stale values.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Publish peer dependencies as ranges (`react` and `react-dom` `^19.0.0`) instead of exact versions, ship a CommonJS build of the adapters, and include a README and the MIT license in each package.

- [#17](https://github.com/luxass/cmdi/pull/17) [`9ad2990`](https://github.com/luxass/cmdi/commit/9ad29903199a3cc58625797ac99999a802e7e29d) Thanks [@luxass](https://github.com/luxass)! - Stop throwing `Missing getServerSnapshot` when a palette is rendered on a server, for example in Next.js.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Never select a disabled item, and make arrow keys skip disabled items instead of stopping in front of them.

- [`5f210df`](https://github.com/luxass/cmdi/commit/5f210df0a4d04e12845907d61c9ffbab3208d630) Thanks [@luxass](https://github.com/luxass)! - Keep an item's position and the selection when its keywords, disabled flag or group changes. An inline `keywords` array no longer moves the item on every render.
