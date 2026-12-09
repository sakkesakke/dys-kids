"""Check the complete discoverable skill-page inventory and printable worksheets."""
from pathlib import Path
from html.parser import HTMLParser
import runpy
root=Path(__file__).resolve().parents[1]
data=runpy.run_path(str(root/'source/skill-pages.py'))
from audit_static import Page
for lang,c in data['COPY'].items():
    for index,slug in enumerate(data['SLUGS']):
        text=(root/'app'/lang/slug/'index.html').read_text()
        p=Page();p.feed(text)
        assert p.h1==1 and p.lang==lang
        assert p.canon==[f'https://dyskids.app/{lang}/{slug}/']
        assert set(p.alts)=={'x-default','en','fr','nl','de','es'}
        assert text.count('id="practice-sheet"')==1
        assert 'data-print-sheet' in text and '/print-sheet.js' in text
        assert c['titles'][index] in text
        assert f'/{lang}/#' in text
        assert 'https://ies.ed.gov/ncee/wwc/PracticeGuide/' in text
        assert '__' not in text.replace('____________________','').replace('__________','').replace('___','')
print('35 skill pages: language, canonical, hreflang, activity links, references and print sheets checked.')
