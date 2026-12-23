"""Audit the built export. Run after HUDDLE_STATIC_EXPORT=1 npm run build."""
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
import json
root=Path(__file__).resolve().parents[1]/'out'
base='https://huddle-hq.com'
class Page(HTMLParser):
 def __init__(self):
  super().__init__();self.canon=[];self.robots=[];self.links=[];self.h1=0;self.json=[];self.in_json=False;self.buffer='';self.description=[];self.title='';self.in_title=False
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href'))
  if t=='meta' and a.get('name') in ['robots','googlebot']:self.robots.append(a.get('content',''))
  if t=='meta' and a.get('name')=='description':self.description.append(a.get('content',''))
  if t=='a' and a.get('href','').startswith('/'):self.links.append(a['href'])
  if t=='h1':self.h1+=1
  if t=='title':self.in_title=True
  if t=='script' and a.get('type')=='application/ld+json':self.in_json=True;self.buffer=''
 def handle_data(self,data):
  if self.in_title:self.title+=data
  if self.in_json:self.buffer+=data
 def handle_endtag(self,t):
  if t=='title':self.in_title=False
  if t=='script' and self.in_json:self.json.append(json.loads(self.buffer));self.in_json=False
urls=[x.text for x in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert len(urls)==len(set(urls)),'Duplicate sitemap URL'
titles=set();descriptions=set()
for url in urls:
 path=url.removeprefix(base).rstrip('/');file=root/(path.lstrip('/')+'.html') if path else root/'index.html'
 assert file.exists(),f'Missing export: {url}'
 p=Page();p.feed(file.read_text())
 assert p.canon==[url],f'Canonical mismatch: {url} {p.canon}'
 assert not any('noindex' in r for r in p.robots),f'Noindex URL in sitemap: {url}'
 assert p.h1==1,f'Expected one H1: {url}, got {p.h1}'
 assert p.title and p.title not in titles,f'Missing/duplicate title: {url}'
 assert len(p.description)==1 and p.description[0] not in descriptions,f'Missing/duplicate description: {url}'
 titles.add(p.title);descriptions.add(p.description[0])
 for href in p.links:
  link=href.split('#')[0].split('?')[0].rstrip('/')
  assert not link or (root/(link.lstrip('/')+'.html')).exists() or (root/link.lstrip('/')).exists(),f'Broken internal link on {url}: {href}'
 if path.startswith('/blog/'):
  article=next(x for x in p.json if x.get('@type')=='BlogPosting')
  assert article['mainEntityOfPage']==url and article['author']['name']=='Huddle'
for path in ['review','demo','compare','compare-versions','admin','design','quote-demo']:
 p=Page();p.feed((root/(path+'.html')).read_text());assert any('noindex' in r for r in p.robots),f'Workspace indexed: {path}'
 assert base+'/'+path not in urls
ET.parse(root/'feed.xml')
robots=(root/'robots.txt').read_text();assert 'ai-input=yes' in robots and 'Disallow: /admin' in robots and base+'/sitemap.xml' in robots
assert '/blog/how-to-read-a-contract-before-signing' in (root/'llms.txt').read_text()
print(f'PASS: {len(urls)} sitemap pages; unique titles/descriptions; canonical, heading, internal links, article schema, workspace noindex, RSS and crawler directives.')
for path in ['index','chat','review','scam-checker','scan/lease','tools']:
 html=(root/(path+'.html')).read_text()
 assert 'id="assistant"' in html and 'aria-label="Message"' in html,path
 assert 'Check for scams' not in html and 'Check scam' not in html,path
 p=Page();p.feed(html)
 assert '/how-it-works' in p.links and '/scam-checker' not in p.links,path
 if path!='index': assert base+'/'+path not in urls and any('noindex' in r for r in p.robots),path
print('PASS: Chat entry, Help and legacy tool aliases.')
home=(root/'index.html').read_text()
for section in ['examples','walkthrough','faq','assistant']:
 assert 'id="'+section+'"' in home,section
assert 'By sending' in home and 'Use my key' in home
