
/* METAJOB LP carousel: arrows, counter, mouse drag */
(function(){
  function setup(car){
    var t=car.querySelector('.mj-track'),sl=[].slice.call(t.children),cnt=car.querySelector('.mj-count'),pv=car.querySelector('.mj-prev'),nx=car.querySelector('.mj-next'),n=sl.length,cur=0;
    function pad(i){return(i<10?'0':'')+i}
    function upd(){var c=t.scrollLeft+t.clientWidth/2,best=0,bd=1e9;sl.forEach(function(s,i){var d=Math.abs(s.offsetLeft+s.offsetWidth/2-c);if(d<bd){bd=d;best=i}});cur=best;
      sl.forEach(function(s,i){s.classList.toggle('on',i===cur)});cnt.textContent=pad(cur+1)+' / '+pad(n);pv.disabled=cur===0;nx.disabled=cur===n-1}
    function go(i){i=Math.max(0,Math.min(n-1,i));var s=sl[i];t.scrollTo({left:s.offsetLeft-(t.clientWidth-s.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
    pv.addEventListener('click',function(){go(cur-1)});nx.addEventListener('click',function(){go(cur+1)});
    t.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});
    t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
    var x0=null,s0=0,moved=0;
    t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;x0=e.clientX;s0=t.scrollLeft;moved=0;t.classList.add('drag');t.setPointerCapture(e.pointerId)});
    t.addEventListener('pointermove',function(e){if(x0===null)return;moved=Math.abs(e.clientX-x0);t.scrollLeft=s0-(e.clientX-x0)});
    function end(){if(x0===null)return;x0=null;t.classList.remove('drag');upd();go(cur)}
    t.addEventListener('pointerup',end);t.addEventListener('pointercancel',end);
    addEventListener('resize',upd,{passive:true});upd();
    car._mjUpd=upd;
  }
  function init(){[].forEach.call(document.querySelectorAll('.mj-car'),function(c){if(!c._mj){c._mj=1;setup(c)}})}
  init();
  /* the case sheet moves the article in later; re-check sizes when it becomes visible */
  new MutationObserver(function(){[].forEach.call(document.querySelectorAll('.mj-car'),function(c){if(c._mjUpd)c._mjUpd()})}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
