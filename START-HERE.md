# Launch Dys Kids

This release is an English, French, and Dutch installable static web app. It includes the homework workspace, reader and planner, visual math tools, word practice, and strengths activities.

## What to upload

Deploy **only the app folder**. It contains the compiled release. Keep **source**, **build.py**, **brand**, and these notes in your private project repo or project folder.

## Day 1 · Check the pilot

1. Open a terminal in this folder and run `python3 -m http.server 8000 --directory app`. Open http://localhost:8000. Starting from the homepage, choose each of the three app languages and try the example.
2. Test on Android Chrome and iPhone Safari. Add Dys Kids to the home screen, open it online once, then turn off the network and reopen it. Check that the activities load. Read-aloud requires a voice that the browser reports as local. The app shows a text fallback if there is no matching local voice.
3. Walk one learner through the pilot by observing only. Ask what the product does after three seconds on the localized homepage. Then hand them a homework question and see whether they can begin, try a hint, and explain their answer independently.
4. Have fluent French and Dutch speakers review the copy, particularly math vocabulary and read-aloud pronunciation. Check keyboard navigation, screen-reader announcements, large text, and printing.

## Day 2 · Deploy the free pilot

1. Create a repository you own. Add the contents of this folder. Connect it to Cloudflare Pages, select a static project, leave the build command empty, and set the output directory to `app`. You can also upload the contents of `app` with Direct Upload if you prefer.
2. Use the free host URL. Give testers direct links ending in `/fr/`, `/nl/`, and `/en/`. A public preview URL is reachable by anyone with the link. Share it with adults in the pilot group once you are ready.
3. Complete PRIVACY-AND-SECURITY.md before broad release. Supply the operator contact, verify host logs and contracts, and publish the finished parent-facing notice.
4. Verify trademark and domain availability. Check the renewal price. Prefer dyskids.com, then dyskids.app, then getdyskids.com. Connect one domain in Pages. Test HTTPS and all three locale links on it.

## Later · Google Play and optional paid features

- The store package and listing are a separate release. The installable web app works without a store account. For Google Play, open a Console account, pay the US$25 one-time fee, prepare a signed Android App Bundle and Digital Asset Links if using a Trusted Web Activity, and meet the applicable testing and Families requirements. New personal accounts under the testing rules need 12 testers continuously opted in for at least 14 days before applying for production access.
- Google Play Console: https://support.google.com/googleplay/android-developer/answer/6112435
- Testing: https://support.google.com/googleplay/android-developer/answer/14151465
- Families: https://support.google.com/googleplay/android-developer/answer/9893335
- Store billing: https://support.google.com/googleplay/android-developer/answer/9858738
- Apple App Store listing comes later. The developer program is US$99 per year. Start with Safari home-screen installation.

## Maintenance

Edit `source/index.html`, `source/styles.css`, the scripts, and `source/translations.tsv`. The translations file has English, French, and Dutch columns separated by vertical bars. Language-specific spelling exercises are defined in `build.py`. Rebuild with `python3 build.py` after installing Pillow. Upload the rebuilt `app` folder. The build generates a fresh offline cache version when the app files change.

Homework currently stays in the open page. Before refreshing or switching site languages, use **Print my work** if you want to keep a copy. Notes, the planner, reading-space and page-color preferences use browser storage. The privacy contact and hosting log details, device pilot, and store publication still need to be completed.

## Coach and scan release

Dys Kids was created by **Said Amghar**. The app footer and printable worksheet carry the credit.

- Try the three coach buttons during reading, understanding, and working out. The coach uses written prompts. Checking a step gives a self-check prompt based on the tool, so the child stays in charge of judging their reasoning.
- Open **Show me, then I try** at the work stage. Check one addition and one subtraction example, then enter correct and incorrect answers to a new problem.
- Try **Snap a homework question** on the entry form. Use a clear printed problem, review the editable recognition result, then add it to the question. The image is processed by a browser worker. The English model is bundled. French and Dutch scanning stay disabled until their licensed models are bundled locally. Install them using the instructions in PRIVACY-AND-SECURITY.md. The in-app typing and paste flows remain available in all three languages. Use typing or paste when a scan is unreliable. Handwriting and complex notation need manual checking.
- Fill in **What helped me?**, make a jump or fill in the grid, and select **Print or save my thinking**. Review the reflection, working, visual model and creator credit in the print preview. Saving as PDF depends on the device’s print dialog.
- Deploy the entire `app` folder, including `ocr`. The OCR engine binaries are shipped with the deployable app and retained when you run the build. Print and OCR device checks, adding and verifying the French and Dutch models, and the learner pilot are still launch checks.

## Public SEO build

The default build adds a noindex directive for private review. After the public HTTPS origin is confirmed and release gates are approved, run `DYS_KIDS_PUBLIC_ORIGIN=https://your-domain.example python3 build.py`. This writes origin-specific canonical and hreflang links, social image URLs, and a sitemap. Test the redirects, robots.txt, social image previews, actual 404 behavior, and host indexing settings on that origin.
