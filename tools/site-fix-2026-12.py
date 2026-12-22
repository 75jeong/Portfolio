#!/usr/bin/env python3
"""2026-12 사이트 점검 1~13 수정 (레포 루트에서 실행, 재실행 가능).
 - index.html: 케이스 본문(.case-store)을 src/cases.html로 옮김, 히어로 사진 교체, JSON-LD URL, 호버 프리로드 지연
 - index/projects: 12px 미만 글자 키우기, 터치 영역, 페이지 제목
 - sitemap.xml / llms.txt / .vercelignore / vercel.json / 404.html
그 뒤 python3 tools/build-work.py . 를 실행한다."""
import re, os, json, sys, datetime
R = sys.argv[1] if len(sys.argv) > 1 else '.'
P = lambda *a: os.path.join(R, *a)
TODAY = datetime.date.today().isoformat()
rd = lambda f: open(P(f), encoding='utf-8').read()
def wr(f, s):
    os.makedirs(os.path.dirname(P(f)) or '.', exist_ok=True)
    open(P(f), 'w', encoding='utf-8').write(s)

def block(s, start_pat, tag):
    m = re.search(start_pat, s)
    if not m: return None, -1, -1
    d = 0
    for t in re.finditer(r'<(/?)%s\b[^>]*>' % tag, s[m.start():]):
        d += -1 if t.group(1) else 1
        if d == 0: return s[m.start():m.start() + t.end()], m.start(), m.start() + t.end()

# ---------- 12px 미만 글자 (목업 안의 가짜 UI, 원형 배지 글자는 제외) ----------
SKIP = re.compile(r'bd-ring|wlw-|wpd-mk|\.tbc')
def px(v, u): return float(v) * (16 if u == 'rem' else 1)
def bump(css):
    def rule(m):
        sel, body = m.group(1), m.group(2)
        if SKIP.search(sel): return m.group(0)
        body2 = re.sub(r'font-size:\s*([0-9.]+)(px|rem)', lambda k: 'font-size:.75rem' if px(k.group(1), k.group(2)) < 12 else k.group(0), body)
        body2 = re.sub(r'(font:\s*\d+\s+)([0-9.]+)(px|rem)', lambda k: k.group(1) + '12px' if px(k.group(2), k.group(3)) < 12 else k.group(0), body2)
        body2 = re.sub(r'(font(?:-size)?:[^;{}]*?clamp\(\s*)([0-9.]+)(px|rem)', lambda k: k.group(1) + '12px' if px(k.group(2), k.group(3)) < 12 else k.group(0), body2)
        return sel + '{' + body2 + '}'
    return re.sub(r'([^{}]+)\{([^{}]*)\}', rule, css)
def bump_html(s):
    return re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + bump(m.group(2)) + m.group(3), s, flags=re.S)

TOUCH = ('<style id="a11y-fix">\n'
         '/* 누르는 영역 24px 이상 (WCAG 2.5.8), 레이아웃은 그대로 */\n'
         'html[data-aw] .bar a.mark{padding-block:12px;margin-block:-12px}\n'
         'html[data-aw] td.n a.tl-link,html[data-aw] .aw-meta a.tl-link{padding-block:3px}\n'
         '.pj-back{padding-block:12px;margin-block:-12px}\n'
         '</style>')
def add_style(s, css, sid):
    s = re.sub(r'<style id="%s">.*?</style>\n?' % sid, '', s, flags=re.S)
    return s.replace('</head>', css + '\n</head>', 1)

# ---------- index.html ----------
s = rd('index.html')
store, a, b = block(s, r'<div class="case-store"', 'div')
if store:
    wr('src/cases.html', '<!-- 케이스 상세 본문. 고친 뒤 python3 tools/build-work.py . 로 work/*.html을 다시 만든다. (배포하지 않음) -->\n' + store + '\n')
    s = s[:a] + s[b:]
    print('case-store -> src/cases.html', len(store) // 1024, 'KB')
# 히어로 사진
s = re.sub(r'<img class="aw-photo" src="/assets/[^"]+" alt="" width="\d+" height="\d+"',
           '<img class="aw-photo" src="/assets/photo-hi.webp" alt="" width="604" height="990"', s)
# JSON-LD: 케이스 URL을 상세 페이지로, 수정일
s = re.sub(r'"https://www\.aftworks\.com/#([a-z]+)"', lambda m: '"https://www.aftworks.com/work/%s"' % m.group(1) if m.group(1) not in ('person', 'website', 'profile') else m.group(0), s)
s = re.sub(r'"dateModified": "[0-9-]+"', '"dateModified": "%s"' % TODAY, s)
# 호버 프레임 미리 받기는 페이지 로드가 끝나고 한가할 때 시작
OLD = "[].forEach.call(document.querySelectorAll('a.bc'),function(bc){io.observe(bc)})}"
NEW = ("var go=function(){[].forEach.call(document.querySelectorAll('a.bc'),function(bc){io.observe(bc)})};"
       "var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};"
       "if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})}")
if NEW not in s: s = s.replace(OLD, NEW)
# 볼이 피해 가는 얼굴 위치를 새 사진에 맞춘다
s = s.replace("face zone: the head sits at 49% / 31% of photo-cut.webp, about 28% x 31% of it */\n      if(ph){var q=ph.getBoundingClientRect();FX=q.left-r.left+q.width*.488;FY=q.top-r.top+q.height*.31;FRX=q.width*.16+10;FRY=q.height*.17+10}",
              "face zone: the head sits at 43% / 15.5% of photo-hi.webp, about 44% x 28% of it; the zone is ~1.25x that so jaw and hair corners stay clear too */\n      if(ph){var q=ph.getBoundingClientRect();FX=q.left-r.left+q.width*.437;FY=q.top-r.top+q.height*.165;FRX=q.width*.28+18;FRY=q.height*.19+18}")
s = bump_html(s)
s = add_style(s, TOUCH, 'a11y-fix')
s = add_style(s, '<style id="hero-photo">\n/* 하이앵글 사진: 머리가 이미지 위쪽 끝에 있어서 모바일에서 버튼과 겹치지 않게 띄운다 */\n@media (max-width:760px){html[data-aw] .aw-photo{margin-top:20px!important}}\n</style>', 'hero-photo')
TYPE14 = ('<style id="type-14">\n/* 읽는 글은 14px (대문자 라벨·태그·메타는 12px 유지) */\n'
          'html[data-aw] .cs-media figcaption{font-size:14px!important;letter-spacing:.04em!important}\n'
          'html[data-aw] .sheet-body .case .cs-info .facts dt,html[data-aw] .facts dt{font-size:14px!important}\n'
          'html[data-aw] .step .k{font-size:14px!important}\n'
          'html[data-aw] .sheet-body .case .cs-info .facts dd>span{font-size:inherit!important;line-height:inherit!important;color:inherit!important}\n'
          'html[data-aw] footer .foot-priv{font-size:14px!important}\n'
          'html[data-aw] .works td:not(.p):not(.n){font-size:14px!important}\n</style>')
s = add_style(s, TYPE14, 'type-14')
wr('index.html', s)

# ---------- projects.html ----------
p = rd('projects.html')
p = re.sub(r'<title>[^<]*</title>', '<title>Projects | aftworks</title>', p)
p = re.sub(r'"https://www\.aftworks\.com/#([a-z]+)"', lambda m: '"https://www.aftworks.com/work/%s"' % m.group(1) if m.group(1) not in ('person', 'website', 'profile') else m.group(0), p)
p = bump_html(p)
p = add_style(p, TOUCH, 'a11y-fix')
wr('projects.html', p)

# ---------- sitemap.xml ----------
ids = re.findall(r'<article class="case[^"]*" id="([^"]+)"', rd('src/cases.html'))
u = lambda loc, img=None: ('  <url>\n    <loc>https://www.aftworks.com%s</loc>\n    <lastmod>%s</lastmod>\n' % (loc, TODAY)
                           + ('    <image:image><image:loc>https://www.aftworks.com%s</image:loc></image:image>\n' % img if img else '') + '  </url>\n')
sm = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
      + u('/', '/assets/og-2026c.jpg') + u('/projects') + u('/jeongjinho-cv')
      + ''.join(u('/work/' + i, '/assets/og/work-%s.v2.jpg' % i) for i in ids) + '</urlset>\n')
wr('sitemap.xml', sm)

# ---------- llms.txt ----------
l = rd('llms.txt')
l = re.sub(r'https://www\.aftworks\.com/#([a-z]+)\)', r'https://www.aftworks.com/work/\1)', l)
l = l.replace('designed solo (2025, in progress)', 'designed solo (2025, halted for the client\'s reasons)')
if '- All projects:' not in l:
    l = l.replace('## Case studies\n', '## Case studies\n- All projects: https://www.aftworks.com/projects\n', 1)
wr('llms.txt', l)

# ---------- 배포 제외 ----------
ign = ['# design notes for AI tools, not part of the public site', 'DESIGN.md', 'CLAUDE.md', 'README.md',
       '# 작업용 폴더: 공개하지 않는다', 'tools', 'src', 'old', 'cv', 'Claude outputs', '_archive', '.DS_Store']
wr('.vercelignore', '\n'.join(ign) + '\n')

# ---------- 예전 주소 → 새 주소 ----------
v = json.loads(rd('vercel.json'))
red = [r for r in v.get('redirects', []) if not r['source'].startswith(('/cv', '/old'))]
red += [{'source': '/cv/work-:id', 'destination': '/work/:id', 'permanent': True},
        {'source': '/cv/portfolio', 'destination': '/projects', 'permanent': True},
        {'source': '/cv/contact', 'destination': '/#contact', 'permanent': True},
        {'source': '/cv/:path*', 'destination': '/', 'permanent': True},
        {'source': '/old/:path*', 'destination': '/', 'permanent': True}]
v['redirects'] = red
wr('vercel.json', json.dumps(v, ensure_ascii=False, indent=2) + '\n')

# ---------- 404 ----------
F = ''.join("@font-face{font-family:'Paperlogy';src:url('/assets/fonts/Paperlogy-%s.v3.woff2') format('woff2');font-weight:%s;font-display:swap}" % (n, w)
            for n, w in [('4Regular', 400), ('6SemiBold', 600), ('8ExtraBold', 800)])
wr('404.html', '''<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>404 | aftworks</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0B0C0F">
<link rel="icon" type="image/svg+xml" href="/assets/favicon-2026.svg"><link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<style>''' + F + '''
:root{color-scheme:dark;--bg:#0B0C0F;--ink:#EEF0F3;--muted:#9BA2AE;--accent:#FF4800;--frame:20px;--r:32px}
@media (max-width:767px){:root{--frame:12px;--r:24px}}
*{box-sizing:border-box}html{background:var(--bg)}
body{margin:0;min-height:100svh;padding:var(--frame);background:var(--bg);color:var(--ink);font-family:"Paperlogy",system-ui,"Hiragino Sans","Noto Sans JP","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased}
.f{min-height:calc(100svh - 2 * var(--frame));border-radius:var(--r);background:var(--accent);display:grid;grid-template-rows:auto 1fr auto;padding:clamp(20px,3vw,40px);overflow:hidden}
.top{display:flex;justify-content:space-between;align-items:center}
.logo{font-weight:800;font-size:1.25rem;letter-spacing:-.02em;color:var(--ink);text-decoration:none;padding-block:12px;margin-block:-12px}
.c{align-self:center}
.n{display:block;font-weight:800;font-size:clamp(7rem,28vw,22rem);line-height:.8;letter-spacing:-.06em}
.m{margin:24px 0 0;font-size:clamp(1rem,1.6vw,1.375rem);line-height:1.6;font-weight:600}
.m span{display:block}.m span+span{font-weight:400;opacity:.85}
.act{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;font:600 15px/1 inherit;text-decoration:none;transition:background .25s,color .25s}
.btn.p{background:var(--ink);color:#15171C}.btn.s{background:rgba(255,255,255,.18);color:var(--ink)}
.btn:hover{background:#15171C;color:var(--ink)}
a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.foot{font-size:12px;letter-spacing:.12em;text-transform:uppercase}
</style><script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body><div class="f">
<div class="top"><a class="logo" href="/">aftworks</a></div>
<main class="c"><h1 class="n">404</h1>
<p class="m"><span>ページが見つかりません。</span><span>Page not found · 페이지를 찾을 수 없습니다.</span></p>
<div class="act"><a class="btn p" href="/">Home ↗</a><a class="btn s" href="/projects">Projects ↗</a></div></main>
<p class="foot">Jeong Jinho · Product / UI/UX Designer</p>
</div></body></html>
''')
print('done', TODAY, len(ids), 'cases')
