# 카드 썸네일을 누르면 커버 배경색이 화면 전체로 퍼진 뒤 상세 페이지로 이동하는 인터랙션.
# index.html / projects.html에 한 번 넣는다 (중복 삽입 방지).
import re
CSS = """<style id="wk-expand-css">
.wk-xp{position:fixed;inset:0;z-index:9999;pointer-events:none;will-change:clip-path}
</style>"""
JS = r"""<script id="wk-expand">(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cleanup(){var o=document.querySelector('.wk-xp');if(o)o.remove()}
  addEventListener('pageshow',function(e){if(e.persisted)cleanup()});
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href^="/work/"]');if(!a)return;
    var th=a.querySelector('[style*="background"]');if(!th||reduce)return;
    var m=a.getAttribute('href').match(/^\/work\/([a-z0-9-]+)/);if(!m)return;
    e.preventDefault();e.stopPropagation();
    var r=th.getBoundingClientRect(),W=innerWidth,H=innerHeight,cs=getComputedStyle(th),rad=parseFloat(cs.borderTopLeftRadius)||0;
    var o=document.createElement('div');o.className='wk-xp';o.style.background=th.style.background||cs.backgroundColor;
    var from='inset('+r.top+'px '+(W-r.right)+'px '+(H-r.bottom)+'px '+r.left+'px round '+rad+'px)';
    o.style.clipPath=from;document.body.appendChild(o);
    try{sessionStorage.setItem('aw-expand',m[1])}catch(_){}
    var go=function(){location.href=a.href};
    var an=o.animate([{clipPath:from},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],{duration:620,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    an.onfinish=go;setTimeout(go,900);
  },true);
})()</script>"""
for f in ['index.html','projects.html']:
    s=open(f,encoding='utf-8').read()
    if 'id="wk-expand"' in s: print(f,'skip'); continue
    s=s.replace('</head>',CSS+'\n</head>',1)
    i=s.rfind('</body>'); s=s[:i]+JS+'\n'+s[i:]
    open(f,'w',encoding='utf-8').write(s); print(f,'ok')
