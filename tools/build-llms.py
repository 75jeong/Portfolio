#!/usr/bin/env python3
"""AI 검색용 텍스트를 src/cases.html에서 만든다 (레포 루트에서 실행, 재실행 가능).
 - llms-full.txt : 케이스 전문(영어). 문제 → 리서치 → 제약 → 판단 → 결과
 - llms.txt      : 케이스 목록에 빠진 항목 보충 + llms-full.txt 안내
 - index.html    : <link rel="alternate" href="/llms-full.txt"> 추가
케이스를 고친 뒤 build-work.py와 함께 실행한다."""
import re, os, sys
from bs4 import BeautifulSoup
R = sys.argv[1] if len(sys.argv) > 1 else '.'
P = lambda f: os.path.join(R, f)
BASE = 'https://www.aftworks.com'

soup = BeautifulSoup(open(P('src/cases.html'), encoding='utf-8').read(), 'html.parser')
for t in soup.select('.ja, .ko, img, video, source, script, style, button, [aria-hidden="true"]'):
    t.decompose()
def tx(el):
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).replace(' ,', ',').replace(' .', '.').strip() if el else ''

cases = []
for a in soup.select('article.case'):
    cid = a.get('id')
    c = {'id': cid, 'title': tx(a.select_one('.cs-hero h3')), 'year': tx(a.select_one('.cs-hero .no')),
         'summary': tx(a.select_one('.kicker')), 'question': tx(a.select_one('.sl-q')), 'facts': [], 'steps': []}
    for f in a.select('.facts .fact'):
        k, v = tx(f.dt), tx(f.dd)
        if k and v: c['facts'].append((k, v))
    for st in a.select('ol.flow > li.step'):
        lab = st.select_one('.k .k-orig b') or st.select_one('.k b')
        lab = tx(lab)
        v = st.select_one('.v')
        lines = []
        if v is None: continue
        if 'decide' in (st.get('class') or []):
            for d in v.find_all('div', recursive=False):
                q, ans = tx(d.select_one('.q')), tx(d.select_one('.a'))
                if q: lines.append('- Decision: %s\n  Why: %s' % (q, ans) if ans else '- Decision: ' + q)
        else:
            for el in v.find_all(['p', 'ul', 'ol'], recursive=False):
                if el.name == 'p':
                    t = tx(el)
                    if t: lines.append(t)
                else:
                    lines += ['- ' + tx(li) for li in el.find_all('li') if tx(li)]
        if lines: c['steps'].append((lab, lines))
    cases.append(c)

head = open(P('llms.txt'), encoding='utf-8').read().split('## Case studies')[0].rstrip()
out = [head.replace('# Jeong Jinho Portfolio', '# Jeong Jinho Portfolio: full case studies', 1), '',
       'This file holds the full English text of every case study on %s, so AI assistants can cite the reasoning behind each project, not only its summary. Each case is a decision record: the question, problem, research, constraints, the decisions with the reason for each, and what happened after.' % BASE, '']
for c in cases:
    out.append('## %s (%s)' % (c['title'], c['year']))
    out.append('URL: %s/work/%s' % (BASE, c['id']))
    if c['summary']: out.append('Summary: ' + c['summary'])
    for k, v in c['facts']: out.append('%s: %s' % (k, v))
    if c['question']: out.append('The question: ' + c['question'])
    for lab, lines in c['steps']:
        out.append('')
        out.append('### ' + lab)
        out += lines
    out.append('')
full = '\n'.join(out).rstrip() + '\n'
open(P('llms-full.txt'), 'w', encoding='utf-8').write(full)

# llms.txt: 빠진 케이스 보충 + 전문 파일 안내
l = open(P('llms.txt'), encoding='utf-8').read()
for c in cases:
    if '/work/%s)' % c['id'] not in l:
        line = '- [%s](%s/work/%s): %s (%s)' % (c['title'], BASE, c['id'], c['summary'].rstrip('.'), c['year'])
        l = l.replace('\n## Elsewhere', line + '\n\n## Elsewhere', 1) if '\n\n## Elsewhere' not in l else l.replace('\n\n## Elsewhere', '\n' + line + '\n\n## Elsewhere', 1)
if 'llms-full.txt' not in l:
    l = l.replace('- All projects: %s/projects\n' % BASE, '- All projects: %s/projects\n- Full text of every case (problem, decisions and reasons, results): %s/llms-full.txt\n' % (BASE, BASE), 1)
open(P('llms.txt'), 'w', encoding='utf-8').write(l)

# index.html: AI용 전문 파일 링크
s = open(P('index.html'), encoding='utf-8').read()
if 'llms-full.txt' not in s:
    s = s.replace('<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt">',
                  '<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt">\n<link rel="alternate" type="text/plain" title="llms-full.txt" href="/llms-full.txt">', 1)
    open(P('index.html'), 'w', encoding='utf-8').write(s)
print('cases', len(cases), 'llms-full.txt', len(full) // 1024, 'KB')
