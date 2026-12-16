"""Build the static language editions into app/. Run from any directory."""
from pathlib import Path
import hashlib
import html
import json
import re
import os
from urllib.parse import urlsplit
from shutil import copyfile
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
source = root / 'source'
out = root / 'app'
out.mkdir(exist_ok=True)
translations = {}
for line in (source / 'translations.tsv').read_text().splitlines():
    key, french, dutch = line.split('|')
    translations[key] = {'fr': french, 'nl': dutch}
languages = {'en': 'English', 'fr': 'Français', 'nl': 'Nederlands'}
extra_locales = os.environ.get('DYS_KIDS_EXTRA_LOCALES') != '0'
if extra_locales:
    extra = json.loads((source / 'extra-translations.json').read_text())
    missing = [(key, locale) for key in translations for locale in ('de', 'es')
               if not extra.get(key, {}).get(locale)]
    if missing:
        raise ValueError(f'German/Spanish translations are incomplete: {len(missing)} entries missing. First: {missing[0]}')
    for key, values in extra.items():
        translations.setdefault(key, {}).update(values)
    languages.update({'de': 'Deutsch', 'es': 'Español'})
reading_languages = {**languages, 'de': 'Deutsch', 'es': 'Español'}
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
    ],
    'de': [
        ('Haus', 'tür', 'Eine Tür an einem Haus.'),
        ('Sonnen', 'licht', 'Licht von der Sonne.'),
        ('Fuß', 'ball', 'Ein Spiel mit einem Ball.'),
        ('Regen', 'bogen', 'Ein farbiger Bogen am Himmel.'),
        ('Schul', 'hof', 'Ein Hof bei der Schule.')
    ],
    'es': [
        ('gira', 'sol', 'Una flor que suele ser amarilla.'),
        ('para', 'guas', 'Lo usamos cuando llueve.'),
        ('cumple', 'años', 'El día en que celebras tu nacimiento.'),
        ('saca', 'puntas', 'Sirve para afilar un lápiz.'),
        ('rompe', 'cabezas', 'Un juego de piezas que encajan.')
    ]
}

origin = os.environ.get('DYS_KIDS_PUBLIC_ORIGIN', '').rstrip('/')
if os.environ.get('GITHUB_ACTIONS') == 'true' and os.environ.get('GITHUB_REF') == 'refs/heads/main' and origin != 'https://dyskids.app':
    raise ValueError('Main branch builds require https://dyskids.app')
if origin:
    parsed = urlsplit(origin)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.netloc != parsed.hostname or parsed.path or parsed.query or parsed.fragment:
        raise ValueError('DYS_KIDS_PUBLIC_ORIGIN must be an HTTPS origin without a port, path, query, or fragment')

descriptions = {
    'en': 'Read school questions aloud, break work into steps, and use a number line or place-value grid. Homework help for children with dyslexia.',
    'fr': 'Écoute les consignes, avance étape par étape et utilise une droite numérique ou un tableau de numération. Aide aux devoirs pour les enfants dyslexiques.',
    'nl': 'Beluister schoolvragen, verdeel huiswerk in stappen en gebruik een getallenlijn of plaatswaardetabel. Huiswerkhulp voor kinderen met dyslexie.'
}
if extra_locales:
    descriptions.update({
        'de': 'Höre Schulaufgaben, teile sie in Schritte und nutze einen Zahlenstrahl. Hausaufgabenhilfe für Kinder mit Legasthenie.',
        'es': 'Escucha preguntas escolares, divídelas en pasos y usa una recta numérica. Ayuda con los deberes para niños con dislexia.'
    })

def metadata(path, title, description, guide_suffix=None, faq=None):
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
    image = html.escape(origin + '/social-preview.webp', quote=True)
    lines += [
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{image}">',
        f'<meta name="twitter:image" content="{image}">'
    ]
    entity = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'description': description, 'url': origin + path}
    if path == '/':
        entity = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'Organization', '@id': origin + '/#organization', 'name': 'Dys Kids', 'url': origin,
             'founder': {'@type': 'Person', 'name': 'Said Amghar'}, 'email': 'hello@dyskids.app'},
            {'@type': 'WebApplication', 'name': 'Dys Kids', 'url': origin + '/en/', 'applicationCategory': 'EducationalApplication',
             'operatingSystem': 'Web browser', 'inLanguage': list(languages)}]}
    elif guide_suffix and guide_suffix.startswith('guides/') and guide_suffix != 'guides/':
        entity.update({'@type': 'Article', 'headline': title, 'author': {'@type': 'Person', 'name': 'Said Amghar'}})
    elif faq:
        entity.update({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': re.sub(r'<[^>]+>', '', q),
             'acceptedAnswer': {'@type': 'Answer', 'text': re.sub(r'<[^>]+>', '', a)}} for q, a in faq]})
    lines.append('<script type="application/ld+json">' + json.dumps(entity, ensure_ascii=False).replace('<', '\u003c') + '</script>')
    suffix = guide_suffix or ''
    default = f'/en/{suffix}' if guide_suffix else '/'
    editions = reading_languages if suffix.startswith(('guides/', 'faq/')) else languages
    for code, target in [('x-default', default), *((lang, f'/{lang}/{suffix}') for lang in editions)]:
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

# Serve right-sized art; keep small PNG fallbacks for older installed pages.
def open_art(filename):
    """Open brand art. If the original PNG is damaged, reuse the last good build in app/."""
    try:
        with Image.open(root / 'brand' / f'Dys-Kids-{filename}.png') as image:
            return image.convert('RGBA'), False
    except OSError:
        fallback = out / f'dys-kids-{filename.lower()}.webp'
        print(f'warning: brand/Dys-Kids-{filename}.png cannot be read; using {fallback.name}. Upload a fresh original.')
        with Image.open(fallback) as image:
            return image.convert('RGBA'), True

def clear_background(image):
    """Make the paper background around the logo transparent; keep the paper-white book pages inside the icon."""
    from PIL import ImageChops, ImageFilter
    paper = Image.new('RGB', image.size, image.getpixel((2, 2))[:3])
    distance = ImageChops.difference(image.convert('RGB'), paper).convert('L')
    near_paper = distance.point(lambda v: 255 if v < 40 else 0)
    outside = near_paper.copy()
    ImageDraw.floodfill(outside, (0, 0), 128)
    outside = outside.point(lambda v: 255 if v == 128 else 0)
    # Letter holes (D, d) are closed shapes right of the app icon: clear those as well.
    icon_right = int(image.width * 0.3)
    letters = near_paper.crop((icon_right, 0, image.width, image.height))
    outside.paste(ImageChops.lighter(outside.crop((icon_right, 0, image.width, image.height)), letters), (icon_right, 0))
    edge = outside.filter(ImageFilter.MaxFilter(7))
    # Soft alpha on the anti-aliased rim; full alpha for everything not touching the outside.
    soft = distance.point(lambda v: min(255, v * 255 // 120))
    alpha = Image.composite(soft, Image.new('L', image.size, 255), edge)
    alpha = Image.composite(Image.new('L', image.size, 0), alpha, outside)
    ink = Image.new('RGB', image.size, (23, 73, 54))
    rgb = Image.composite(ink, image.convert('RGB'), edge)
    rgb.putalpha(alpha)
    return rgb

image_sizes = {}
for filename, width in [('Logo', 420), ('Mascot', 720), ('Friends', 900)]:
    target = 'dys-kids-' + filename.lower()
    image, reused = open_art(filename)
    if filename == 'Logo':
        image = clear_background(image)
    image.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
    if not reused:
        image.save(out / f'{target}.webp', 'WEBP', quality=82, method=6)
    image.save(out / f'{target}.png', optimize=True)
    image_sizes[target] = image.size
w, h = image_sizes['dys-kids-logo']
wordmark = f'<img class="wordmark" src="/dys-kids-logo.webp" alt="Dys Kids" width="{w}" height="{h}">'
icon.save(out / 'favicon.ico', sizes=[(16,16),(32,32),(48,48)])
social = Image.new('RGB', (1200, 630), '#f6f3eb')
art, _ = open_art('Mascot')
art.thumbnail((450, 510), Image.Resampling.LANCZOS)
social.paste(art, (720, 60), art)
draw = ImageDraw.Draw(social)
try:
    large = ImageFont.truetype('DejaVuSans-Bold.ttf', 66)
    small = ImageFont.truetype('DejaVuSans.ttf', 34)
except OSError:
    large = small = ImageFont.load_default()
draw.text((65, 90), 'Dys Kids', fill='#174936', font=large)
draw.multiline_text((65, 220), 'Homework help\nfor kids with\ndyslexia', fill='#174936', font=large, spacing=12)
draw.text((65, 545), 'Read. Try. Learn at your pace.', fill='#174936', font=small)
social.save(out / 'social-preview.webp', 'WEBP', quality=85)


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

guides = json.loads((source / 'guides.json').read_text())
family = json.loads((source / 'family.json').read_text())

def faq_groups(lang):
    copy = family[lang]
    groups = []
    for title, start in [(copy[3], 5), (copy[4], 9)]:
        indexes = (5, 7) if start == 5 else (9, 11, 14, 16)
        questions = ''.join(
            f'<details class="install-option"><summary>{copy[i]}</summary><p>{copy[i + 1]}</p></details>'
            for i in indexes
        )
        if start == 9:
            related = {
                'en': 'Practising without AI? MindVeto, another project by Said Amghar, lets families and schools block access to AI tools.',
                'fr': 'Travailler sans IA ? MindVeto, un autre projet de Said Amghar, permet aux familles et aux écoles de bloquer l’accès aux outils d’IA.',
                'nl': 'Oefenen zonder AI? Met MindVeto, een ander project van Said Amghar, kunnen gezinnen en scholen de toegang tot AI-tools blokkeren.',
                'de': 'Ohne KI üben? Mit MindVeto, einem weiteren Projekt von Said Amghar, können Familien und Schulen den Zugriff auf KI-Werkzeuge sperren.',
                'es': '¿Queréis practicar sin IA? MindVeto, otro proyecto de Said Amghar, permite a las familias y a los centros educativos bloquear el acceso a herramientas de IA.'
            }[lang]
            mention = related.replace('MindVeto', '<a href="https://mindveto.app/" rel="external noreferrer">MindVeto</a>')
            questions += f'<p class="related-project">{mention}</p>'
        groups.append(f'<section><h3>{title}</h3>{questions}</section>')
    return ''.join(groups)

def field_notes(lang):
    blog, tips, faq = family[lang][:3]
    entries = ''.join(
        f'<li><a href="/{lang}/guides/{g["slug"]}/">{html.escape(g[lang][0])}</a>'
        f'<p>{html.escape(g[lang][1])}</p></li>' for g in guides
    )
    return (f'<section class="field-notes"><h2>{tips}</h2>'
            f'<p><a href="/{lang}/guides/">{blog}</a></p><ul>{entries}</ul></section>'
            f'<section class="family-faq"><h2>{faq}</h2>{faq_groups(lang)}</section>')

ecosystem_copy = json.loads((source / 'ecosystem-copy.json').read_text())

def ecosystem_links(lang):
    product, projects, *_ = ecosystem_copy[lang]
    return (f'<a href="https://brainmode.dyskids.app/" rel="noreferrer">{html.escape(product)}</a>'
            f'<a href="/ecosystem/" lang="en">{html.escape(projects)}</a>')

all_languages_labels = {
    'en': 'Dys Kids in all languages', 'fr': 'Dys Kids dans toutes les langues',
    'nl': 'Dys Kids in alle talen', 'de': 'Dys Kids in allen Sprachen', 'es': 'Dys Kids en todos los idiomas',
}

def all_languages_link(lang):
    return f'<a href="/">{all_languages_labels[lang]}</a>'

def ecosystem_context(lang):
    _, _, _, heading, before, anchor, after = ecosystem_copy[lang]
    return (f'<aside class="related-project"><h2>{html.escape(heading)}</h2>'
            f'<p>{html.escape(before)}<a href="https://brainmode.dyskids.app/" rel="noreferrer">'
            f'{html.escape(anchor)}</a>{html.escape(after)}</p></aside>')

def resource_links(lang):
    copy = install_copy[lang]
    return (f'<div class="resource-links"><a href="/{lang}/guides/">{copy[10]}</a>'
            f'<a href="/{lang}/faq/">{family[lang][2]}</a><a href="/{lang}/install/">{copy[0]}</a>'
            + f'<a href="/{lang}/reading-workshop/">{learning_content[lang]["ui"]["reading"]}</a><a href="/{lang}/number-workshop/">{learning_content[lang]["ui"]["numbers"]}</a>' + ecosystem_links(lang) + '</div>')

learning_content = json.loads((source / 'learning-content.json').read_text())

def learning_start(lang, links=False):
    ui = learning_content[lang]['ui']
    def destination(route):
        return f'href="/{lang}/#{route}"' if links else f'data-go="{route}"'
    tag = 'a' if links else 'button'
    rows = ''.join(f'<{tag} {destination(route)}>{html.escape(ui[label])}<small>{html.escape(ui[desc])}</small></{tag}>'
                   for route, label, desc in [('readinglab', 'reading', 'readLink'), ('numberlab', 'numbers', 'numLink')])
    return (f'<section class="learning-start"><h2>{html.escape(ui["newWorkshops"])}</h2><div class="actions">{rows}</div>'
            + f'<{tag} {destination("resources")}>{html.escape(ui["resources"])}</{tag}></section>')

for lang in languages:
    directory = out / lang
    directory.mkdir(exist_ok=True)
    links = ' '.join(
        f'<a href="/{code}/" lang="{code}" hreflang="{code}"'
        + (' aria-current="true"' if code == lang else '')
        + f'>{label}</a>' for code, label in languages.items()
    )
    page = localize_html(markup, lang).replace('__LANGUAGES__', '<div class="languages">' + links + '</div>')
    ui = learning_content[lang]['ui']
    page = page.replace('__LEARNING_START__', learning_start(lang))
    page = page.replace('__LEARNING_NAV__', ''.join(f'<button data-go="{route}">{html.escape(ui[label])}</button>' for route, label in [('readinglab', 'reading'), ('numberlab', 'numbers'), ('resources', 'resources')]))
    page = page.replace('__LEARNING_PRIVACY__', '<p class="learning-privacy">' + html.escape(ui['recordInfo']) + '</p>')
    (directory / 'learning-data.js').write_text('const learningContent = ' + json.dumps(learning_content[lang], ensure_ascii=False).replace('<', '\\u003c') + ';\n')
    page = page.replace('__ECOSYSTEM_FOOTER__', '<div class="resource-links">' + f'<a href="/{lang}/reading-workshop/">{learning_content[lang]["ui"]["reading"]}</a><a href="/{lang}/number-workshop/">{learning_content[lang]["ui"]["numbers"]}</a>' + ecosystem_links(lang) + all_languages_link(lang) + '</div>')
    page = page.replace('<button id="roomy"', resource_links(lang) + '<button id="roomy"', 1)
    page = page.replace('href="/manifest.webmanifest"', f'href="/{lang}/manifest.webmanifest"')
    page = page.replace('</template>', '<details class="family-resources"><summary>' + translate('For families and teachers', lang) + '</summary>' + field_notes(lang) + '</details></template>', 1)
    hero_install = f'<a class="front-get" href="/{lang}/install/">{install_copy[lang][0]}</a>'
    page = page.replace('data-go="homework">' + translate('Help me with this homework', lang) + '</button>',
                        'data-go="homework">' + translate('Help me with this homework', lang) + '</button> ' + hero_install, 1)
    home = re.search(r'<template id="home">([\s\S]*?)</template>', page)[1]
    home = re.sub(r'<h2 class="page-title" data-page-title>(.*?)</h2>', r'<h1>\1</h1>', home, count=1)
    page = page.replace('<main id="app" tabindex="-1"></main>', '<main id="app" tabindex="-1">' + home + '</main>')
    title = re.search(r'<title>(.*?)</title>', page)[1]
    page = page.replace('</title>', '</title>\n' + metadata(f'/{lang}/', title, descriptions[lang]), 1)
    (directory / 'index.html').write_text(page)
    for name in ('app.js', 'math.js', 'homework.js', 'coach.js'):
        script = (source / name).read_text().replace('DIS KIDS', 'Dys Kids')
        (directory / name).write_text(localize_script(script, name, lang))

ocr_languages = [code for code in ('eng', 'fra', 'nld', 'deu', 'spa')
                 if (out / 'ocr' / f'{code}.traineddata.gz').is_file()]
(out / 'ocr-models.js').write_text('const ocrModels = ' + json.dumps(ocr_languages) + ';\n')
for lang in languages:
    entry = out / lang / 'index.html'
    entry.write_text(entry.read_text().replace('<script src="coach.js">', '<script src="/ocr-models.js"></script>\n<script src="coach.js">'))

(out / 'index.html').write_text('''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="msvalidate.01" content="5362FF5C002484ACBDACAEB45CE456C3">
<title>Dys Kids | Homework help for kids with dyslexia</title>__ROOT_META__<link rel="stylesheet" href="/styles.css"><link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/icon-180.png"></head><body class="front"><a class="skip" href="#welcome">Skip to main content</a>
<header class="front-header">__WORDMARK__<nav class="languages" aria-label="Navigation"><a href="/en/guides/">Blog</a><a href="/en/install/">Get the web app</a><a href="/en/faq/">FAQ</a><a href="/en/#about">For parents</a><a href="/en/" lang="en">English</a><a href="/fr/" lang="fr">Français</a><a href="/nl/" lang="nl">Nederlands</a><a href="/de/guides/" lang="de">Deutsch · Guides</a><a href="/es/guides/" lang="es">Español · Guías</a></nav></header>
<main id="welcome" tabindex="-1"><section class="clubhouse" aria-labelledby="clubhouse-title"><div class="clubhouse-heading"><h1 id="clubhouse-title">A little help.<br>A big “I can.”</h1><p>Reading, homework and maths support for kids with dyslexia. One small step at a time.</p></div><div class="companion"><img src="/dys-kids-mascot.png" alt="A friendly fox waves beside a school notebook." width="720" height="720" fetchpriority="high"><p>Your pace. Your way.</p></div><div class="clubhouse-choices"><h2>What would help today?</h2><div class="activity-choices"><a class="activity-choice activity-read" href="/en/#school"><svg class="activity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5c3-1 5 0 8 2 3-2 5-3 8-2v14c-3-1-5 0-8 2-3-2-5-3-8-2z"/><path d="M12 7v14"/></svg><span><strong>Listen to my text</strong><span>Paste school text and hear it a little at a time.</span></span></a><a class="activity-choice activity-homework" href="/en/#homework"><svg class="activity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 11h6M9 15h6"/></svg><span><strong>Homework help</strong><span>One small step at a time.</span></span></a><a class="activity-choice activity-math" href="/en/#math"><svg class="activity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 8h4M9 6v4M15 8h3M7 15l4 4m0-4-4 4M15 15h3m-3 3h3"/></svg><span><strong>Math practice</strong><span>See the steps. Work at your own pace.</span></span></a><a class="activity-choice activity-play" href="/en/#quest"><svg class="activity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 8 7 4-7 4z"/><circle cx="12" cy="12" r="10"/></svg><span><strong>Play a number game</strong><span>No timer, just your pace.</span></span></a></div><p class="chooser-note">Free to use. No account needed.</p></div></section>
__ROOT_LEARNING_START__<section class="welcome-demo" aria-labelledby="sample-title"><div><h2 id="sample-title">Big question?<br>Start with one small step.</h2><p>Try an example together. A hint helps your child find a way forward.</p><a class="text-link" href="/en/#homework">Try homework help</a></div><div class="sample-work"><p class="sample-question">You have <strong>16 books</strong>. A friend brings <strong>7 more</strong>. How many now?</p><details><summary>Show me one step</summary><p>Split 7 into 4 and 3. Add 4 to reach 20. Now add the last 3 books.</p><div class="sample-sum" aria-label="16 plus 4 equals 20. Then add 3."><span>16</span><span>+ 4</span><strong>20</strong><span>+ 3</span></div><a href="/en/#homework">Try your own question</a></details></div></section>
<section class="parent-welcome"><div><h2>A little less stuck.<br>A little more together.</h2><p>For parents and teachers: start with what your child needs today. Let them choose to listen, break a task into steps, or explore numbers.</p><div class="front-actions"><a class="primary start-link" href="/en/#about">For parents and teachers</a><a class="text-link" href="/en/faq/">How DysKids works</a></div></div><ul><li><strong>Space to try</strong><span>No countdowns or pressure to keep a streak.</span></li><li><strong>Practical support</strong><span>Read-aloud, checklists and visual maths tools.</span></li><li><strong>Clear expectations</strong><span>A support tool alongside teaching. No diagnosis or treatment.</span></li></ul></section>
__NOTES__<section class="take-along"><div><h2>A little help, ready when you are.</h2><p>Add DysKids to your phone or tablet.</p></div><a class="primary start-link" href="/en/install/">Install the free web app</a></section></main>
<footer class="creator"><div class="resource-links"><a href="https://brainmode.dyskids.app/" rel="noreferrer">BrainMode reading preferences</a><a href="/ecosystem/">Our projects</a></div><a href="/en/reading-workshop/">Reading workshop</a> · <a href="/en/number-workshop/">Number workshop</a> · <a href="/en/faq/">Family and privacy information</a> · <a href="mailto:hello@dyskids.app">hello@dyskids.app</a><p>Created and owned by Said Amghar. © 2026 Said Amghar. All rights reserved.</p></footer><script src="/install.js"></script></body></html>
'''.replace('__ROOT_LEARNING_START__', learning_start('en', links=True)).replace('__NOTES__', field_notes('en')).replace('__WORDMARK__', wordmark).replace('__ROOT_META__', metadata('/', 'Dys Kids | Homework help for kids with dyslexia', descriptions['en'])))
if extra_locales:
    root_page = out / 'index.html'
    root_page.write_text(root_page.read_text().replace('href="/de/guides/" lang="de">Deutsch · Guides', 'href="/de/" lang="de">Deutsch').replace('href="/es/guides/" lang="es">Español · Guías', 'href="/es/" lang="es">Español'))
root_page = out / 'index.html'
root_html = root_page.read_text()
root_html = re.sub(r'(<a href="/en/" lang="en">English</a>.*?)(</nav>)',
                   r'<details class="language-menu"><summary>Language</summary><div>\1</div></details>\2', root_html)
root_page.write_text(root_html)
guide_paths = []
guide_labels = {
    'de': ('Hausaufgabenblog', 'Lese- und Rechentipps für Kinder mit Lese-Rechtschreib-Schwierigkeiten.', 'Zurück zum Blog', 'Quelle', 'Weitere Beiträge', 'Zum Hausaufgabenblog'),
    'es': ('Blog de los deberes', 'Ideas de lectura y matemáticas para niños y niñas con dislexia.', 'Volver al blog', 'Fuente', 'Más artículos', 'Ir al blog'),
    'en': ('Homework guides', 'Reading and math routines you can try with a real homework question.', 'Back to homework guides', 'Source', 'Related guides', 'Open Dys Kids'),
    'fr': ('Guides pour les devoirs', 'Des méthodes de lecture et de maths à essayer sur un vrai devoir.', 'Retour aux guides', 'Source', 'Autres guides', 'Ouvrir Dys Kids'),
    'nl': ('Huiswerkgidsen', 'Lees- en rekenroutines voor een echte huiswerkopgave.', 'Terug naar de gidsen', 'Bron', 'Meer gidsen', 'Open Dys Kids'),
}

def write_guide_page(lang, suffix, title, description, contents, faq=None, page_title=None):
    path = f'/{lang}/{suffix}'
    guide_paths.append(path)
    file = out / path.strip('/') / 'index.html'
    file.parent.mkdir(parents=True, exist_ok=True)
    label = guide_labels[lang][5]
    home_url = f'/{lang}/' if lang in languages else f'/{lang}/guides/'
    resources = (resource_links(lang) if lang in languages else
                 f'<a href="/{lang}/faq/">{family[lang][2]}</a>')
    manifest = f'/{lang}/manifest.webmanifest' if lang in languages else '/manifest.webmanifest'
    editions = languages if suffix == 'install/' else reading_languages
    links = ' '.join(
        f'<a href="/{code}/{suffix}" lang="{code}" hreflang="{code}"'
        + (' aria-current="true"' if code == lang else '')
        + f'>{name}</a>' for code, name in editions.items()
    )
    skip = html.escape(translate('Skip to main content', lang))
    credit = html.escape(translate('Created and owned by Said Amghar. © 2026 Said Amghar. All rights reserved.', lang))
    if lang in ('de', 'es'):
        skip, credit = {
            'de': ('Zum Inhalt', 'Erstellt von und im Eigentum von Said Amghar. © 2026 Said Amghar. Alle Rechte vorbehalten.'),
            'es': ('Saltar al contenido', 'Creado por y propiedad de Said Amghar. © 2026 Said Amghar. Todos los derechos reservados.')
        }[lang]
    practice_style = ('<link rel="stylesheet" href="/instruction-practice.css">'
                      if 'id="practice-sheet"' in contents else '')
    if 'class="skill-page"' in contents:
        practice_style += '<link rel="stylesheet" href="/skill-pages.css"><script defer src="/print-sheet.js"></script>'
    document_title = page_title or title + ' | Dys Kids'
    heading = html.escape(document_title)
    file.write_text(f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{heading}</title>{metadata(path, document_title, description, suffix, faq)}{practice_style}
<link rel="stylesheet" href="/styles.css"><link rel="manifest" href="{manifest}"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="icon" href="/icon-32.png" sizes="32x32"><script defer src="/install.js"></script></head>
<body><a class="skip" href="#guide">{skip}</a>
<header><nav><a class="brand" href="{home_url}">{wordmark}</a><div class="languages">{links}</div><div class="resource-links">{ecosystem_links(lang)}</div></nav></header>
<main id="guide" tabindex="-1" class="guide">{contents}</main>
<footer class="creator">{resources}<a href="{home_url}">{label}</a> · {all_languages_link(lang)} · <a href="mailto:hello@dyskids.app">hello@dyskids.app</a><p>{credit}</p></footer></body></html>
""")

def guide_links(lang, entries):
    return '<ul>' + ''.join(
        f'<li><a href="/{lang}/guides/{entry["slug"]}/">{html.escape(entry[lang][0])}</a>'
        f'<p>{html.escape(entry[lang][1])}</p></li>' for entry in entries
    ) + '</ul>'

for lang in languages:
    title, description, button, installed, *platforms = install_copy[lang]
    dismissed = platforms.pop()
    instructions = ''.join(
        f'<details class="install-option"><summary>{platforms[i]}</summary><p>{platforms[i+1]}</p></details>'
        for i in (0, 2, 4)
    )
    feature_note = {
        'en': ('Languages and features', 'The app and word practice are in English, French, and Dutch. German and Spanish have guides and FAQs only. Photo scanning supports printed text in all five languages; choose the photo language before scanning. It needs internet to load its language model. Read-aloud depends on an on-device voice.'),
        'fr': ('Langues et fonctionnalités', 'L’application et les jeux de mots sont en anglais, français et néerlandais. En allemand et espagnol, seuls les guides et les questions fréquentes sont disponibles. La lecture de photos prend en charge les textes imprimés dans les cinq langues : choisis la langue avant de scanner. Internet est nécessaire pour charger le modèle. La lecture à voix haute dépend des voix sur l’appareil.'),
        'nl': ('Talen en functies', 'De app en woordoefeningen zijn in het Engels, Frans en Nederlands. In het Duits en Spaans zijn er alleen gidsen en veelgestelde vragen. Foto’s van gedrukte tekst scannen kan in alle vijf talen: kies eerst de taal van de foto. Internet is nodig om het taalmodel te laden. Voorlezen hangt af van een stem op het apparaat.')
    }.get(lang, ('', ''))
    if extra_locales:
        feature_note = {
            'en': ('Languages and features', 'The app and printed-text photo scanning are available in English, French, Dutch, German and Spanish. Choose the photo language before scanning. Internet is needed to load its language model. Read-aloud depends on a compatible on-device voice.'),
            'fr': ('Langues et fonctionnalités', 'L’application et la lecture de photos de texte imprimé sont disponibles en anglais, français, néerlandais, allemand et espagnol. Choisis la langue de la photo avant de scanner. Internet est nécessaire pour charger le modèle. La lecture à voix haute dépend des voix sur l’appareil.'),
            'nl': ('Talen en functies', 'De app en het scannen van gedrukte tekst zijn beschikbaar in het Engels, Frans, Nederlands, Duits en Spaans. Kies de taal van de foto vóór het scannen. Internet is nodig om het taalmodel te laden. Voorlezen hangt af van een stem op het apparaat.'),
            'de': ('Sprachen und Funktionen', 'Die App und das Lesen von gedrucktem Text auf Fotos sind auf Englisch, Französisch, Niederländisch, Deutsch und Spanisch verfügbar. Wähle vor dem Scannen die Sprache des Fotos. Zum Laden des Sprachmodells ist Internet nötig. Die Vorlesefunktion benötigt eine passende Stimme auf dem Gerät.'),
            'es': ('Idiomas y funciones', 'La aplicación y el escaneo de texto impreso están disponibles en inglés, francés, neerlandés, alemán y español. Elige el idioma de la foto antes de escanear. Se necesita internet para cargar el modelo de idioma. La lectura en voz alta depende de una voz compatible en el dispositivo.')
        }[lang]
    install_body = (f'<h1 id="install-heading" tabindex="-1">{title}</h1><p>{description}</p>'
                    f'<button class="primary" type="button" data-install hidden>{button}</button>'
                    f'<p role="status" data-installed hidden>{installed}</p>'
                    f'<p role="status" data-install-dismissed tabindex="-1" hidden>{dismissed}</p>{instructions}'
                    f'<section><h2>{html.escape(feature_note[0])}</h2><p>{html.escape(feature_note[1])}</p></section>'
                    f'<section><h2>{guide_labels[lang][0]}</h2>{guide_links(lang, guides)}</section>'
                    f'<p><a href="/{lang}/">{guide_labels[lang][5]}</a></p>')
    write_guide_page(lang, 'install/', title, description, install_body)
guide_index_descriptions = {
 'en': 'Free reading and math routines for children with dyslexia. Try each short guide with a real homework question, on paper or in the Dys Kids web app.',
 'fr': 'Des méthodes gratuites de lecture et de maths pour les enfants dyslexiques. Essayez chaque guide court sur un vrai devoir, sur papier ou dans l’app Dys Kids.',
 'nl': 'Gratis lees- en rekenroutines voor kinderen met dyslexie. Probeer elke korte gids met een echte huiswerkopgave, op papier of in de webapp van Dys Kids.',
 'de': 'Kostenlose Lese- und Rechentipps für Kinder mit Legasthenie. Probiere jede kurze Anleitung mit einer echten Hausaufgabe aus, auf Papier oder in der App.',
 'es': 'Ideas gratuitas de lectura y matemáticas para niños con dislexia. Prueba cada guía corta con unos deberes reales, en papel o en la aplicación web de Dys Kids.'
}
faq_descriptions = {
 'en': 'Answers for children and parents about Dys Kids homework help, reading and maths tools, photo questions, installation and privacy.',
 'fr': 'Réponses pour les enfants et les parents sur les devoirs, la lecture, le calcul, les photos, l’installation et la confidentialité.',
 'nl': 'Antwoorden voor kinderen en ouders over huiswerkhulp, lezen, rekenen, foto-opgaven, de webapp installeren en privacy bij Dys Kids.',
 'de': 'Antworten für Kinder und Eltern zu Hausaufgabenhilfe, Lesen, Rechnen, Fotoaufgaben, Installation und Datenschutz bei Dys Kids.',
 'es': 'Respuestas para niños y familias sobre deberes, lectura, matemáticas, fotos de preguntas, instalación y privacidad en Dys Kids.'
}
for lang, (_, intro, back, source_label, related, _) in guide_labels.items():
    heading, _, faq = family[lang][:3]
    faq_body = (f'<h1>{faq}</h1>' + faq_groups(lang).replace('<h3>', '<h2>').replace('</h3>', '</h2>')
                + f'<section><h2>{guide_labels[lang][0]}</h2>{guide_links(lang, guides)}</section>')
    questions = [(family[lang][i], family[lang][i + 1]) for i in (5, 7, 9, 11, 14, 16)]
    write_guide_page(lang, 'faq/', faq, faq_descriptions[lang], faq_body, questions)
    index = f'<h1>{heading}</h1><p>{intro}</p>' + guide_links(lang, guides)
    write_guide_page(lang, 'guides/', heading, guide_index_descriptions[lang], index)
    for guide in guides:
        title, description, summary, section, steps, example, *actions = guide[lang]
        activity = (f'<a class="primary start-link" href="/{lang}/#{guide["route"]}">{html.escape(actions[0])}</a>'
                    if actions else '')
        reference, url = guide['source']
        steps_html = '<ol>' + ''.join(f'<li>{html.escape(step)}</li>' for step in steps) + '</ol>'
        if guide.get('checklist'):
            steps_html = '<ul class="practice-list">' + ''.join(
                f'<li><label><input type="checkbox"> {html.escape(step)}</label></li>' for step in steps
            ) + '</ul>'
        body = (
            f'<p><a href="/{lang}/guides/">{back}</a></p><article>'
            f'<h1>{html.escape(title)}</h1><p>{html.escape(summary)}</p>'
            f'<h2>{html.escape(section)}</h2>{steps_html}<p>{html.escape(example)}</p>'
            f'{activity}'
            + ((source / 'instruction-practice.en.html').read_text()
               if lang == 'en' and guide['slug'] == 'one-instruction-at-a-time' else '')
            + ''.join(f'<h2>{html.escape(head)}</h2><p>{html.escape(text)}</p>' for head, text in guide.get('more', {}).get(lang, []))
            + f'<p>{source_label} · <a href="{html.escape(url, quote=True)}" rel="noreferrer">{html.escape(reference)}</a></p>'
            f'</article>' + (ecosystem_context(lang) if guide['slug'] == 'main-idea' else '')
            + f'<h2>{related}</h2>' + guide_links(lang, [entry for entry in guides if entry is not guide])
        )
        if lang == 'en' and guide['slug'] == 'one-instruction-at-a-time':
            # This English editorial copy preserves the generated activity and worksheet.
            original_activity = (
                f'<section class="instruction-practice"><h2>{html.escape(section)}</h2>'
                f'<p>{html.escape(summary)}</p>{steps_html}<p>{html.escape(example)}</p>{activity}</section>'
            )
            article_copy = (source / 'instruction-guide.en.html').read_text()
            article_copy = article_copy.replace('__ORIGINAL_ACTIVITY__', original_activity)
            article_copy = article_copy.replace('__PRACTICE_SHEET__', (source / 'instruction-practice.en.html').read_text())
            body = (f'<p><a href="/{lang}/guides/">{back}</a></p>' + article_copy
                    + f'<h2>{related}</h2>' + guide_links(lang, [entry for entry in guides if entry is not guide]))
        write_guide_page(lang, f'guides/{guide["slug"]}/', title, guide['meta'][lang], body,
                         page_title=guide.get('page_title', {}).get(lang))

ecosystem_title = 'DysKids and BrainMode | Projects by Said Amghar'
ecosystem_description = 'Explore DysKids homework tools and BrainMode website reading preferences: two separate projects created and owned by Said Amghar.'
ecosystem_meta = re.sub(r'<link rel="alternate"[^>]+>\n?', '', metadata('/ecosystem/', ecosystem_title, ecosystem_description))
ecosystem_page = (source / 'ecosystem.html').read_text().replace('__ECOSYSTEM_METADATA__', ecosystem_meta).replace('__STYLE_ASSET__', 'styles.css')
(out / 'ecosystem').mkdir(exist_ok=True)
(out / 'ecosystem/index.html').write_text(ecosystem_page)
guide_paths.append('/ecosystem/')
copyfile(source / 'ecosystem.css', out / 'ecosystem.css')

skill_namespace = {}
exec((source / 'skill-pages.py').read_text(), skill_namespace)
skill_namespace['build_skill_pages'](write_guide_page, languages)
for filename in ('skill-pages.css', 'print-sheet.js'):
    copyfile(source / filename, out / filename)

(out / 'robots.txt').write_text('User-agent: *\nDisallow:\n' + (f'Sitemap: {origin}/sitemap.xml\n' if origin else ''))
indexnow_key = (source / 'indexnow-key.txt').read_text().strip()
if not re.fullmatch(r'[A-Za-z0-9-]{8,128}', indexnow_key):
    raise ValueError('Invalid IndexNow ownership key')
(out / f'{indexnow_key}.txt').write_text(indexnow_key)
if origin:
    urls = ['/', *(f'/{code}/' for code in languages), *guide_paths]
    entries = ''.join(f'<url><loc>{origin}{url}</loc></url>' for url in urls)
    (out / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>')
else:
    (out / 'sitemap.xml').unlink(missing_ok=True)
style_content = (source / 'styles.css').read_text() + '\n' + (source / 'clubhouse.css').read_text() + '\n' + (source / 'learning.css').read_text() + '''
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
'''
style_asset = 'styles-' + hashlib.sha256(style_content.encode('utf-8')).hexdigest()[:12] + '.css'
# Keep earlier content-hashed CSS: cached HTML may still reference it.
(out / 'styles.css').write_text(style_content)
(out / style_asset).write_text(style_content)
creator_profile = 'https://www.linkedin.com/in/amghar-said-67a95a22/'
script_policy = ('<meta http-equiv="Content-Security-Policy" content="script-src \'self\' \'wasm-unsafe-eval\'; '
                 'worker-src \'self\' blob:; object-src \'none\'; base-uri \'none\'">')
for page in out.rglob('*.html'):
    page.write_text(page.read_text().replace('href="/styles.css"', f'href="/{style_asset}"'))
for page in out.rglob('*.html'):
    content = page.read_text()
    for stem, (width, height) in image_sizes.items():
        content = content.replace('/' + stem + '.png', '/' + stem + '.webp')
        pattern = r'(<img[^>]+src="/' + re.escape(stem) + r'\.webp"[^>]*?)width="[0-9]+" height="[0-9]+"'
        content = re.sub(pattern, lambda m: m[1] + f'width="{width}" height="{height}"', content)
    content = content.replace('class="learning-friends"', 'class="learning-friends" loading="lazy" decoding="async"')
    content = content.replace('class="mascot-home"', 'class="mascot-home" decoding="async"')
    # The host ignores _headers, so the script rule also ships in each page. It allows only our own
    # script files (no inline scripts), which keeps scripts the host injects into the page from running.
    if 'http-equiv="Content-Security-Policy"' not in content:
        content = content.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + script_policy, 1)
    # The creator's name in each footer credit links to his LinkedIn profile.
    content = re.sub(r'(<footer class="creator">.*?<p>)([^<]*?)Said Amghar',
                     lambda m: m[1] + m[2] + f'<a href="{creator_profile}" rel="me noreferrer">Said Amghar</a>',
                     content, count=1, flags=re.S)
    page.write_text(content)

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
copyfile(source / 'instruction-practice.css', out / 'instruction-practice.css')
copyfile(source / 'learning.js', out / 'learning.js')
for filename in ('reading-settings.css', 'reading-settings.js', 'word-highlight.css', 'word-highlight.js'):
    copyfile(source / filename, out / filename)
assets = ['/learning.js', *(f'/{code}/learning-data.js' for code in languages), '/', '/dys-kids-logo.webp', '/dys-kids-mascot.webp', '/dys-kids-friends.webp', '/ocr-models.js', '/styles.css', f'/{style_asset}', '/install.js', '/manifest.webmanifest', '/icon-32.png', '/icon-180.png', '/icon-192.png', '/icon-512.png']
for lang in languages:
    assets.extend([f'/{lang}/', f'/{lang}/manifest.webmanifest', *(f'/{lang}/{name}' for name in ('app.js', 'math.js', 'homework.js', 'coach.js'))])
assets.extend(guide_paths)
assets.extend(['/skill-pages.css', '/print-sheet.js'])
assets.append('/instruction-practice.css')
assets.append('/ecosystem.css')
assets.extend(['/reading-settings.css', '/reading-settings.js', '/word-highlight.css', '/word-highlight.js'])
# Cache compact artwork for offline use. Large screens can request the original.
responsive_assets = []
image_options = {}
for stem, width, sizes in [
    ('dys-kids-mascot', 192, '(max-width: 650px) 64px, clamp(160px, 24vw, 304px)'),
    ('dys-kids-logo', 240, '(max-width: 650px) 120px, 160px'),
]:
    with Image.open(out / f'{stem}.webp') as original:
        small = original.copy()
        small.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
        variant = f'{stem}-{width}.webp'
        small.save(out / variant, 'WEBP', quality=84, method=6)
        responsive_assets.append('/' + variant)
        image_options[stem] = (f'srcset="/{variant} {small.width}w, /{stem}.webp {original.width}w" '
                               f'sizes="{sizes}" decoding="async"')

for entry in [out / 'index.html', *(out / lang / 'index.html' for lang in languages)]:
    document = entry.read_text()
    for stem, options in image_options.items():
        src = f'src="/{stem}.webp"'
        document = document.replace(src, src + ' ' + options)
    # Classic deferred scripts preserve dependency order.
    entry.write_text(document.replace('<script src=', '<script defer src='))
assets.extend(responsive_assets)
# Every page loads the reading settings first and without defer, so saved choices apply before drawing.
# Word highlighting loads with them, before the app scripts that use it.
# This runs after the step above that adds defer to the other scripts.
reading_settings = ('\n<link rel="stylesheet" href="/reading-settings.css">\n'
                    '<script src="/reading-settings.js"></script>\n'
                    '<link rel="stylesheet" href="/word-highlight.css">\n'
                    '<script src="/word-highlight.js"></script>\n')
for page in out.rglob('*.html'):
    content, added = re.subn(r'<meta name="viewport"[^>]*>', lambda m: m[0] + reading_settings, page.read_text(), count=1)
    if not added:
        raise ValueError(f'{page}: no viewport tag, so the reading settings cannot be added')
    page.write_text(content)
digest = hashlib.sha256()
for url in assets:
    path = out / url.lstrip('/')
    digest.update((path / 'index.html' if url.endswith('/') else path).read_bytes())
worker = (source / 'service-worker.js').read_text()
digest.update(worker.encode())
cache = 'dys-kids-' + digest.hexdigest()[:12]
(out / 'sw.js').write_text(f"const cacheName = {json.dumps(cache)};\nconst assets = {json.dumps(assets)};\n" + worker)
