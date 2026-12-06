# GitHub Pages migration

The Pages workflow builds with DYS_KIDS_PUBLIC_ORIGIN=https://dyskids.app and publishes only app/. Pull requests run validation without deploying. Pushes to main and manual runs publish after Pages is enabled.

## Account prerequisite

At preparation time, Settings > Pages reports: "Upgrade or make this repository public to enable Pages". The repository is private. Do not change visibility without the owner's explicit decision: making it public exposes source code and Git history. Keeping it private requires an eligible paid GitHub plan or another host.

## Cutover order

1. Resolve the account prerequisite, then enable Settings > Pages > GitHub Actions.
2. Merge the workflow and verify the build and deployment succeed.
3. Configure dyskids.app as the Pages custom domain. The app uses root-relative URLs, so the default /dys-kids/ project URL is not a complete functional preview.
4. Verify the served build at the GitHub origin using the intended hostname before switching DNS where possible. Do not treat an upload as a successful live migration.
5. Update only the domain's web-hosting DNS records to GitHub's currently documented values. Preserve MX, mail-related TXT, domain verification and unrelated subdomains such as brainmode.dyskids.app.
6. Enable HTTPS once GitHub provisions the certificate. Confirm the homepage and a guide in en/fr/nl/de/es, all public build files, no noindex directives, canonical URLs, navigation, OCR and service-worker behavior.
7. Keep the existing Sites deployment available for rollback until cutover checks pass.

Current verified production baseline: Sites version 37, GitHub source 08cabfba4b7a8a63d07a379297907add44db9bfc, 135 public files, 62 HTML pages. Local production build validation passed. Hosting and DNS have not been migrated by preparing this workflow.
