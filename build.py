"""Build the three static language editions into app/. Run from any directory."""
from pathlib import Path
import hashlib
import html
import json
import re
import os
from urllib.parse import urlsplit
from shutil import copyfile
from PIL import Image

root = Path(__file__).resolve().parent
source = root / 'source'
out = root / 'app'
out.mkdir(exist_ok=True)
translations = {}
for line in (source / 'translations.tsv').read_text().splitlines():
    key, french, dutch = line.split('|')
    translations[key] = {'fr': french, 'nl': dutch}
languages = {'en': 'English', 'fr': 'Français', 'nl': 'Nederlands'}
word_sets = {
    'fr': [
        ('re', 'faire', 'Faire quelque chose une deuxième fois.'),
        ('dé', 'faire', 'Ouvrir un nœud ou démonter quelque chose.'),
        ('pré', 'chauffer', 'Chauffer le four avant de cuisiner.'),
        ('im', 'possible', 'Quelque chose qu’on ne peut pas faire.'),
        ('re', 'jouer', 'Jouer une deuxième fois.')
    ],
    'nl': [
        ('zon', 'licht', 'Licht dat van de zon komt.'),
        ('regen', 'boog', 'Een boog met kleuren aan de hemel.'),
        ('voet', 'bal', 'Een sport waarbij je tegen een bal schopt.'),
        ('on', 'eerlijk', 'Wat iemand doet als diegene vals speelt.'),
        ('her', 'lezen', 'Een tekst nog een keer lezen.')
    ]
}

origin = os.environ.get('DYS_KIDS_PUBLIC_ORIGIN', '').rstrip('/')
if origin:
    parsed = urlsplit(origin)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.netloc != parsed.hostname or parsed.path or parsed.query or parsed.fragment:
        raise ValueError('DYS_KIDS_PUBLIC_ORIGIN must be an HTTPS origin without a port, path, query, or fragment')

descriptions = {
    'en': 'Read school questions aloud, break work into steps, and use a number line or place-value grid. Homework help for children with dyslexia.',
    'fr': 'Écoute les consignes, avance étape par étape et utilise une droite numérique ou un tableau de numération. Aide aux devoirs pour les enfants dyslexiques.',
    'nl': 'Beluister schoolvragen, verdeel huiswerk in stappen en gebruik een getallenlijn of plaatswaardetabel. Huiswerkhulp voor kinderen met dyslexie.'
}

def metadata(path, title, description, guide_suffix=None):
    t = html.escape(title, quote=True)
    d = html.escape(description, quote=True)
    lines = [
        f'<meta name="description" content="{d}">',
        '<meta property="og:type" content="website">',
        f'<meta property="og:title" content="{t}">',
        f'<meta property="og:description" content="{d}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{t}">',
        f'<meta name="twitter:description" content="{d}">'
    ]
    if not origin:
        return '\n'.join(lines + ['<meta name="robots" content="noindex">'])
    url = html.escape(origin + path, quote=True)
    image = html.escape(origin + '/dys-kids-logo.png', quote=True)
    lines += [
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{image}">',
        f'<meta name="twitter:image" content="{image}">'
    ]
    suffix = guide_suffix or ''
    default = f'/en/{suffix}' if guide_suffix else '/'
    for code, target in [('x-default', default), *((lang, f'/{lang}/{suffix}') for lang in languages)]:
        lines.append(f'<link rel="alternate" hreflang="{code}" href="{origin}{target}">')
    return '\n'.join(lines)

def translate(key, lang):
    return translations.get(key, {}).get(lang, key)

def localize_html(markup, lang):
    def translate_text(match):
        value = match[1]
        text = value.strip()
        if text not in translations:
            return match[0]
        start = value[:len(value) - len(value.lstrip())]
        end = value[len(value.rstrip()):]
        return '>' + start + html.escape(translate(text, lang), quote=False) + end + '<'

    markup = re.sub(r'>([^<>]+)<', translate_text, markup)
    markup = re.sub(
        r'((?:aria-label|placeholder|data-strategy)=")([^"]+)(")',
        lambda match: match[1] + html.escape(translate(match[2], lang), quote=True) + match[3],
        markup
    )
    return markup.replace('lang="en"', 'lang="' + lang + '"', 1)

def localize_script(script, name, lang):
    if lang == 'en':
        return script
    if name == 'app.js':
        words = [{'parts': [first, second], 'hint': hint} for first, second, hint in word_sets[lang]]
        script = re.sub(r'const practiceWords=\[[\s\S]*?\];',
                        lambda _: 'const practiceWords=' + json.dumps(words, ensure_ascii=False) + ';', script)
    script = re.sub(r"'([^'\n]*)'", lambda match:
        json.dumps(translate(match[1], lang), ensure_ascii=False) if match[1] in translations
        else match[0], script)
    for old in ("language='en'", ".value='en'", "language: 'en'", "homework.language = 'en'", "speech.lang = 'en'"):
        script = script.replace(old, old.replace("'en'", repr(lang)))
    return script

icon = Image.open(root / 'brand' / 'Dys-Kids-App-Icon.png').convert('RGB')
for size in (32, 180, 192, 512):
    icon.resize((size, size), Image.Resampling.LANCZOS).save(out / f'icon-{size}.png', optimize=True)

logo = root / 'brand' / 'Dys-Kids-Logo.png'
copyfile(logo, out / 'dys-kids-logo.png')
with Image.open(logo) as logo_image:
    w, h = logo_image.size
wordmark = f'<img class="wordmark" src="/dys-kids-logo.png" alt="Dys Kids" width="{w}" height="{h}">'

markup = (source / 'index.html').read_text().replace('DIS KIDS', 'Dys Kids')
markup = markup.replace('<span aria-hidden="true">d</span> Dys Kids', wordmark)
markup = markup.replace('<link rel="stylesheet" href="styles.css">', '''
<link rel="stylesheet" href="/styles.css">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#174936">''')
markup = markup.replace('</div></nav></header>', '__LANGUAGES__</div></nav></header>', 1)
markup = markup.replace('</html>', '<script src="/install.js"></script>\n</html>')

install_copy = json.loads((source / 'install.json').read_text())

def resource_links(lang):
    copy = install_copy[lang]
    return (f'<div class="resource-links"><a href="/{lang}/guides/">{copy[10]}</a>'
            f'<a href="/{lang}/install/">{copy[0]}</a></div>')

for lang in languages:
    directory = out / lang
    directory.mkdir(exist_ok=True)
    links = ' '.join(
        f'<a href="/{code}/" lang="{code}" hreflang="{code}"'
        + (' aria-current="true"' if code == lang else '')
        + f'>{label}</a>' for code, label in languages.items()
    )
    page = localize_html(markup, lang).replace('__LANGUAGES__', '<div class="languages">' + links + '</div>')
    page = page.replace('<button id="roomy"', resource_links(lang) + '<button id="roomy"', 1)
    page = page.replace('href="/manifest.webmanifest"', f'href="/{lang}/manifest.webmanifest"')
    home = re.search(r'<template id="home">([\s\S]*?)</template>', page)[1]
    page = page.replace('<main id="app" tabindex="-1"></main>', '<main id="app" tabindex="-1">' + home + '</main>')
    title = re.search(r'<title>(.*?)</title>', page)[1]
    page = page.replace('</title>', '</title>\n' + metadata(f'/{lang}/', title, descriptions[lang]), 1)
    (directory / 'index.html').write_text(page)
    for name in ('app.js', 'math.js', 'homework.js', 'coach.js'):
        script = (source / name).read_text().replace('DIS KIDS', 'Dys Kids')
        (directory / name).write_text(localize_script(script, name, lang))

ocr_languages = [code for code in ('eng', 'fra', 'nld')
                 if (out / 'ocr' / f'{code}.traineddata.gz').is_file()]
(out / 'ocr-models.js').write_text('const ocrModels = ' + json.dumps(ocr_languages) + ';\n')
for lang in languages:
    entry = out / lang / 'index.html'
    entry.write_text(entry.read_text().replace('<script src="coach.js">', '<script src="/ocr-models.js"></script>\n<script src="coach.js">'))

(out / 'index.html').write_text('''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dys Kids | Homework help in three languages</title>__ROOT_META__<link rel="stylesheet" href="/styles.css"><link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/icon-180.png"><body class="front"><a class="skip" href="#welcome">Skip to main content</a>
<header class="front-header">__WORDMARK__<nav class="languages" aria-label="Choose your language"><a href="/en/" lang="en">English</a><a href="/fr/" lang="fr">Français</a><a href="/nl/" lang="nl">Nederlands</a></nav></header>
<main id="welcome" tabindex="-1"><section class="front-intro">
<div><h1>Homework help for kids with dyslexia</h1>
<p>Listen to a question. Break it into steps. Show your thinking with words or numbers.</p>
<a class="primary start-link" href="/en/#homework">Start homework help</a></div>
<section class="front-sheet" aria-labelledby="sample-title"><h2 id="sample-title">Try a homework question</h2>
<p>You have 16 books. A friend brings 7 more. How many now?</p>
<details><summary>Show me one step</summary><p>Split 7 into 4 and 3. Add 4 to reach 20. Now add the last 3 books.</p></details></section></section>
<section class="front-tools" aria-labelledby="more-title"><h2 id="more-title">More from Dys Kids</h2>
<div><a href="/en/guides/">Read the homework blog</a><p>Try short guides to long words, reading and maths.</p></div>
<div><a href="/en/install/">Install the free app</a><p>Add Dys Kids to your home screen for homework time.</p></div></section></main>
<footer class="creator">Created and owned by Said Amghar. © 2026 Said Amghar. All rights reserved.</footer><script src="/install.js"></script></body></html>
'''.replace('__RESOURCES__', resource_links('en')).replace('__WORDMARK__', wordmark).replace('__ROOT_META__', metadata('/', 'Dys Kids | Homework help in three languages', descriptions['en'])))
guides = json.loads((source / 'guides.json').read_text())
guide_paths = []
guide_labels = {
    'en': ('Homework guides', 'Reading and math routines you can try with a real homework question.', 'Back to homework guides', 'Source', 'Related guides', 'Open Dys Kids'),
    'fr': ('Guides pour les devoirs', 'Des méthodes de lecture et de maths à essayer sur un vrai devoir.', 'Retour aux guides', 'Source', 'Autres guides', 'Ouvrir Dys Kids'),
    'nl': ('Huiswerkgidsen', 'Lees- en rekenroutines voor een echte huiswerkopgave.', 'Terug naar de gidsen', 'Bron', 'Meer gidsen', 'Open Dys Kids'),
}

def write_guide_page(lang, suffix, title, description, contents):
    path = f'/{lang}/{suffix}'
    guide_paths.append(path)
    file = out / path.strip('/') / 'index.html'
    file.parent.mkdir(parents=True, exist_ok=True)
    label = guide_labels[lang][5]
    links = ' '.join(
        f'<a href="/{code}/{suffix}" lang="{code}" hreflang="{code}"'
        + (' aria-current="true"' if code == lang else '')
        + f'>{name}</a>' for code, name in languages.items()
    )
    skip = html.escape(translate('Skip to main content', lang))
    credit = html.escape(translate('Created and owned by Said Amghar. © 2026 Said Amghar. All rights reserved.', lang))
    heading = html.escape(title + ' | Dys Kids')
    file.write_text(f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{heading}</title>{metadata(path, title + ' | Dys Kids', description, suffix)}
<link rel="stylesheet" href="/styles.css"><link rel="manifest" href="/{lang}/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="icon" href="/icon-32.png" sizes="32x32"><script defer src="/install.js"></script></head>
<body><a class="skip" href="#guide">{skip}</a>
<header><nav><a class="brand" href="/{lang}/">{wordmark}</a><div class="languages">{links}</div></nav></header>
<main id="guide" tabindex="-1" class="guide">{contents}</main>
<footer class="creator">{resource_links(lang)}<a href="/{lang}/">{label}</a><p>{credit}</p></footer></body></html>
""")

def guide_links(lang, entries):
    return '<ul>' + ''.join(
        f'<li><a href="/{lang}/guides/{entry["slug"]}/">{html.escape(entry[lang][0])}</a>'
        f'<p>{html.escape(entry[lang][1])}</p></li>' for entry in entries
    ) + '</ul>'

for lang, (heading, intro, back, source_label, related, _) in guide_labels.items():
    title, description, button, installed, *platforms = install_copy[lang]
    instructions = ''.join(
        f'<details class="install-option"><summary>{platforms[i]}</summary><p>{platforms[i+1]}</p></details>'
        for i in (0, 2, 4)
    )
    install_body = (f'<h1 id="install-heading" tabindex="-1">{title}</h1><p>{description}</p>'
                    f'<button class="primary" type="button" data-install hidden>{button}</button>'
                    f'<p role="status" data-installed hidden>{installed}</p>{instructions}'
                    f'<p><a href="/{lang}/">{guide_labels[lang][5]}</a></p>')
    write_guide_page(lang, 'install/', title, description, install_body)
    heading = install_copy[lang][10]
    index = f'<h1>{heading}</h1><p>{intro}</p>' + guide_links(lang, guides)
    write_guide_page(lang, 'guides/', heading, intro, index)
    for guide in guides:
        title, description, summary, section, steps, example, action = guide[lang]
        reference, url = guide['source']
        steps_html = '<ol>' + ''.join(f'<li>{html.escape(step)}</li>' for step in steps) + '</ol>'
        body = (
            f'<p><a href="/{lang}/guides/">{back}</a></p><article>'
            f'<h1>{html.escape(title)}</h1><p>{html.escape(summary)}</p>'
            f'<h2>{html.escape(section)}</h2>{steps_html}<p>{html.escape(example)}</p>'
            f'<a class="primary start-link" href="/{lang}/#{guide["route"]}">{html.escape(action)}</a>'
            f'<p>{source_label} · <a href="{html.escape(url, quote=True)}" rel="noreferrer">{html.escape(reference)}</a></p>'
            f'</article><h2>{related}</h2>' + guide_links(lang, [entry for entry in guides if entry is not guide])
        )
        write_guide_page(lang, f'guides/{guide["slug"]}/', title, description, body)

(out / 'robots.txt').write_text('User-agent: *\nDisallow:\n' + (f'Sitemap: {origin}/sitemap.xml\n' if origin else ''))
if origin:
    urls = ['/', *(f'/{code}/' for code in languages), *guide_paths]
    entries = ''.join(f'<url><loc>{origin}{url}</loc></url>' for url in urls)
    (out / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>')
else:
    (out / 'sitemap.xml').unlink(missing_ok=True)
(out / 'styles.css').write_text((source / 'styles.css').read_text() + '''
.brand { display: inline-flex; align-items: center; gap: .45rem }
.brand img { border-radius: .45rem }
.languages { display: flex; flex-wrap: wrap; gap: .35rem .65rem }
.languages a { display: inline-flex; align-items: center; min-height: 46px; color: #174936; padding: .15rem .25rem }
.languages [aria-current] { font-weight: 800; text-decoration-thickness: .15rem }
.brand .wordmark { display: block; width: min(10rem, 100%); height: auto; }
.language-home .panel { margin: clamp(1rem, 6vw, 4rem) auto; padding: clamp(1rem, 5vw, 2.6rem); }
.language-home .wordmark { display: block; width: min(100%, 20rem); height: auto; margin-bottom: 1rem; }
.start-link { display: inline-flex; align-items: center; min-height: 46px; padding: .45rem .9rem; border-radius: .5rem; font-weight: 700; }
.language-home .languages { margin-top: .75rem; padding: 0; min-height: 0; }
.creator p { margin: .3rem 0 0; }
''')
manifest = {
    'id': '/', 'name': 'Dys Kids', 'short_name': 'Dys Kids', 'start_url': '/', 'scope': '/',
    'display': 'standalone', 'background_color': '#f6f3eb', 'theme_color': '#174936',
    'icons': [{'src': f'/icon-{size}.png', 'sizes': f'{size}x{size}', 'type': 'image/png',
               'purpose': 'any maskable'} for size in (192, 512)]
}
(out / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2))
for lang in languages:
    localized = {**manifest, 'start_url': f'/{lang}/', 'lang': lang, 'description': descriptions[lang]}
    (out / lang / 'manifest.webmanifest').write_text(json.dumps(localized, ensure_ascii=False, indent=2))
copyfile(source / 'install.js', out / 'install.js')
assets = ['/', '/dys-kids-logo.png', '/ocr-models.js', '/styles.css', '/install.js', '/manifest.webmanifest', '/icon-32.png', '/icon-180.png', '/icon-192.png', '/icon-512.png']
for lang in languages:
    assets.extend([f'/{lang}/', f'/{lang}/manifest.webmanifest', *(f'/{lang}/{name}' for name in ('app.js', 'math.js', 'homework.js', 'coach.js'))])
assets.extend(guide_paths)
digest = hashlib.sha256()
for url in assets:
    path = out / url.lstrip('/')
    digest.update((path / 'index.html' if url.endswith('/') else path).read_bytes())
cache = 'dys-kids-' + digest.hexdigest()[:12]
(out / 'sw.js').write_text(f"""const cacheName = {json.dumps(cache)};
const assets = {json.dumps(assets)};
self.addEventListener('install', event => {{
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
}});
self.addEventListener('activate', event => {{
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('dys-kids-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', event => {{
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin
      || !assets.includes(url.pathname)) return;
  event.respondWith(caches.open(cacheName).then(cache =>
    cache.match(url.pathname).then(response => response || fetch(event.request))));
}});
""")
