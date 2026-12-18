#!/usr/bin/env python3
"""2026-12 모션·모바일 정리 (Emil Kowalski design-eng / mobile-native 기준). 레포 루트에서 실행, 재실행 가능.
 1) 메뉴: 열기 .5s / 닫기 .35s (drawer 커브), 항목 등장 .35s + 불규칙 간격, 호버 대시는 transform으로
 2) 메뉴 다이아몬드: scale(0) 대신 scale(.6)+opacity
 3) 마우스가 없는 기기에서 :hover가 남지 않게 → 모든 :hover 규칙을 (hover:hover) and (pointer:fine) 안으로
 4) 탭 지연 제거(touch-action), 버튼 글자 선택 방지, 누름 반응 보강
그 뒤 python3 tools/add-fx.py index.html projects.html → build-work.py 순서로 실행된다 (이 스크립트가 직접 호출)."""
import re, os, sys, subprocess
R = sys.argv[1] if len(sys.argv) > 1 else '.'
P = lambda f: os.path.join(R, f)
DRAWER = 'cubic-bezier(.32,.72,0,1)'
OUT = 'cubic-bezier(.23,1,.32,1)'

# ---------- 1) add-fx.py: 메뉴 타이밍 ----------
fx = open(P('tools/add-fx.py'), encoding='utf-8').read()
rep = [
  ("html[data-aw] body.fx-anim{transition:transform .75s cubic-bezier(.76,0,.24,1),clip-path .75s cubic-bezier(.76,0,.24,1)}",
   "html[data-aw] body.fx-anim{transition:transform .5s %s,clip-path .5s %s}\n  html:not(.fx-menu) body.fx-anim{transition-duration:.35s}" % (DRAWER, DRAWER)),
  ("animation:fxFade .6s .25s both}", "animation:fxFade .3s .1s both}"),
  ("animation:fxFade .6s .45s both}", "animation:fxFade .3s .22s both}"),
  ("animation:fxItem .7s cubic-bezier(.16,1,.3,1) both!important", "animation:fxItem .35s %s both!important" % OUT),
  ("a:nth-child(1){animation-delay:.22s!important}", "a:nth-child(1){animation-delay:.08s!important}"),
  ("a:nth-child(2){animation-delay:.27s!important}", "a:nth-child(2){animation-delay:.12s!important}"),
  ("a:nth-child(3){animation-delay:.32s!important}", "a:nth-child(3){animation-delay:.15s!important}"),
  ("a:nth-child(4){animation-delay:.37s!important}", "a:nth-child(4){animation-delay:.19s!important}"),
  ("a:nth-child(5){animation-delay:.42s!important}", "a:nth-child(5){animation-delay:.21s!important}"),
  ("a:nth-child(6){animation-delay:.47s!important}", "a:nth-child(6){animation-delay:.25s!important}"),
  ("@keyframes fxItem{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}",
   "@keyframes fxItem{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}"),
  # 호버 대시: width/margin 대신 transform. 글자는 translate로 밀어서 예전과 같은 모양
  ("html[data-aw] .menu-modal .menu-nav a::before{display:inline-block!important;content:\"\";width:0;height:2px;margin:0;background:var(--accent,#FF4800);transform:none!important;transition:width .35s cubic-bezier(.16,1,.3,1),margin .35s cubic-bezier(.16,1,.3,1)!important}",
   "html[data-aw] .menu-modal .menu-nav a{position:relative;translate:0 0}\n  html[data-aw] .menu-modal .menu-nav a::before{display:block!important;content:\"\";position:absolute;left:-30px;top:50%%;width:18px;height:2px;margin:0;background:var(--accent,#FF4800);transform:scaleX(0)!important;transform-origin:0 50%%;transition:transform .3s %s!important}" % OUT),
  ("html[data-aw] .menu-modal .menu-nav a:hover::before,html[data-aw] .menu-modal .menu-nav a:focus-visible::before{width:18px;margin-right:12px}",
   "html[data-aw] .menu-modal .menu-nav a:hover::before,html[data-aw] .menu-modal .menu-nav a:focus-visible::before{transform:scaleX(1)!important}\n  html[data-aw] .menu-modal .menu-nav a:hover,html[data-aw] .menu-modal .menu-nav a:focus-visible{translate:30px 0}"),
  ("transition:color .25s ease!important;animation:fxItem", "transition:color .25s ease,translate .3s %s!important;animation:fxItem" % OUT),
  ("},760);", "},380);"),
]
for a, b in rep:
    if a in fx: fx = fx.replace(a, b)
open(P('tools/add-fx.py'), 'w', encoding='utf-8').write(fx)
subprocess.run([sys.executable, P('tools/add-fx.py'), P('index.html'), P('projects.html')], check=True)

# ---------- CSS 파서: :hover 규칙을 마우스 환경으로 한정 ----------
GATE = '(hover:hover) and (pointer:fine)'
def parse(css, i=0):
    """returns list of nodes and index. node = ('rule', sel, body) | ('at', prelude, children|None, raw) | ('raw', text)"""
    nodes, buf = [], ''
    while i < len(css):
        ch = css[i]
        if css.startswith('/*', i):
            j = css.find('*/', i + 2); j = len(css) if j < 0 else j + 2
            buf += css[i:j]; i = j; continue
        if ch == '{':
            pre = buf; buf = ''
            m = re.match(r'(\s*(?:/\*.*?\*/\s*)*)(.*)$', pre, re.S)
            lead, head = m.group(1), m.group(2)
            if head.strip().startswith('@') and re.match(r'\s*@(media|supports|layer|container)\b', head):
                kids, i = parse(css, i + 1)
                nodes.append(('at', lead, head, kids))
            else:
                d, j = 1, i + 1
                while j < len(css) and d:
                    if css[j] == '{': d += 1
                    elif css[j] == '}': d -= 1
                    j += 1
                body = css[i + 1:j - 1]
                if head.strip().startswith('@'): nodes.append(('raw', lead + head + '{' + body + '}'))
                else: nodes.append(('rule', lead, head, body))
                i = j
            continue
        if ch == '}':
            if buf: nodes.append(('raw', buf))
            return nodes, i + 1
        buf += ch; i += 1
    if buf: nodes.append(('raw', buf))
    return nodes, i

def split_sel(s):
    out, d, cur = [], 0, ''
    for ch in s:
        if ch in '([': d += 1
        elif ch in ')]': d -= 1
        if ch == ',' and d == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return out

def is_hover(sel):
    s = re.sub(r':not\([^()]*:hover[^()]*\)', '', sel)
    return ':hover' in s

def emit(nodes, gated):
    out = ''
    for n in nodes:
        if n[0] == 'raw': out += n[1]
        elif n[0] == 'at':
            g = gated or re.search(r'hover\s*:\s*hover', n[2]) is not None
            out += n[1] + n[2] + '{' + emit(n[3], g) + '}'
        else:
            _, lead, head, body = n
            if gated or ':hover' not in head:
                out += lead + head + '{' + body + '}'; continue
            parts = split_sel(head)
            hv = [p for p in parts if is_hover(p)]; rest = [p for p in parts if not is_hover(p)]
            if not hv:
                out += lead + head + '{' + body + '}'; continue
            if rest: out += lead + ','.join(rest).strip() + '{' + body + '}'
            out += (lead if not rest else '\n') + '@media %s{%s{%s}}' % (GATE, ','.join(hv).strip(), body)
    return out

def gate_html(s):
    def fix(m):
        if 'hover-gated' in m.group(1): return m.group(0)
        nodes, _ = parse(m.group(2))
        return m.group(1) + emit(nodes, False) + m.group(3)
    return re.sub(r'(<style[^>]*>)(.*?)(</style>)', fix, s, flags=re.S)

MOBILE = ('<style id="mobile-native" class="hover-gated">\n'
  '/* 모바일 네이티브: 탭 지연 제거, 버튼 글자 선택 방지, 누름 반응 (2026-12) */\n'
  'a,button,summary,label,[role="button"],.aw-coin{touch-action:manipulation}\n'
  'button,summary,[role="button"],.cta,.aw-pill,.menu-lang,.menu-btn,.menu-close,.pj-cta,.pj-back,.badge,.aw-coin{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n'
  'html[data-aw] :is(.menu-lang,.seg button,.pj-cta,.pj-back,.copy-mail,.badge,.menu-nav a):active{scale:.97}\n'
  'html[data-aw] a.pc:active{scale:.985}\n'
  '@media (prefers-reduced-motion:reduce){html[data-aw] :is(.menu-lang,.seg button,.pj-cta,.pj-back,.copy-mail,.badge,.menu-nav a,a.pc):active{scale:none}}\n'
  '</style>')

for f in ['index.html', 'projects.html']:
    s = open(P(f), encoding='utf-8').read()
    # 2) 메뉴 다이아몬드
    s = s.replace('transform:rotate(45deg) scale(0);transition:transform .5s var(--aw-land)}',
                  'transform:rotate(45deg) scale(.6);opacity:0;transition:transform .25s var(--aw-land),opacity .2s ease}')
    s = s.replace('.menu-nav a:hover::before{transform:rotate(45deg) scale(1)}', '.menu-nav a:hover::before{transform:rotate(45deg) scale(1);opacity:1}')
    s = gate_html(s)
    s = re.sub(r'<style id="mobile-native"[^>]*>.*?</style>\n?', '', s, flags=re.S).replace('</head>', MOBILE + '\n</head>', 1)
    open(P(f), 'w', encoding='utf-8').write(s)
    print(f, 'gated hover rules:', s.count('@media %s{' % GATE))
subprocess.run([sys.executable, P('tools/build-work.py'), R], check=True)
