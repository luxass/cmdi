# cmdi playground

A local app for trying cmdi by hand and for testing it in a browser. It is not published or deployed.

## Run it

From the repository root:

```bash
pnpm dev
```

The playground runs at http://localhost:3000. It imports `@cmdi/core`, `@cmdi/radix` and `@cmdi/base-ui` from their sources, so changes to the packages show up without a build.

## Pages

| Route        | What it shows                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `/radix`     | A palette in a Radix UI dialog. `/radix/explorer` adds a command from the page.                                                               |
| `/base-ui`   | The same palette in a Base UI dialog, with its own explorer page.                                                                             |
| `/workspace` | One palette in a layout, with commands registered by nested routes. `/workspace/stress` registers up to 2,000 commands and shows the timings. |
| `/lab`       | Edge cases: disabled items, a long list, an action that reads state, and items that change while the palette is open.                         |
