# Dys Kids privacy and security handoff

Created by Said Amghar. This is a deployment checklist and notice draft. Complete it using the actual operator and hosting configuration before a public launch.

## What ships

- System fonts. No font downloads, analytics, ad tags, external embeds, or runtime CDN fallback.
- Homework text and images are handled by the browser. Photo recognition uses the same-origin worker, engine and language model. English is bundled. To enable French or Dutch, obtain compatible Apache-licensed LSTM Tesseract language data from the official upstream project, retain the applicable license and provenance, put gzip-compressed files named `fra.traineddata.gz` and `nld.traineddata.gz` in `app/ocr/`, then run `python3 build.py`. Test printed examples in both languages.
- Read-aloud explicitly selects a voice reported by the browser as local. If a matching voice is unavailable, the text remains visible.
- Homework workspace state is held in page memory. The planner, strengths notes, reading-space setting and selected page color are saved in browser local storage. Delete the site's data in browser settings to clear those records and offline assets. A printed or saved file stays wherever the user chose to put it.
- Cloudflare Pages security headers are in `app/_headers`. The policy restricts scripts, styles, workers and connections to the app origin, allows the WebAssembly needed by OCR, restricts microphone, payment and location access, and blocks embedding. If you change hosts, apply equivalent response headers in the host configuration.

## Verify on the final domain

1. Confirm HTTPS, redirects, and the response headers on the homepage, a locale page, and `/ocr/worker.min.js`.
2. Open a clean browser profile without extensions. Check network requests for all three locales, installation, photo scan, printing and read-aloud. Inspect host-level settings too. Disable optional analytics, session replay, injected scripts, marketing integrations, and any challenge widgets unless you have reviewed their privacy implications.
3. Test photo scanning through the final policy. Verify camera access on Android and iPhone, text fallback if an installed local voice is missing, keyboard focus on the dark hero, and zoom/reading-space settings.
4. Record the legal operator name and contact email, intended launch countries, actual host and other recipients, what request metadata is logged, who can access it, which retention periods apply, and storage/processing locations. Verify the provider agreement and cross-border arrangements as applicable. The host can receive IP addresses and other request metadata even when all app assets are first-party.
5. Verify the legal basis for actual processing and whether any browser storage needs consent under applicable rules. Obtain advice on the applicable child-privacy rules in the countries you target. For Morocco, check with the CNDP which formalities or transfer rules apply. Publish the finished notice in French, Dutch, and English. Review again before adding accounts, payments, school dashboards or telemetry.

## Parent-facing notice draft

**Operator and contact.** Dys Kids was created by Said Amghar. The operator responsible for this site is [legal name and address]. For privacy questions or requests, contact [email].

**Using the app.** Homework typed or photographed in Dys Kids is handled in the browser. The app stores planner entries, strengths notes and the reading-space setting in your browser. Clear the site's browser data to remove them. Photos are not uploaded by the app. Read-aloud uses voices listed by the device as local. Please use homework examples without names or school details where possible.

**Delivering the site.** [Hosting provider] receives [actual categories of network data] to [purpose]. The legal basis is [confirmed basis]. [Categories of data] are kept for [period or criteria] and shared with [recipients]. [Describe processing locations and any applicable safeguards.] If you contact us, we use the details you send to answer your request [confirm retention and basis].

**Your rights.** [Explain applicable rights, how to exercise them, and how to contact the relevant supervisory authority. Add any required information about whether data is mandatory, the source of data collected indirectly, and automated decision-making if applicable.]

## Official references

- European Commission: https://commission.europa.eu/law/law-topic/data-protection/data-protection-explained_en
- GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Morocco CNDP: https://www.cndp.ma/conformite-des-sites-web/
- WCAG contrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html

## Audit fixes staged for launch

The English, French and Dutch **For families and teachers** pages offer a local JSON download and a clear button. The clear action targets only the planner, strengths notes and reading-space setting. These controls have no access to downloaded or printed copies, browser HTTP caches or host logs. OCR model caching through IndexedDB is disabled in this build. The service worker still caches allowlisted public app assets, including device-use pages, for offline operation. Verify that access controls exclude sensitive content from any offline cache on the selected host.

Before public launch, finish the controller notice above, document separate retention rules for requests and host logs, add a verified privacy contact and rights-request process, confirm the actual host subprocessor and transfer configuration, and review any hosting-level cookies. For software supply chain review, `DEPENDENCY-INVENTORY.json` records the verified top-level bundle identities and checksums. Obtain the complete transitive SBOM, map license notices, and verify patch status before approving the release.

## November 2026 review follow-up

- Homework progress now clears when the learner submits a different question. Re-entering the same question keeps their existing work.
- The addition grid shows the regrouped ten as soon as the ones step is complete.
- Read-aloud waits briefly for the browser's local voice list before showing the text-only fallback.
- Learners can choose warm cream, soft blue or white page surfaces. The choice is stored locally and included in the local data export and clear action.
- The install prompt now identifies Dys Kids as a web app and gives a clear message if the browser prompt is dismissed.
- `app/_headers` now contains active Cloudflare Pages rules. Recheck actual response headers after deployment because a host/CDN can override static header configuration.
- The public privacy contact and final hosting log retention/transfer details are still required before calling the notice complete.
