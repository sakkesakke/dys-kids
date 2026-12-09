# Reading and number workshops

The five language editions now include two starter workshops and a resource directory. The current interface and mascot are preserved.

## Included activities

Reading: adult-guided matching of m/s/f sounds to letters, letter-tile word building followed by spelling from memory, two original short texts per language with preparation words and word help, modelled whole-word/sentence read-aloud, supported rereading, comprehension questions, sentence-evidence selection and a main-idea reflection. The preparation panel lists all words in a text; these materials are starter examples, not a complete or independently validated phonics progression. An adult must model isolated speech sounds. Browser voices are used only for whole words and sentences, filtered to on-device voices.

Maths: interactive ten-frames up to 20, tens/ones models up to 99 with reversible exchange preserving quantity, addition and subtraction number-line examples with transfer questions, quantity comparison and a part-whole word-problem example with transfer. There are no timers or diagnostic scores.

Optional recordings last at most 15 seconds and stay in browser memory. They are never uploaded, saved to local storage or automatically graded. Activity changes release streams and recording URLs, including permission responses arriving after navigation. Missing microphone or voice APIs leave adult-guided practice usable. Existing saved-data keys and export/clear scope are unchanged; the family page explains the new recording behavior.

## External tools and evidence

The resources route links to GraphoGame, Number Race, Math Learning Center and Kalulu. Their code/content is not copied or embedded, and their scripts are not loaded. It states the difference between evidence for teaching approaches and evidence for these new starter activities, and links to IES reading/maths guides, the GraphoGame meta-analysis, a controlled Number Race study and a Kalulu study. These workshops do not diagnose or treat dyslexia or dyscalculia.

## Files and checks

`source/learning-content.json` contains localized UI, original word/text examples and questions. `source/learning.js` supplies interactions. `source/learning.css` extends the existing visual system. The Python build emits locale data scripts, includes shared code in the offline cache and retains existing cached CSS.

`tools/check_learning_workshops.cjs` exercises all five languages and ten activity views at 320/390px, tile-to-spelling transfer, correct/incorrect responses, conservation of quantity, worked examples, text evidence, keyboard focus after final steps, no-microphone fallback, delayed speech cancellation and synthetic recording cleanup. It runs alongside the existing planner checks in CI. Runtime recordings and on-device voice availability depend on the user's device; automated microphone tests use synthetic APIs and never access hardware.
