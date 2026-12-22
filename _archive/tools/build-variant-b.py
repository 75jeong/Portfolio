#!/usr/bin/env python3
"""첫 페이지 B안(index-b.html)을 index.html에서 만든다. 지금 디자인(index.html)은 그대로 둔다.
 - 히어로: 사진을 빼고, 오렌지 위에 큰 타이포만으로 임팩트를 준다
 - 경력: 예전 릴스 밴드 자리에 사진을 크게 두고, 스크롤하면 그라데이션으로 엷어지며 그 위로 경력이 올라온다
사용법: 레포 루트에서 python3 tools/build-variant-b.py  (index.html을 고친 뒤 다시 실행하면 B안도 갱신)"""
import re, os, sys
R = sys.argv[1] if len(sys.argv) > 1 else '.'
s = open(os.path.join(R, 'index.html'), encoding='utf-8').read()

# 검색에는 노출하지 않는 비교용 페이지
s = s.replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex,follow">', 1)

# 1) 히어로: 사진 → 릴스
s, n1 = re.subn(r'<img class="aw-photo"[^>]*>',
                '<canvas class="b-sonar" aria-hidden="true"></canvas>', s, count=1)

# 한국어 카피: 두 줄로 (사업의 방향을 / 함께 디자인한다.)
s = s.replace('<span class="aw-rv ko">함께<br>디자인한다.</span>', '<span class="aw-rv ko">함께 디자인한다.</span>', 1)

# 브랜드 줄(aftworks — 스튜디오 설명) 삭제
s = re.sub(r'<p class="aw-brand">.*?</p>\n?', '', s, count=1, flags=re.S)

# 2) 릴스 밴드 → 사진 배경 + 경력
s, n2 = re.subn(r'<section class="fixband fb-in noprint" aria-hidden="true">.*?</section>\s*<section class="newpage" id="career">',
                '<div class="b-cw"><div class="b-cbg" aria-hidden="true"><img class="b-ph" src="/assets/photo-hi.webp" alt="" width="604" height="990" loading="lazy" decoding="async"><div class="b-sh"></div></div>\n<section class="newpage" id="career">', s, count=1, flags=re.S)
s, n3 = re.subn(r'(\n?<section id="collab">)', r'</div>\1', s, count=1)

CSS = '''<style id="variant-b">
/* B안: 히어로는 큰 타이포만, 사진은 경력 배경으로 */
html[data-aw] header.aw-hero .aw-hl{grid-template-columns:1fr!important;row-gap:0}
html[data-aw] header.aw-hero .aw-h{font-size:min(9.4vw,15.5vh)!important;line-height:.86!important;letter-spacing:-.055em!important}
html[data-aw] header.aw-hero .aw-coins{display:none}
html[data-aw] header.aw-hero .aw-tie{display:none!important}
html[data-aw][data-lang="en"] header.aw-hero .aw-l{margin-bottom:0!important}
html[data-aw] header.aw-hero .b-sonar{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;color:#fff}
@media (min-width:761px){html[data-aw][data-lang="en"] header.aw-hero .aw-h{font-size:min(8.8vw,12.6vh)!important}}
html[data-aw] header.aw-hero .aw-h.aw-l{grid-column:1;justify-self:start}
html[data-aw] header.aw-hero .aw-h.aw-r{grid-column:1;justify-self:start;text-align:left}
html[data-aw] header.aw-hero .aw-h em{font-size:.3em!important;margin-top:.35em}
html[data-aw] header.aw-hero .aw-h .ja,html[data-aw] header.aw-hero .aw-h .ko{font-size:.82em!important;line-height:1.04!important}
html[data-aw] header.aw-hero .aw-side{grid-column:1!important;justify-self:start;text-align:left!important;max-width:520px;margin-top:36px}
html[data-aw] header.aw-hero .aw-acts{justify-content:flex-start!important}
html[data-aw] header.aw-hero .aw-lede{font-size:clamp(1.05rem,1.25vw,1.3rem);line-height:1.6}
html[data-aw] header.aw-hero .aw-hl > :not(.aw-h):not(.aw-side){display:none}
@media (max-width:760px){
 html[data-aw] header.aw-hero{min-height:calc(100svh - var(--aw-frame) * 2)!important;justify-content:flex-end!important}
 html[data-aw] header.aw-hero .aw-h{font-size:14.2vw!important}
 html[data-aw] header.aw-hero .aw-h.aw-r{justify-self:start;text-align:left}
 html[data-aw] header.aw-hero .aw-side{justify-self:start;text-align:left}
}
.b-cw{position:relative;--p:0}
.b-cbg{position:sticky;top:0;height:100vh;height:100svh;margin:0 calc(var(--gutter) * -1) -100vh;margin-bottom:-100svh;overflow:hidden;pointer-events:none;z-index:0}
.b-ph{position:absolute;left:50%;top:4svh;height:96svh;width:auto;max-width:none;translate:-50% 0;filter:grayscale(1) contrast(1.05);opacity:calc(1 - var(--p) * .82);-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent 97%);mask-image:linear-gradient(180deg,#000 60%,transparent 97%)}
.b-sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,12,15,0) 0%,rgba(11,12,15,.6) 55%,#0B0C0F 100%);opacity:calc(.25 + var(--p) * .75)}
.b-cw #career{position:relative;z-index:1;padding-top:78svh!important;border-top:0!important}
@media (max-width:760px){.b-ph{top:10svh;height:auto;width:min(92vw,460px)}.b-cw #career{padding-top:72svh!important}}
@media (prefers-reduced-motion:reduce){.b-ph{opacity:.25}.b-sh{opacity:1}}
</style>'''
s = re.sub(r'<style id="variant-b">.*?</style>\n?', '', s, flags=re.S).replace('</head>', CSS + '\n</head>', 1)

JS = '''<script id="variant-b-js">(function(){var w=document.querySelector('.b-cw');if(!w)return;var t=0;
function u(){t=0;var r=w.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(innerHeight*.75)));w.style.setProperty('--p',p.toFixed(3))}
addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(u)},{passive:true});addEventListener('resize',u);u()})();</script>'''
s = re.sub(r'<script id="variant-b-js">.*?</script>\n?', '', s, flags=re.S).replace('</body>', JS + '\n</body>', 1)
JS2 = r'''<script id="variant-b-sonar">(function(){
/* 히어로 배경: 점 격자에 음파 링이 퍼진다. 주기적으로 한 번, 누른 자리에서 한 번 (SonarGrid를 바닐라 JS로 옮김) */
var cv=document.querySelector('header.aw-hero .b-sonar');if(!cv)return;var host=cv.parentNode,ctx=cv.getContext('2d');if(!ctx)return;
var O={spacing:26,dot:1.4,base:.26,every:2.6,speed:260,ring:90,amp:2.2,max:6,area:[.15,.2,.85,.8]};
var rm=matchMedia('(prefers-reduced-motion: reduce)'),W=0,H=0,raf=0,timer=0,vis=true,rings=[],col='#fff',next=performance.now()+O.every*1000,TAU=Math.PI*2;
function color(){col=getComputedStyle(cv).color}
function add(x,y,t){rings.push({x:x,y:y,b:t});while(rings.length>O.max)rings.shift()}
function draw(now){var life=(Math.hypot(W,H)+O.ring)/O.speed;rings=rings.filter(function(r){return (now-r.b)/1000<life});
 var live=rings.map(function(r){var a=(now-r.b)/1000,rad=a*O.speed;return{x:r.x,y:r.y,rad:rad,reach:rad+O.ring,fade:1-a/life}});
 ctx.clearRect(0,0,W,H);ctx.fillStyle=col;var cols=Math.ceil(W/O.spacing)+1,rows=Math.ceil(H/O.spacing)+1,ox=(W-(cols-1)*O.spacing)/2,oy=(H-(rows-1)*O.spacing)/2,hot=[];
 ctx.globalAlpha=O.base;ctx.beginPath();
 for(var i=0;i<cols;i++){var cx=ox+i*O.spacing;for(var j=0;j<rows;j++){var cy=oy+j*O.spacing,e=0;
  for(var k=0;k<live.length;k++){var r=live[k];if(Math.abs(cx-r.x)>r.reach||Math.abs(cy-r.y)>r.reach)continue;var d=Math.abs(Math.hypot(cx-r.x,cy-r.y)-r.rad);if(d>=O.ring)continue;var t=1-d/O.ring,q=t*t*(3-2*t)*r.fade;if(q>e)e=q}
  if(e<.01){ctx.moveTo(cx+O.dot,cy);ctx.arc(cx,cy,O.dot,0,TAU)}else hot.push(cx,cy,e)}}
 ctx.fill();
 for(var h=0;h<hot.length;h+=3){var en=hot[h+2];ctx.globalAlpha=O.base+(1-O.base)*en;ctx.beginPath();ctx.arc(hot[h],hot[h+1],O.dot*(1+O.amp*en),0,TAU);ctx.fill()}
 ctx.globalAlpha=1}
var seeded=false;
function resize(){var r=host.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!seeded){seeded=true;if(!rm.matches)add(W*(.15+.7*.68),H*(.2+.6*.34),performance.now()-500)}draw(performance.now())}
function idle(d){clearTimeout(timer);timer=setTimeout(function(){tick(performance.now())},Math.max(16,d))}
function tick(now){raf=0;if(!vis||document.hidden)return;if(rm.matches){rings=[];draw(now);return}
 if(now>=next){add(W*(O.area[0]+Math.random()*(O.area[2]-O.area[0])),H*(O.area[1]+Math.random()*(O.area[3]-O.area[1])),now);next=now+O.every*1000}
 draw(now);if(rings.length)raf=requestAnimationFrame(tick);else idle(next-now)}
function wake(){if(!raf){clearTimeout(timer);raf=requestAnimationFrame(tick)}}
host.addEventListener('pointerdown',function(e){if(rm.matches)return;var r=host.getBoundingClientRect();add(e.clientX-r.left,e.clientY-r.top,performance.now());wake()});
document.addEventListener('visibilitychange',function(){if(!document.hidden)wake()});
new ResizeObserver(resize).observe(host);new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)wake()}).observe(host);
color();resize();wake()})();</script>'''
s = re.sub(r'<script id="variant-b-sonar">.*?</script>\n?', '', s, flags=re.S).replace('</body>', JS2 + '\n</body>', 1)

open(os.path.join(R, 'index-b.html'), 'w', encoding='utf-8').write(s)
print('index-b.html', n1, n2, n3)
