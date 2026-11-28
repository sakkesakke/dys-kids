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
