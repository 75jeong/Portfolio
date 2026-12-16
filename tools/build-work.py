#!/usr/bin/env python3
"""케이스 상세 페이지(work/<id>.html)를 index.html에서 생성한다.
사용법: 레포 루트에서  python3 tools/build-work.py
케이스 본문은 src/cases.html(배포하지 않음)에 있다. 고친 뒤 다시 실행하면 상세 페이지가 갱신된다.
공통 CSS와 큰 스크립트는 assets/wk/*.<hash>.css|js 로 빼서 페이지 사이에서 캐시되게 한다."""
import re, os, sys, json, hashlib, shutil, html as H
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

def block(s, start_pat, tag):
    m = re.search(start_pat, s)
    if not m: return None, -1, -1
    d = 0
    for t in re.finditer(r'<(/?)%s\b[^>]*>' % tag, s[m.start():]):
        d += -1 if t.group(1) else 1
        if d == 0:
            return s[m.start():m.start() + t.end()], m.start(), m.start() + t.end()

head_end = src.find('</head>')
head = src[src.find('<head>') + 6:head_end]
# 홈 전용 메타 제거 (페이지별 메타로 교체)
head = re.sub(r'<title>.*?</title>', '', head, flags=re.S)
head = re.sub(r'<meta (?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*', '', head)
head = re.sub(r'<link rel="canonical"[^>]*>\s*', '', head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>', '', head, flags=re.S)
# 상세 페이지에는 로딩 화면이 없으므로 항상 바로 열린 상태로 시작한다 (스크롤 잠김 방지)
head = head.replace("r.classList.add('motion','loading')", "r.classList.add('motion','pf-direct')")
# 상세 페이지의 케이스 제목은 h1 (스타일은 h3와 같게)
head = head.replace('.meta h3', '.meta :is(h3,h1)').replace('.cs-hero h3', '.cs-hero :is(h3,h1)')
html_open = re.search(r'<html[^>]*>', src).group(0)
body = src[head_end:]
body_open = re.search(r'<body[^>]*>', body).group(0)
sprite = re.search(r'<svg width="0" height="0"[^>]*>.*?</svg>', body, re.S).group(0)
bar, _, _ = block(body, r'<div class="bar noprint"', 'div')
menu, _, _ = block(body, r'<div class="menu-modal', 'div')
# 홈과 같은 마무리: 연락처 섹션(풋터 포함)을 그대로 붙인다
footer, _, _ = block(body, r'<section class="contact-v" id="contact"', 'section')
fi = body.find('</footer>') + 9
scripts = ''.join(re.findall(r'<script\b[^>]*>.*?</script>', body[fi:], re.S))

ALL = '<span class="ja">すべて見る</span><span class="en">View all</span><span class="ko">전체보기</span>'
# 상세 네비: 로고 / 전체보기 / 메뉴 (모바일은 로고와 메뉴만)
bar = re.sub(r'<nav aria-label="sections">.*?</nav>\s*', '', bar, flags=re.S)
bar = re.sub(r'<a class="cta" href="[^"]*">.*?</a>', '<a class="cta wk-all" href="/projects">%s</a>' % ALL, bar, flags=re.S)
bar = bar.replace('class="bar noprint"', 'class="bar noprint wk-bar"')
bar = re.sub(r'<a class="mark" href="#top" id="home-link" aria-label="[^"]*">', '<a class="mark" href="/" aria-label="aftworks, Jeong Jinho: home">', bar)
menu = re.sub(r'<a href="#([a-z]+)"', r'<a href="/#\1"', menu)

srcf = os.path.join(ROOT, 'src', 'cases.html')
store = open(srcf, encoding='utf-8').read() if os.path.exists(srcf) else block(body, r'<div class="case-store"', 'div')[0]
arts = [m for m in re.finditer(r'<article class="case[^"]*" id="([^"]+)"', store)]
ids = [m.group(1) for m in arts]

css = '''<style id="work-page">
html[data-aw]{--wk-top:102px}
@media (max-width:767px){html[data-aw]{--wk-top:80px}}
html[data-aw] body.wk{background:var(--bg);padding:0!important}
html[data-aw] .wk-bar .seg{display:none!important}
html[data-aw] .wk-main.sheet-body{overflow:visible;flex:none;padding-top:0}
html[data-aw] .wk-main .case .cs-hero{margin-top:0!important;min-height:100svh;padding-top:calc(var(--wk-top,102px) + 32px)!important}
html[data-aw] .wk-main .case{padding-top:0!important}
html[data-aw] .wk-main .case .cs-nav a.cs-nv{text-decoration:none;color:inherit}
html[data-aw] .wk-bar .toggles{display:flex;align-items:center;gap:8px}
@media (max-width:767px){html[data-aw] .wk-bar .wk-all{display:none!important}html[data-aw] .wk-main .case .cs-hero{margin-top:0!important}html[data-aw] .wk-main .case .cs-hero .cs-cover{top:calc(var(--wk-top,80px) + 8px);height:calc(50% - var(--wk-top,80px)/2)}}
@media (min-width:768px){html[data-aw] .wk-bar .wk-all{display:inline-flex!important}}
html.wk-enter body.wk::after{content:"";position:fixed;inset:0;z-index:9998;background:var(--wk-cbg);pointer-events:none;animation:wkFade .5s .06s cubic-bezier(.23,1,.32,1) forwards}
@keyframes wkFade{to{opacity:0;visibility:hidden}}
html.wk-enter .wk-main .case .cs-hero .cs-cover{animation:wkCov .8s cubic-bezier(.16,1,.3,1) both}
@keyframes wkCov{from{scale:.92}}
@media (prefers-reduced-motion:reduce){html.wk-enter body.wk::after{animation:none;display:none}html.wk-enter .wk-main .case .cs-hero .cs-cover{animation:none}}
html[data-aw] body.wk section.contact-v{margin:var(--aw-frame)!important}
html[data-aw] .wk-main .case .cs-hero .cs-cover.cs-cover-ph{top:var(--wk-top);bottom:48px;height:min(var(--ph,517px),calc(100% - var(--wk-top) - 48px))}
@media (max-width:767px){html[data-aw] .wk-main .case .cs-hero .cs-cover.cs-cover-ph{bottom:auto;height:min(var(--ph,517px),46%)}}
</style>'''

# ---- 공통 CSS/JS를 파일로 (해시 이름 → Vercel 1년 캐시와 충돌하지 않음) ----
WK = os.path.join(ROOT, 'assets', 'wk'); os.makedirs(WK, exist_ok=True)
keep = set()
def emit(name, ext, text):
    h = hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]
    fn = '%s.%s.%s' % (name, h, ext); keep.add(fn)
    fp = os.path.join(WK, fn)
    if not os.path.exists(fp): open(fp, 'w', encoding='utf-8').write(text)
    return '/assets/wk/' + fn
def rel(c):  # CSS는 assets/wk/ 에서 읽히므로 상대 경로로
    for q in ["'", '"', '']: c = c.replace('url(%s/assets/' % q, 'url(%s../' % q)
    return c
styles = re.findall(r'<style[^>]*>(.*?)</style>', head, re.S)
first = head.find('<style')
head = re.sub(r'<style[^>]*>.*?</style>\s*', '', head, flags=re.S)
css_url = emit('site', 'css', rel('\n'.join(styles) + '\n' + re.sub(r'</?style[^>]*>', '', css)))
head = head[:first] + '<link rel="stylesheet" href="%s">\n' % css_url + head[first:]
css = ''
def ext_script(m):
    attrs, code = m.group(1), m.group(2)
    if 'src=' in attrs or 'type=' in attrs or len(code) < 1500: return m.group(0)
    nm = re.search(r'id="([^"]+)"', attrs); nm = nm.group(1) if nm else 'js'
    return '<script%s src="%s"></script>' % (attrs, emit(nm, 'js', code))
scripts = re.sub(r'<script\b([^>]*)>(.*?)</script>', ext_script, scripts, flags=re.S)

stub_dir = os.path.join(ROOT, 'work')
for k, m in enumerate(arts):
    id = m.group(1)
    art, _, _ = block(store[m.start():], r'<article', 'article')
    art = art.replace('class="case', 'class="case open in', 1)
    prev, nxt = ids[(k - 1) % len(ids)], ids[(k + 1) % len(ids)]
    art = re.sub(r'<button type="button" class="cs-nv cs-prev" data-sheet-step="-1">(.*?)</button>', r'<a class="cs-nv cs-prev" href="/work/%s">\1</a>' % prev, art, flags=re.S)
    art = re.sub(r'<button type="button" class="cs-nv cs-next" data-sheet-step="1">(.*?)</button>', r'<a class="cs-nv cs-next" href="/work/%s">\1</a>' % nxt, art, flags=re.S)
    art = re.sub(r'<h3>(.*?)</h3>', r'<h1 class="wk-h">\1</h1>', art, count=1, flags=re.S)
    # 페이지 메타: 기존 work/<id>.html의 메타를 이어받는다
    meta = ''
    p = os.path.join(stub_dir, id + '.html')
    if os.path.exists(p):
        old = open(p, encoding='utf-8').read()
        mm = re.search(r'<!--wk-meta-->(.*?)<!--/wk-meta-->', old, re.S)
        if mm: meta = mm.group(1)
        else:
            mm = re.search(r'(<title>.*?)<script>location\.replace', old, re.S); meta = mm.group(1) if mm else ''
    meta = re.sub(r'<script>location\.replace.*', '', meta, flags=re.S)
    tt = re.search(r'<h1 class="wk-h">(.*?)</h1>', art, re.S); name = re.sub(r'<[^>]+>', '', tt.group(1)).strip() if tt else id
    ke = re.search(r'<p class="kicker en">(.*?)</p>', art, re.S); desc = H.unescape(re.sub(r'<[^>]+>', '', ke.group(1))).strip() if ke else ''
    yr = re.search(r'<span class="no">(\d{4})', art)
    ldj = {"@context": "https://schema.org", "@type": "CreativeWork", "name": name, "description": desc,
           "url": "https://www.aftworks.com/work/" + id, "image": "https://www.aftworks.com/assets/og/work-%s.v2.jpg" % id,
           "inLanguage": ["ja", "en", "ko"], "isPartOf": {"@id": "https://www.aftworks.com/#website"},
           "creator": {"@type": "Person", "@id": "https://www.aftworks.com/#person", "name": "Jeong Jinho", "url": "https://www.aftworks.com/"}}
    if yr: ldj["dateCreated"] = yr.group(1)
    # 사실 정보(클라이언트·역할·범위·단계)와 케이스의 질문을 구조화 데이터로
    def en(v):
        m2 = re.search(r'<span class="en">(.*?)</span>', v, re.S)
        return H.unescape(re.sub(r'<[^>]+>', '', m2.group(1) if m2 else v)).strip()
    facts = {k: en(v) for k, v in re.findall(r'<div class="fact"><dt>(.*?)</dt><dd>(.*?)</dd></div>', art, re.S)}
    if facts.get('Client'): ldj["sourceOrganization"] = {"@type": "Organization", "name": facts['Client']}
    if facts.get('Role'): ldj["creator"] = {"@type": "Role", "roleName": facts['Role'], "creator": ldj["creator"]}
    if facts.get('Scope'): ldj["keywords"] = facts['Scope']
    if facts.get('Stage'): ldj["creativeWorkStatus"] = facts['Stage']
    q = re.search(r'<p class="sl-q">.*?<span class="en">(.*?)</span>', art, re.S)
    if q: ldj["abstract"] = H.unescape(re.sub(r'<[^>]+>', '', q.group(1))).strip()
    ldtag = '<script type="application/ld+json">%s</script>\n' % json.dumps(ldj, ensure_ascii=False)
    meta = re.sub(r'og/work-([a-z]+)\.jpg', r'og/work-\1.v2.jpg', meta)  # 2026-12 OGP 갱신
    cm = re.search(r'--cbg:(#[0-9A-Fa-f]{3,8})', art); cbg = cm.group(1) if cm else '#0B0C0F'
    enter = ('<script>(function(){document.documentElement.style.setProperty("--wk-cbg","%s");try{if(sessionStorage.getItem("aw-expand")==="%s"){sessionStorage.removeItem("aw-expand");document.documentElement.classList.add("wk-enter")}}catch(e){}})()</script>\n' % (cbg, id))
    page = ('<!doctype html>\n' + html_open + '\n<head>\n' + enter + '<!--wk-meta-->' + meta.strip() + '<!--/wk-meta-->\n' + ldtag + head + css + '\n</head>\n'
            + body_open.replace('<body', '<body', 1).replace('>', ' data-wk="%s">' % id, 1).replace('<body data-wk', '<body class="wk" data-wk', 1) + '\n' + sprite + '\n' + bar + '\n' + menu
            + '\n<div class="hero" hidden></div><div hidden aria-hidden="true"><a id="home-link" href="/"></a></div><main class="sheet-body wk-main">' + art + '</main>\n' + footer + '\n' + scripts
            + '\n<script>(function(){var a=document.querySelector(".wk-main .case");if(window.rwPixel&&a)window.rwPixel(a)})()</script>\n</body>\n</html>\n')
    open(p, 'w', encoding='utf-8').write(page)
arch = os.path.join(ROOT, '_archive', 'assets-wk'); os.makedirs(arch, exist_ok=True)
for f in os.listdir(WK):
    if f not in keep: shutil.move(os.path.join(WK, f), os.path.join(arch, f))
print('built', len(ids), 'pages', sorted(keep))
