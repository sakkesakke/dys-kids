"""Audit generated static SEO and local destinations without making requests.

Run: python3 tools/audit_static.py
For a partial audit checkout, pass --inventory PATH with a GitHub tree snapshot.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, urljoin
import argparse, collections, json, xml.etree.ElementTree as ET

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]; self.canon=[]; self.alts={}; self.lang=None; self.h1=0; self.description=None; self.images=[]; self.ld=False; self.buffer=''; self.jsonld=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='html': self.lang=a.get('lang')
        if tag=='h1': self.h1+=1
        if tag=='meta' and a.get('name')=='description': self.description=a.get('content')
        if tag in ('a','script','img','link'):
            ref=a.get('href') or a.get('src')
            if ref: self.refs.append(ref)
        if tag=='img': self.images.append(a)
        if tag=='link' and a.get('rel')=='canonical': self.canon.append(a.get('href'))
        if tag=='link' and a.get('hreflang'): self.alts[a['hreflang']]=a.get('href')
        if tag=='script' and a.get('type')=='application/ld+json': self.ld=True; self.buffer=''
    def handle_data(self, data):
        if self.ld: self.buffer+=data
    def handle_endtag(self, tag):
        if tag=='script' and self.ld:
            self.jsonld.append(json.loads(self.buffer)); self.ld=False

def audit(root, inventory=None):
    available=None
    if inventory:
        available={x['path'][4:] for x in json.loads(inventory.read_text())['tree'] if x['path'].startswith('app/') and x['type']=='blob'}
    pages={};issues=[]
    for f in root.rglob('*.html'):
        page=Page()
        try: page.feed(f.read_text())
        except (ValueError,TypeError) as e: issues.append(f'{f}: invalid structured data: {e}'); continue
        if len(page.canon)!=1: issues.append(f'{f}: expected one canonical'); continue
        url=page.canon[0];pages[url]=page
        if page.h1!=1: issues.append(f'{url}: expected one H1')
        if not page.lang or not page.description: issues.append(f'{url}: missing language or description')
        if not url.startswith('https://dyskids.app/'): issues.append(f'{url}: unexpected canonical origin')
        if not page.jsonld: issues.append(f'{url}: missing structured data')
        for name,count in collections.Counter(page.ids).items():
            if count>1: issues.append(f'{url}: duplicate ID {name}')
        if any('alt' not in img for img in page.images): issues.append(f'{url}: image lacks alt attribute')
    for url,page in pages.items():
        for ref in page.refs:
            parsed=urlsplit(ref)
            if parsed.scheme or parsed.netloc: continue
            dest=urlsplit(urljoin(url,ref));relative=dest.path.lstrip('/')
            if dest.path.endswith('/'):relative+='index.html'
            exists=relative in available if available is not None else (root/relative).is_file()
            if not exists: issues.append(f'{url}: missing local destination {ref}')
            desturl=urljoin(url,ref).split('#')[0]
            routes = {'readinglab': {'sounds','build','stories','fluency','meaning'}, 'numberlab': {'frames','place','line','compare','problems'}}
            route, _, activity = dest.fragment.partition('/')
            is_activity = route in routes and activity in routes[route] and desturl in pages and route in pages[desturl].ids
            if dest.fragment and desturl in pages and dest.fragment not in pages[desturl].ids and not is_activity:
                issues.append(f'{url}: missing anchor {ref}')
        # x-default home is a distinct English landing page; use its cluster role,
        # rather than assuming every English page must be the language target.
        role='x-default' if page.alts.get('x-default')==url else page.lang
        for lang,alt in page.alts.items():
            if alt not in pages:issues.append(f'{url}: missing alternate {alt}')
            elif pages[alt].alts.get(role)!=url:issues.append(f'{url}: non-reciprocal {lang} alternate')
    sitemap=[x.text for x in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    if len(sitemap)!=len(set(sitemap)):issues.append('Sitemap contains duplicate URLs')
    if set(sitemap)!=set(pages):issues.append('Sitemap and canonical HTML URL sets differ')
    return {'pages_checked':len(pages),'sitemap_urls':len(sitemap),'issues':issues,'scope':'Source checks only; not a live HTTP or accessibility conformance audit.'}

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--inventory',type=Path);args=parser.parse_args()
    report=audit(Path(__file__).resolve().parents[1]/'app',args.inventory)
    print(json.dumps(report,ensure_ascii=False,indent=2))
    raise SystemExit(bool(report['issues']))
