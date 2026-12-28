# Dys Kids

Created and owned by Said Amghar. Homework, reading and maths practice at https://dyskids.app/.

## Source and generated files

Edit `source/` and `build.py`; `app/` contains the generated static site. `brand/` holds original artwork. The default build includes English, French, Dutch, German and Spanish. Set `DYS_KIDS_EXTRA_LOCALES=0` only for the three-language build.

Build with Python and Pillow:

```sh
DYS_KIDS_PUBLIC_ORIGIN=https://dyskids.app python3 build.py
```

Without a public origin, generated pages deliberately contain `noindex`. Do not publish that output as the production site.

## Maintenance rules

- Preserve copyright, third-party notices and OCR licenses.
- Keep existing content-hashed CSS for installed or cached pages until a cache migration is verified.
- The translation compiler matches single-quoted JavaScript messages. Do not reformat those strings without testing every locale.
- Do not commit credentials, local homework exports or environment files. Local storage keys are retained for compatibility with saved work.
- See `docs/cleanup-audit.md` for the current audit scope, measurements and remaining checks.

No analytics or new runtime dependency is required by this cleanup.

## Planner readability check

On a pull request that changes the app or its build, open **Checks → DysKids planner readability**. Download the **dyskids-planner-readability** artifact from the workflow summary, unzip it and open `index.html` beside its screenshots. The workflow can also be started manually from **Actions** once it is on the default branch.

The check uses fresh Chromium sessions at 320 and 390 CSS pixels. It runs the French and Dutch planners with the default display and the app’s larger-text mode. It creates a fictional assignment, adds and ticks a step, reloads the app, and checks the planner for horizontal overflow and labels that extend outside their controls. It exercises this route and these settings only.

For a local run, build the app first, then run:

```sh
npm install --no-save --package-lock=false --no-audit --no-fund playwright@1.58.2
npx playwright install --only-shell chromium
node tools/check_planner_readability.cjs
```

Open `audit-results/planner-readability/index.html` to compare the results and screenshots. Each test context uses sample text, browser-local data, and the loopback server.

## Next ideas

Planned ideas for after the Mindveto launch: read `docs/NEXT-IDEAS.md` before starting new features.
