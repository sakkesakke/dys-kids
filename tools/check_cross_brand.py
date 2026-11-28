from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.anchors=[]; self.canon=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='a': self.anchors.append(a)
        if tag=='link' and a.get('rel')=='canonical': self.canon.append(a.get('href'))
for locale in ('en','fr','nl','de','es'):
    for route in ('', 'guides/main-idea/'):
        path=root/'app'/locale/route/'index.html'
        parser=Links(); parser.feed(path.read_text())
        assert any(a.get('href')=='https://brainmode.dyskids.app/' for a in parser.anchors), path
        assert any(a.get('href')=='/ecosystem/' for a in parser.anchors), path
page=(root/'app/ecosystem/index.html').read_text()
parser=Links(); parser.feed(page)
assert parser.canon==['https://dyskids.app/ecosystem/']
assert '__ECOSYSTEM_' not in page
assert 'https://dyskids.app/ecosystem/' in (root/'app/sitemap.xml').read_text()
assert '/ecosystem/' in (root/'app/sw.js').read_text()
assert '/ecosystem.css' in (root/'app/sw.js').read_text()
for path in (root/'app').rglob('*.html'):
    text=path.read_text()
    assert '__ECOSYSTEM_' not in text, path
    assert 'brainmode-widget.js' not in text, path
print('Cross-brand URLs, standalone ecosystem canonical, build placeholders and offline assets checked.')
