"""Read-only audit of built HTML, local links/assets, metadata and source preservation."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1=0; self.lang=None; self.canonical=[]; self.robots=[]; self.links=[]; self.assets=[]; self.ids=set(); self.redirect=False; self.title=False; self.title_text=''; self.description=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='html': self.lang=a.get('lang')
        if tag=='h1': self.h1+=1
        if tag=='title': self.title=True
        if a.get('id'): self.ids.add(a['id'])
        if tag=='meta':
            if a.get('http-equiv','').lower()=='refresh': self.redirect=True
            if a.get('name')=='robots': self.robots.append(a.get('content',''))
            if a.get('name')=='description': self.description.append(a.get('content',''))
        if tag=='link' and a.get('rel')=='canonical': self.canonical.append(a.get('href',''))
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag in ['img','script','source'] and a.get('src'): self.assets.append(a['src'])
        if tag=='link' and a.get('rel') in ['stylesheet','preload','icon','apple-touch-icon','manifest']: self.assets.append(a.get('href',''))
        if tag in ['img','source'] and a.get('srcset'): self.assets.extend(item.strip().split(' ')[0] for item in a['srcset'].split(','))
    def handle_endtag(self,tag):
        if tag=='title': self.title=False
    def handle_data(self,data):
        if self.title:self.title_text+=data

def route_for(path):
    name=path.relative_to(DIST).as_posix()
    return '/' + name[:-10].rstrip('/') if name.endswith('index.html') else '/' + name

def resolve(path):
    target=DIST/unquote(path.lstrip('/'))
    if target.is_file(): return target
    target=target/'index.html'
    return target if target.is_file() else None

pages={}; issues=[]; korean=[]; emails=set(); refs=set(); asset_refs=set(); titles={}; verification_files=[]
for path in sorted(DIST.rglob('*.html')):
    html=path.read_text();page=Page();page.feed(html);route=route_for(path);pages[route]=(path,page)
    emails.update(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',html))
    if re.fullmatch(r'/naver[0-9a-f]+\.html',route) and html.strip().startswith('naver-site-verification:'):
        verification_files.append(route);continue
    if page.redirect:continue
    if page.h1!=1:issues.append({'route':route,'issue':'h1-count','count':page.h1})
    if len(page.description)!=1 or not page.description[0]:issues.append({'route':route,'issue':'description'})
    if len(page.canonical)!=1 or not page.canonical[0].startswith('https://paradisetravels.lk/'):issues.append({'route':route,'issue':'canonical'})
    if not any('noindex' in directive for directive in page.robots):issues.append({'route':route,'issue':'missing-local-noindex'})
    if not page.title_text:issues.append({'route':route,'issue':'missing-title'})
    if page.title_text in titles:issues.append({'route':route,'issue':'duplicate-title','other':titles[page.title_text]})
    titles[page.title_text]=route
    if route=='/ko' or route.startswith('/ko/'):
        korean.append(route)
        if page.lang!='ko':issues.append({'route':route,'issue':'korean-lang'})
    for href in page.links:
        url=urlsplit(urljoin('https://paradisetravels.lk'+route,href))
        if url.scheme not in ['http','https'] or url.netloc!='paradisetravels.lk':continue
        refs.add((url.path,url.fragment))
    for href in page.assets:
        url=urlsplit(urljoin('https://paradisetravels.lk'+route,href))
        if url.scheme in ['http','https'] and url.netloc=='paradisetravels.lk':asset_refs.add(url.path)
for path,fragment in sorted(refs):
    file=resolve(path)
    if not file:issues.append({'path':path,'issue':'missing-internal-target'});continue
    if fragment and file.suffix=='.html':
        p=Page();p.feed(file.read_text())
        if unquote(fragment) not in p.ids:issues.append({'path':path,'fragment':fragment,'issue':'missing-anchor'})
for path in sorted(asset_refs):
    if not resolve(path):issues.append({'path':path,'issue':'missing-asset'})
manifest=json.loads((ROOT/'docs/qa/phase-3-approved-inventory.json').read_text())
changed=[item['path'] for item in manifest['files'] if not (ROOT/item['path']).is_file() or hashlib.sha256((ROOT/item['path']).read_bytes()).hexdigest()!=item['sha256']]
prior=json.loads((ROOT/'docs/qa/phase-3-built-pages-before.json').read_text())
audit_only_changes=[name for name in changed if name == 'tests/upgrade.spec.ts']
runtime_changes=[name for name in changed if name not in audit_only_changes]
html_changed=[item['file'] for item in prior if not (DIST/item['file']).is_file() or hashlib.sha256((DIST/item['file']).read_bytes()).hexdigest()!=item['sha256']]
report={'htmlFiles':len(pages),'contentPages':sum(not p.redirect for _,p in pages.values())-len(verification_files), 'verificationFiles':verification_files,'redirectPages':sum(p.redirect for _,p in pages.values()),'koreanPages':korean,'internalTargetsAndAnchors':len(refs),'assetPaths':len(asset_refs),'publicEmails':sorted(emails),'issues':issues,'approvedSourceFilesChanged':changed,'auditOnlyChanges':audit_only_changes,'approvedRuntimeFilesChanged':runtime_changes,'builtHtmlFilesChanged':html_changed,'robotsBlockAll':'Disallow: /' in (DIST/'robots.txt').read_text()}
(ROOT/'docs/qa/phase-3-static-audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='koreanPages'},indent=2))
if issues or runtime_changes or html_changed:raise SystemExit(1)
