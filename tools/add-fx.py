# 로고 클릭 페이지 전환 + 메뉴 푸시(페이지가 왼쪽으로 줄어들고 오른쪽에 메뉴) 효과를 넣는다.
# index.html / projects.html 에 한 번 넣는다. 다시 실행하면 기존 블록을 교체한다.
import re,sys
CSS=r"""<script id="fx-pre">try{if(sessionStorage.getItem('aw-logo')){document.documentElement.classList.add('fx-pre');if('scrollRestoration' in history)history.scrollRestoration='manual';if(location.hash)history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)}}catch(e){}</script>
<style id="fx-css">
html.fx-pre:not(.fx-tumble) .aw-hero .aw-h{opacity:0!important}
/* ===== 메뉴: 페이지가 왼쪽으로 줄어들고 오른쪽에 메뉴 패널 (PC) ===== */
html{--fx-pw:clamp(320px,28vw,460px)}
.fx-ch{display:inline-block;will-change:transform}
.fx-w{display:inline-block;white-space:nowrap}
@media (min-width:768px){
  html[data-aw] body.fx-anim{transition:transform .5s cubic-bezier(.32,.72,0,1),clip-path .5s cubic-bezier(.32,.72,0,1)}
  html:not(.fx-menu) body.fx-anim{transition-duration:.35s}
  html.fx-menu,html.fx-leave{background:#000!important}
  html.fx-menu body{transform-origin:0 var(--fx-oy);transform:translateX(var(--fx-gap)) scale(var(--fx-s));cursor:pointer}
  html.fx-menu body *{pointer-events:none}
  html.fx-menu body.menu-open::before,html.fx-leave body::before{display:none!important}
  html.fx-menu body.menu-open{overflow:visible!important}
  html[data-aw] .menu-modal{inset:0 0 0 auto!important;width:var(--fx-pw)!important;border-radius:0!important;background:#000!important;color:#fff;padding:24px 36px 32px!important;animation:none!important;clip-path:none!important;z-index:1200}
  html[data-aw] .menu-modal:not([hidden]) .menu-head{animation:fxFade .3s .1s both}
  html[data-aw] .menu-modal .menu-nav{margin:auto 0 auto!important;padding:0!important}
  html[data-aw] .menu-modal .menu-nav a{font-size:clamp(1.9rem,2.7vw,2.8rem)!important;font-weight:600!important;letter-spacing:-.03em;transform:none!important;transition:color .25s ease,translate .3s cubic-bezier(.23,1,.32,1)!important;animation:fxItem .35s cubic-bezier(.23,1,.32,1) both!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(1){animation-delay:.08s!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(2){animation-delay:.12s!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(3){animation-delay:.15s!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(4){animation-delay:.19s!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(5){animation-delay:.21s!important}
  html[data-aw] .menu-modal .menu-nav a:nth-child(6){animation-delay:.25s!important}
  html[data-aw] .menu-modal .menu-nav a{position:relative;translate:0 0}
  html[data-aw] .menu-modal .menu-nav a::before{display:block!important;content:"";position:absolute;left:-30px;top:50%;width:18px;height:2px;margin:0;background:var(--accent,#FF4800);transform:scaleX(0)!important;transform-origin:0 50%;transition:transform .3s cubic-bezier(.23,1,.32,1)!important}
  html[data-aw] .menu-modal .menu-nav a::after{display:none!important}
  html[data-aw] .menu-modal .menu-nav a:hover,html[data-aw] .menu-modal .menu-nav a:focus-visible{color:var(--accent,#FF4800)!important}
  html[data-aw] .menu-modal .menu-nav a:hover::before,html[data-aw] .menu-modal .menu-nav a:focus-visible::before{transform:scaleX(1)!important}
  html[data-aw] .menu-modal .menu-nav a:hover,html[data-aw] .menu-modal .menu-nav a:focus-visible{translate:30px 0}
  html[data-aw] .menu-modal .menu-foot{border-top:1px solid rgba(255,255,255,.18)!important;animation:fxFade .3s .22s both}
  html[data-aw] .menu-modal .menu-foot .seg{background:rgba(255,255,255,.1)}
  html[data-aw] .menu-modal .menu-foot .cta{background:var(--accent,#FF4800);color:#fff}
}
@keyframes fxItem{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
@keyframes fxFade{from{opacity:0}to{opacity:1}}
/* ===== 로고: 페이지가 줄어들고 홈이 아래에서 올라온다 ===== */
html.fx-leave body{transform-origin:50% var(--fx-oy);transform:scale(.92)}
.fx-sheet{position:fixed;inset:0;z-index:9999;background:#0B0C0F;transform:translateY(102%);border-radius:28px 28px 0 0;overflow:hidden;pointer-events:none}
.fx-sheet i{position:absolute;inset:var(--aw-frame,20px);border-radius:var(--aw-r,32px);background:#FF4800}
html.fx-tumble .aw-hero .aw-mask{overflow:visible!important}
html.fx-tumble .aw-hero .aw-mask>span{transform:none!important;transition:none!important}
html.fx-tumble .aw-hero .fx-ch{animation:fxTumble 1s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i) * 16ms + 60ms)}
@keyframes fxTumble{from{opacity:0;transform:translateY(.75em) rotate(var(--r,14deg))}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){html.fx-tumble .aw-hero .fx-ch{animation:none}}
</style>"""
JS=r"""<script id="fx-js">(function(){
  var root=document.documentElement,body=document.body,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,desk=matchMedia('(min-width:768px)');
  var EASE='cubic-bezier(.76,0,.24,1)';
  var bar=document.querySelector('.bar'),badge=document.getElementById('badge');
  /* 고정 요소를 변형된 body 안에서도 제자리에 두기 */
  function pinFixed(on){[bar].forEach(function(el){if(!el)return;if(on){var r=el.getBoundingClientRect();el.style.position='absolute';el.style.top=(scrollY+r.top)+'px';el.style.left=r.left+'px';el.style.right='auto';el.style.width=r.width+'px'}else{el.style.position=el.style.top=el.style.left=el.style.right=el.style.width=''}});if(badge)badge.style.visibility=on?'hidden':''}
  var CLIP='';
  function clip(r){body.style.clipPath=CLIP.replace('R',r)}
  function frame(){body.style.setProperty('--fx-oy',(scrollY+innerHeight/2)+'px');
    CLIP='inset('+scrollY+'px 0px '+Math.max(0,body.scrollHeight-scrollY-innerHeight)+'px 0px round R)';clip('0.01px')}
  /* ---------- 메뉴 ---------- */
  var modal=document.getElementById('menu-modal'),closeBtn=document.getElementById('menu-close');
  if(modal){
    root.appendChild(modal);
    var timer=0,keepY=0;
    var sync=function(){
      var on=!modal.hidden&&desk.matches&&!reduce;
      clearTimeout(timer);
      if(on){
        var pw=modal.getBoundingClientRect().width||Math.min(460,Math.max(320,innerWidth*.28)),gap=Math.round(Math.min(24,innerWidth*.012));
        body.style.setProperty('--fx-s',((innerWidth-pw-gap*2)/innerWidth).toFixed(4));body.style.setProperty('--fx-gap',gap+'px');
        keepY=scrollY;frame();pinFixed(true);body.classList.add('fx-anim');void body.offsetWidth;
        body.style.borderRadius='0';requestAnimationFrame(function(){root.classList.add('fx-menu');clip('22px')});
      }else if(root.classList.contains('fx-menu')){
        if(Math.abs(scrollY-keepY)>1)scrollTo({top:keepY,behavior:'instant'});root.classList.remove('fx-menu');clip('0.01px');
        timer=setTimeout(function(){body.classList.remove('fx-anim');body.style.clipPath='';pinFixed(false);if(Math.abs(scrollY-keepY)>1)scrollTo({top:keepY,behavior:'instant'});requestAnimationFrame(function(){if(Math.abs(scrollY-keepY)>1)scrollTo({top:keepY,behavior:'instant'})});if(window.__fxGo){var g=window.__fxGo;window.__fxGo=null;g()}},380);
      }
    };
    body.style.transition='';
    new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['hidden']});
    /* 메뉴가 열린 동안 뒤 페이지는 스크롤되지 않게 */
    var block=function(e){if(!root.classList.contains('fx-menu'))return;if(e.target&&e.target.closest&&e.target.closest('#menu-modal'))return;e.preventDefault()};
    addEventListener('wheel',block,{passive:false});addEventListener('touchmove',block,{passive:false});
    addEventListener('keydown',function(e){if(!root.classList.contains('fx-menu'))return;if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Spacebar'].indexOf(e.key)>-1&&!(e.target.closest&&e.target.closest('input,textarea')))e.preventDefault()});
    addEventListener('scroll',function(){if((root.classList.contains('fx-menu')||body.classList.contains('fx-anim'))&&Math.abs(scrollY-keepY)>1)scrollTo({top:keepY,behavior:'instant'})},{passive:true});
    /* 줄어든 페이지를 누르면 닫기 */
    document.addEventListener('click',function(e){if(!root.classList.contains('fx-menu'))return;if(modal.contains(e.target))return;e.preventDefault();e.stopPropagation();closeBtn&&closeBtn.click()},true);
    /* 같은 페이지 안 링크: 닫힌 뒤에 이동 */
    modal.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"],a[href^="/#"]');if(!a||!root.classList.contains('fx-menu'))return;
      var h=a.getAttribute('href').replace(/^\//,'');if(a.getAttribute('href').charAt(0)==='/'&&location.pathname!=='/'&&location.pathname!=='/index.html')return;
      var t=h==='#top'?document.body:document.querySelector(h);if(!t)return;e.preventDefault();e.stopPropagation();
      window.__fxGo=function(){t===document.body?scrollTo({top:0,behavior:'smooth'}):t.scrollIntoView({behavior:'smooth'})};closeBtn&&closeBtn.click()},true);
  }
  /* ---------- 로고 ---------- */
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.bar a.mark');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    var href=a.getAttribute('href');var dest=(href==='#top'||href==='#'||!href)?(location.pathname+location.search):a.href;
    try{sessionStorage.setItem('aw-logo','1')}catch(_){}
    if(reduce){location.href=dest;return}
    if(modal&&!modal.hidden){modal.hidden=true}
    frame();pinFixed(true);body.style.transition='transform .55s '+EASE+',clip-path .55s '+EASE;void body.offsetWidth;
    root.classList.add('fx-leave');clip('26px');
    var sh=document.createElement('div');sh.className='fx-sheet';sh.innerHTML='<i></i>';root.appendChild(sh);
    sh.animate([{transform:'translateY(102%)',borderRadius:'28px 28px 0 0'},{transform:'translateY(0)',borderRadius:'0 0 0 0'}],{duration:720,delay:260,easing:EASE,fill:'forwards'}).onfinish=function(){location.href=dest};
    setTimeout(function(){location.href=dest},1400);
  },true);
  addEventListener('pageshow',function(e){if(e.persisted){root.classList.remove('fx-leave','fx-menu');body.style.transform=body.style.clipPath=body.style.transition='';pinFixed(false);var s=document.querySelector('.fx-sheet');if(s)s.remove()}});
  /* ---------- 홈 도착: 히어로 글자가 굴러 들어온다 ---------- */
  var flag=null;try{flag=sessionStorage.getItem('aw-logo');sessionStorage.removeItem('aw-logo')}catch(_){}
  var hero=document.querySelector('.aw-hero .aw-hl');
  if(flag){scrollTo(0,0);addEventListener('load',function(){scrollTo(0,0)},{once:true})}
  if(flag&&hero&&!reduce){
    var i=0;
    hero.querySelectorAll('.aw-h .aw-rv').forEach(function(rv){
      var walk=function(n){[].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){var t=c.textContent;if(!t.trim())return;var f=document.createDocumentFragment();
          t.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
            var ws=document.createElement('span');ws.className='fx-w';
            Array.from(w).forEach(function(ch){var s=document.createElement('span');s.className='fx-ch';s.textContent=ch;s.style.setProperty('--i',i);s.style.setProperty('--r',((i%3)-1)*14+'deg');i++;ws.appendChild(s)});f.appendChild(ws)});
          c.parentNode.replaceChild(f,c)}
        else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(rv)});
    root.classList.add('fx-tumble');setTimeout(function(){root.classList.remove('fx-tumble','fx-pre')},2400);
  }else{root.classList.remove('fx-pre');
  }
})()</script>"""
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<script id="fx-pre">.*?</script>\n?','',s,flags=re.S)
    s=re.sub(r'<style id="fx-css">.*?</style>\n?','',s,flags=re.S)
    s=re.sub(r'<script id="fx-js">.*?</script>\n?','',s,flags=re.S)
    s=s.replace('</head>',CSS+'\n</head>',1)
    i=s.rfind('</body>'); s=s[:i]+JS+'\n'+s[i:]
    open(f,'w',encoding='utf-8').write(s); print(f,'ok')
