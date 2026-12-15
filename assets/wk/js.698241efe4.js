
/* custom cursor everywhere (fine pointers): a dot that becomes an arrow on text links, a ring on controls and a label on case cards */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement;
  [].slice.call(document.querySelectorAll('a[href]')).forEach(function(a){
    if(!a.matches('.cta,.book,.mark,.btn,.menu-nav a,.bar nav a,.pp-real,.skip,.bc')&&!a.closest('.menu-modal'))a.classList.add('tl-link')});
  root.classList.add('has-cur');
  var c=document.createElement('div');c.className='cur';c.setAttribute('aria-hidden','true');c.innerHTML='<b><span>↗</span></b>';document.body.appendChild(c);
  var label=c.querySelector('span'),tx=-100,ty=-100,x=-100,y=-100,raf=0,mode='';
  var CARD={ja:'開く',en:'Open',ko:'열기'};
  function loop(){x+=(tx-x)*.3;y+=(ty-y)*.3;c.style.setProperty('--cx',x.toFixed(1)+'px');c.style.setProperty('--cy',y.toFixed(1)+'px');raf=(Math.abs(tx-x)+Math.abs(ty-y)>.2)?requestAnimationFrame(loop):0}
  function set(m,el){
    if(m===mode&&m!=='on')return;mode=m;c.classList.remove('on','ui','card');if(m)c.classList.add(m);
    if(m==='on'){var href=el.getAttribute('href')||'';label.textContent=(el.target==='_blank'||/^https?:/.test(href))?'↗':'→';label.style.setProperty('--rot',href.charAt(0)==='#'?'90deg':'0deg')}
    else if(m==='card'){label.textContent=CARD[root.dataset.lang]||CARD.en;label.style.setProperty('--rot','0deg')}
  }
  function pick(t){
    if(!t||!t.closest)return set('');
    var el;
    if((el=t.closest('.bc')))return set('card',el);
    if((el=t.closest('a.tl-link')))return set('on',el);
    if((el=t.closest('a[href],button,[role="button"],label,summary,select,.book')))return set('ui',el);
    set('');
  }
  addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;
    if(!c.classList.contains('vis')){x=tx;y=ty;c.classList.add('vis')}
    if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
  document.addEventListener('pointerover',function(e){if(e.pointerType==='mouse')pick(e.target)},{passive:true});
  addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')c.classList.add('down')},{passive:true});
  addEventListener('pointerup',function(){c.classList.remove('down')},{passive:true});
  document.documentElement.addEventListener('mouseleave',function(){c.classList.remove('vis')});
  document.documentElement.addEventListener('mouseenter',function(){c.classList.add('vis')});
  /* the sheet opens or closes under a still pointer: re-read what is under it */
  new MutationObserver(function(){setTimeout(function(){pick(document.elementFromPoint(tx,ty))},60)}).observe(root,{attributes:true,attributeFilter:['class','data-lang']});
  /* hero buttons lean toward the pointer, like the booking button */
  [].forEach.call(document.querySelectorAll('.hero-btn,.ft-cv'),function(hb){
    function cl(v,m){return Math.max(-m,Math.min(m,v)).toFixed(1)+'px'}
    hb.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=hb.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);hb.classList.add('mag');
      hb.style.setProperty('--mx',cl(dx*.25,12));hb.style.setProperty('--my',cl(dy*.35,8));hb.style.setProperty('--ix',cl(dx*.08,4));hb.style.setProperty('--iy',cl(dy*.12,3))});
    hb.addEventListener('pointerleave',function(){hb.classList.remove('mag');['--mx','--my','--ix','--iy'].forEach(function(k){hb.style.setProperty(k,'0px')})});
  });
  /* magnetic button */
  var b=document.querySelector('.book');if(!b)return;
  var R=110;
  function onMove(e){var r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),lim=R+Math.max(r.width,r.height)/2;
    if(d<lim){var k=1-d/lim;b.classList.add('mag');var cl=function(v,m){return Math.max(-m,Math.min(m,v)).toFixed(1)+'px'};b.style.setProperty('--mx',cl(dx*.3*(.4+k),22));b.style.setProperty('--my',cl(dy*.4*(.4+k),14));
      b.style.setProperty('--ix',cl(dx*.08,6));b.style.setProperty('--iy',cl(dy*.12,4))}
    else if(b.classList.contains('mag'))release()}
  function release(){b.classList.remove('mag');['--mx','--my','--ix','--iy'].forEach(function(k){b.style.setProperty(k,'0px')})}
  addEventListener('pointermove',function(e){if(e.pointerType==='mouse')onMove(e)},{passive:true});
  addEventListener('scroll',function(){if(b.classList.contains('mag'))release()},{passive:true});
})();
