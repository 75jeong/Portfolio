
/* case thumbnails: on hover, the case's key images cut in every 0.5s, each wiping across the last */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  /* hand-picked key shots per case, cropped to fill the card: [src, object-position, zoom] */
  var REEL={"medimo-chat": [["/assets/work/mc-sp-top.webp", "50% 0%", 1], ["/assets/work/mc-sp-solution.webp", "50% 0%", 1], ["/assets/work/mc-sp-issues.webp", "50% 0%", 1], ["/assets/work/kv-medimo-chat.webp", "50% 50%", 1]], "rlwrld": [["/assets/work/hv-rlwrld-2.webp", "50% 50%", 1], ["/assets/work/hv-rlwrld-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-rlwrld-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-rlwrld.webp", "50% 50%", 1]], "yoki": [["/assets/work/hv-yoki-2.webp", "50% 50%", 1], ["/assets/work/hv-yoki-3.webp", "50% 50%", 1], ["/assets/work/hv-yoki-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-yoki.webp", "50% 50%", 1]], "pikabon": [["/assets/work/hv-pikabon-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pikabon-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pikabon-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-pikabon.webp", "50% 50%", 1]], "uline": [["/assets/work/hv-uline-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-uline-3.webp", "50% 50%", 1], ["/assets/work/hv-uline-4.v3.webp", "50% 50%", 1], ["/assets/work/th-uline.v3.webp", "50% 50%", 1]], "link": [["/assets/work/hv-link-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-link-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-link-4.v3.webp", "50% 50%", 1], ["/assets/work/th-link.v3.webp", "50% 50%", 1]], "workspot": [["/assets/work/hv-workspot-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-workspot-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-workspot-4.webp", "50% 50%", 1], ["/assets/work/kv-workspot.webp", "50% 50%", 1]], "shuttlepay": [["/assets/work/hv-shuttlepay-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-shuttlepay-3.webp", "50% 50%", 1], ["/assets/work/hv-shuttlepay-4.v3.webp", "50% 50%", 1], ["/assets/work/th-shuttlepay.v3.webp", "50% 50%", 1]], "pairs": [["/assets/work/hv-pairs-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pairs-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pairs-4.v3.webp", "50% 50%", 1], ["/assets/work/th-pairs.v3.webp", "50% 50%", 1]], "taxnap": [["/assets/work/hv-taxnap-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-taxnap-3.webp", "50% 50%", 1], ["/assets/work/hv-taxnap-4.v3.webp", "50% 50%", 1], ["/assets/work/th-taxnap.v3.webp", "50% 50%", 1]], "wealthpark": [["/assets/work/hv-wealthpark-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-wealthpark-3.webp", "50% 50%", 1], ["/assets/work/hv-wealthpark-4.webp", "50% 50%", 1], ["/assets/work/th-wealthpark.v3.webp", "50% 50%", 1]], "wplab": [["/assets/work/hv-wplab-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-wplab-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-wplab-4.webp", "50% 50%", 1], ["/assets/work/th-wplab.v3.webp", "50% 50%", 1]], "pokke": [["/assets/work/hv-pokke-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pokke-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pokke-4.webp", "50% 50%", 1], ["/assets/work/kv-pokke.webp", "50% 50%", 1]], "kyash": [["/assets/work/hv-kyash-2.v5.webp", "50% 50%", 1], ["/assets/work/hv-kyash-3.webp", "50% 50%", 1], ["/assets/work/hv-kyash-4.v3.webp", "50% 50%", 1], ["/assets/work/th-kyash.v4.webp", "50% 50%", 1]], "croc": [["/assets/work/hv-croc-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-croc-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-croc-4.v3.webp", "50% 50%", 1], ["/assets/work/th-croc.v3.webp", "50% 50%", 1]], "metajob": [["/assets/work/hv-metajob-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-metajob-3.webp", "50% 50%", 1], ["/assets/work/hv-metajob-4.v3.webp", "50% 50%", 1], ["/assets/work/metajob-th.webp", "50% 50%", 1]], "one": [["/assets/work/hv-one-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-one-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-one-4.v3.webp", "50% 50%", 1], ["/assets/work/one-th.webp", "50% 50%", 1]], "onepay": [["/assets/work/hv-onepay-2.webp", "50% 50%", 1], ["/assets/work/hv-onepay-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-onepay-4.v3.webp", "50% 50%", 1], ["/assets/work/onepay-th.webp", "50% 50%", 1]], "aeon": [["/assets/work/hv-aeon-2.webp", "50% 50%", 1], ["/assets/work/hv-aeon-3.webp", "50% 50%", 1], ["/assets/work/hv-aeon-4.webp", "50% 50%", 1], ["/assets/work/th-aeon.webp", "50% 50%", 1]], "cookpadvideo": [["/assets/work/hv-cookpadvideo-2.webp", "50% 50%", 1], ["/assets/work/hv-cookpadvideo-3.webp", "50% 50%", 1], ["/assets/work/hv-cookpadvideo-4.webp", "50% 50%", 1], ["/assets/work/th-cookpadvideo.webp", "50% 50%", 1]], "cookpad": [["/assets/work/hv-cookpad-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-cookpad-3.webp", "50% 50%", 1], ["/assets/work/hv-cookpad-4.webp", "50% 50%", 1], ["/assets/work/th-cookpad.v3.webp", "50% 50%", 1]], "logoideas": [["/assets/work/hv-logoideas-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-logoideas-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-logoideas-4.webp", "50% 50%", 1], ["/assets/work/th-logoideas.v3.webp", "50% 50%", 1]]};
  function pick(id,cover){
    if(REEL[id])return REEL[id].map(function(r){return {src:r[0],pos:r[1],z:r[2]}});
    var a=document.getElementById(id);if(!a)return[];
    var seen={},out=[],port=[];
    [].forEach.call(a.querySelectorAll('.cs-media img'),function(im){
      if(im.getAttribute('aria-hidden')==='true')return;
      var src=im.getAttribute('src');if(!src||seen[src]||src===cover||/\.svg$/.test(src))return;
      var w=+im.getAttribute('width')||0,h=+im.getAttribute('height')||0;if(w&&w<240)return;
      seen[src]=1;(h>w*1.2?port:out).push({src:src,pt:h>w*1.2});
    });
    var list=out.slice(0,5);for(var i=0;list.length<6&&i<port.length;i++)list.push(port[i]);
    return list;
  }
  [].forEach.call(document.querySelectorAll('a.bc'),function(bc){
    var media=bc.querySelector('.bc-media');if(!media)return;
    var reel=null,imgs=[],timer=0,k=0,z=3;
    function build(){
      var cv=media.querySelector('img'),list=pick(bc.dataset.case,cv&&cv.getAttribute('src'));if(list.length<2)return false;
      reel=document.createElement('span');reel.className='bc-reel';reel.setAttribute('aria-hidden','true');
      var bg=getComputedStyle(media).backgroundColor;if(bg&&bg!=='rgba(0, 0, 0, 0)')reel.style.setProperty('--reel-bg',bg);
      list.forEach(function(it){var im=new Image();im.alt='';im.decoding='async';im.src=it.src;if(im.decode)im.decode().catch(function(){});if(it.pt)im.className='pt';if(it.pos){im.style.objectPosition=it.pos;im.style.setProperty('--z',it.z||1)}reel.appendChild(im);imgs.push(im)});
      media.appendChild(reel);return true;
    }
    var cur=null;
    function ready(im){return im.complete&&im.naturalWidth>0}
    function step(){
      /* 아직 다 받지 못한 이미지는 건너뛴다 (로딩 중인 모습이 보이지 않게) */
      var im=null;for(var t=0;t<imgs.length;t++){var c=imgs[k%imgs.length];k++;if(ready(c)){im=c;break}}
      if(!im||im===cur)return;
      im.classList.remove('on','off');void im.offsetWidth;im.style.zIndex=z++;im.classList.add('on');
      if(cur){var o=cur;o.classList.remove('on');o.classList.add('off');setTimeout(function(){if(!o.classList.contains('on'))o.classList.remove('off')},700)}
      cur=im;
    }
    /* 카드가 화면에 가까워지면 미리 이미지를 받아 둔다 */
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();if(!reel)build()}},{rootMargin:'300px'});io.observe(bc)}
    bc.addEventListener('mouseenter',function(){
      if(!reel&&!build())return;
      bc.classList.add('reel-on');clearInterval(timer);k=0;step();timer=setInterval(step,1100);
    });
    bc.addEventListener('mouseleave',function(){
      bc.classList.remove('reel-on');clearInterval(timer);
      setTimeout(function(){if(!bc.classList.contains('reel-on')){imgs.forEach(function(o){o.classList.remove('on','off');o.style.zIndex=''});cur=null}},300);
    });
  });
})();
