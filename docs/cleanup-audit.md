# DysKids branding and clean-code audit — 28 November 2026

## Implemented

- Replaced the minimal repository README with source/generated-file boundaries, build commands, five-language behavior and maintenance rules.
- Removed the unreferenced ZIP installation note app/START-HERE.txt (315 public bytes). Installation instructions and copyright remain in the repository and user-facing install pages.
- Corrected the build docstring and added editor/ignore settings.
- Added a source/SEO regression checker and full-history Gitleaks workflow. The checker is the same implementation proposed in PR 8; avoid treating the two PRs as independent feature work.

## Actual before/after observations

| Check | Before | Review branch |
|---|---:|---:|
| Generated HTML pages | 61 | 61 |
| Sitemap URLs | 61 | 61 |
| Broken local references / metadata audit issues | 0 | 0 |
| Selected ESLint correctness errors (source + five actual script bundles) | 0 | 0 |
| Gitleaks current-file findings | 0 | 0 |
| Unreferenced ZIP note in public directory | 1 | 0 |

No child-facing JS, CSS, HTML, artwork, manifests or OCR licenses are changed by this cleanup. Existing storage keys and historic content-hashed CSS remain for installed/cached clients. Automatic formatting or purging would risk translations or saved-client compatibility, so no unverified dead-code deletion was made.

The separate English instruction worksheet is PR 9 and is not included in this branch. Its full original-art/five-language rebuild passed in PR 9; printed output and educational review remain open before publication.

## Tool selection and supply-chain checks

| Tool | Official source / license | Decision |
|---|---|---|
| Ripgrep | https://github.com/BurntSushi/ripgrep · MIT OR Unlicense | Used existing installation for source/branding searches. |
| Prettier 3.10.1 | https://github.com/prettier/prettier · MIT | Installed in temporary audit tooling, lifecycle scripts disabled; used on BrainMode. No production dependency added. |
| ESLint 10.16.0 | https://github.com/eslint/eslint · MIT | Temporary tooling; browser globals and classic-script bundles considered. No unresolved errors in the chosen correctness rules. |
| Gitleaks 8.30.1 CLI | https://github.com/gitleaks/gitleaks · MIT | Official release downloaded; SHA256 551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb verified before execution. Redacted reports. CLI used rather than the separately licensed hosted action. |
| Lighthouse 13.6.0 | https://github.com/GoogleChrome/lighthouse · Apache-2.0 | CLI installed temporarily; local Chromium launcher has no executable. Actual live measurements obtained through PageSpeed Insights instead. |
| Knip | https://github.com/webpro-nl/knip · ISC | Evaluated, not installed. Neither production repository has an npm dependency graph; DysKids uses shared classic-script globals. Automatic deletion would be misleading. |
| PurgeCSS | https://github.com/FullHuman/purgecss · MIT | Evaluated, not installed. Runtime classes, shadow-DOM styles and cached CSS require a safelist and state coverage before removal. No blind CSS purging. |

Registry metadata matched the official npm repositories/licenses for installed tools. npm audit of the temporary 189-package tool environment reported zero known vulnerabilities at inspection time. This is not proof that software has no unknown vulnerabilities. No lifecycle scripts were run and no paid service was activated.

## Preserved and intentionally unchanged

- Said Amghar ownership and copyright attribution; all OCR/license/authenticity notices.
- Necessary Supabase and hosting disclosures. No attempt to disguise development history.
- Database schema, row-level security, account credentials and authentication URL configuration.
- Existing custom branded artwork. No generic template artwork was identified in the inspected public visuals; the original provenance of every artwork is not independently established.
- No optional generator tag or AI-builder badge was found, so none was removed. Public-script inspection found no optional tracking script in the inspected live states. A host/CDN can change its own injected code independently.

## Scope and remaining verification

The current main trees contain 163 DysKids files and 20 BrainMode files. All 161 original text files were retrieved and checked against Git blob IDs. The large OCR WASM wrapper was retrieved from the live site and matched its Git blob ID. Fourteen image paths (12 distinct binary files) were inspected: no EXIF tags; no author, location or personal metadata was observed. Those seven files were initially unavailable locally. The complete-checkout CI audit then inspected both original images and all five OCR archives. All 16 image paths decode and verify; all five model archives decompress with intact CRCs. No EXIF tags were found. The English gzip filename is the expected model filename; other models have no filename/comment metadata. Authenticity markers in the original app icon and logo were detected and preserved. Their signatures were not cryptographically validated.

The initial 1,243 per-file ESLint messages for DysKids were configuration artifacts: separate classic scripts share bindings. After linting each edition as its actual combined script scope, with the OCR binding and browser Event declared, the source plus five editions had zero messages under the selected correctness rules. They were not fixed by removing working code.

Live mobile PageSpeed results on 28 November 2026, Lighthouse 13.6.0, emulated Moto G Power / Slow 4G / initial load:

| URL | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Speed index |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| https://brainmode.dyskids.app/ | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 2.3 s |
| https://dyskids.app/ | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 0.8 s |

BrainMode report: https://pagespeed.web.dev/analysis/https-brainmode-dyskids-app/0cxueyn09tbcwnu3d8sw9z?form_factor=mobile
DysKids report: https://pagespeed.web.dev/analysis/https-dyskids-app/lz9sa27xf7qtb9f0bnwxlo?form_factor=mobile

These are single lab runs of the existing production homepages, not before/after deployment improvements, field CWV, all-route scores or accessibility certification. The DysKids report also contains a document-latency sub-audit error. PageSpeed could not resolve /en/ after one retry; no score is assigned to the learning app. Both sites lack field data in the inspected reports.

Live console inspection found browser-extension errors only, not an application error in the inspected states. DysKids number-game progression worked. Full registration, confirmation email, login/logout and password-recovery delivery tests remain incomplete; they need a working test inbox and user-entered credentials. A WordPress installation, screen-reader review, physical-device checks, OCR/photo functionality and printed-paper output remain to be verified. No claim that every existing feature passed end-to-end testing is made.

This branch is review-only. No production publication or merge occurred. Revert the cleanup commit to undo it. No database migration is involved. Additional expenditure: EUR 0.

## Verified CI result

Full-history Gitleaks and the 61-page static SEO check passed for commit c6d9ffb877d2e6b21468df545b98239969ffb741: https://github.com/sakkesakke/dys-kids/actions/runs/46123055921. No private-credential finding was reported under default rules. This is a scanner result, not a guarantee that no secret can exist.

## Complete-checkout asset audit and security follow-up

The local binary retrieval gap is closed by CI: https://github.com/sakkesakke/dys-kids/actions/runs/46123650307 (implementation d8496ee57cc156a0758f6a1a04132df96a05cb1c). All 16 image paths pass stream verification and pixel decoding; no EXIF tags found. Five OCR archives pass decompression/CRC checks. The English archive contains only the expected model filename. Original icon/logo contain authenticity markers; these are retained and their cryptographic authenticity has not been independently validated. The initial asset-auditor verify-order error was corrected before accepting the result. No image or OCR bytes were modified.

Read-only live BrainMode database checks confirmed RLS on accounts and sites; anon SELECT/INSERT/UPDATE privileges are false on both. Existing authenticated ownership SELECT and site DELETE policies use auth.uid(). No rows, credentials, grants, policies or schema were changed. These checks are not a substitute for the pending test-inbox auth journey.
