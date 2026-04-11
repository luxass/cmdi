# Next Steps

## Highest Priority

1. Fix disabled-item selection behavior in `@cmdi/core`.
   - Ensure initial selection never lands on a disabled item.
   - Ensure arrow navigation skips disabled items instead of stopping on them.
   - Add tests for disabled items, filtered lists, and loop/non-loop navigation.

2. Align the public docs with the actual `useCommandActions` API.
   - Replace `value` with `label` in all action examples.
   - Update action type docs to match the runtime shape.
   - Verify README and VitePress examples can be copied into a demo without edits.

3. Add regression coverage for the current public API.
   - Test `useCommandActions` docs examples directly.
   - Add interaction tests for keyboard selection, Enter behavior, and action rendering order.
   - Add tests around controlled and uncontrolled selection edge cases.

## Tooling And Repo Hygiene

1. Make task definitions fully package-oriented.
   - Add package-level `test` scripts where missing.
   - Move root `test` to `turbo run test` once package scripts exist.
   - Keep root scripts as delegators only.

2. Fix `turbo` build outputs for docs.
   - Add the correct docs output path, likely `.vitepress/dist/**`, so caching works properly.
   - Verify `pnpm build` completes without warnings.

3. Clean up playground build config.
   - Remove the `console.log` from the Vite config.
   - Replace `vite-tsconfig-paths` with native Vite tsconfig path support if no longer needed.
   - Remove unused playground dependencies if they are no longer part of the current demos.

4. Standardize metadata and links.
   - Fix mismatched GitHub links in docs and playground.
   - Check package metadata before the next release: repository, homepage, bugs, keywords, license consistency.

## Product Readiness

1. Review adapter surface area.
   - Decide whether `@cmdi/radix` and `@cmdi/base-ui` should remain thin re-export adapters or gain adapter-specific helpers.
   - Document that decision clearly.

2. Strengthen accessibility validation.
   - Audit combobox/listbox semantics and focus behavior.
   - Test with screen readers and keyboard-only flows.
   - Verify dialog composition is accessible in both adapters.

3. Improve publish confidence for `0.0.x`.
   - Smoke-test package consumption in a separate example app.
   - Verify ESM/CJS/type export behavior from a consumer project.
   - Confirm Node and React version support in docs and CI.

## Nice To Have

1. Add a small roadmap to the docs.
   - Clarify current scope, supported adapters, and near-term goals.

2. Expand playground scenarios.
   - Add examples for async loading, custom filters, disabled items, and nested route action registration.

3. Tighten release automation.
   - Confirm preview publishing flow matches the packages that should ship.
   - Consider adding a changeset or release checklist for manual verification.
