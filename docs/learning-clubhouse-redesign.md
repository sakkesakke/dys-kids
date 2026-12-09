# Learning clubhouse redesign

The homepage now opens with a working chooser for reading, homework, maths and the number game. The former information-heavy opening has been replaced with an expressive fox, shorter guidance, visible activity labels and a separate parent introduction. All five app editions use the same activity chooser and translated new guidance.

The Python build remains authoritative. Edit `source/clubhouse.css`, `source/index.html` and `build.py`; keep generated `app/` synchronized using the production origin. The character source is optimized for the largest served size. Existing tool behavior, browser-local storage keys, reading preferences, legal text and links are retained.

Validation: 62 generated HTML pages and 62 sitemap URLs pass the static audit; cross-brand checks pass; JavaScript syntax checks pass. Browser checks cover desktop welcome, root hint expansion, reader example and return navigation, 320px homepage, 390px Dutch activities and French number game including correct-answer feedback. Browser layout measurements showed no horizontal overflow in those three phone frames. These checks are scoped checks, not a full accessibility certification.
