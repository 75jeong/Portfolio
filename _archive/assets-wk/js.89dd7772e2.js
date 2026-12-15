
/* case studies: bento cards open a bottom sheet with the full case */
(function(){
  var sheet=document.getElementById('case-sheet');if(!sheet)return;
  var root=document.documentElement,store=document.querySelector('.case-store'),panel=sheet.querySelector('.sheet-panel'),bodyEl=sheet.querySelector('.sheet-body'),titleEl=document.getElementById('sheet-title');
  var ids=Array.prototype.map.call(document.querySelectorAll('.case-store > .case'),function(c){return c.id});
  var cur=null,lastFocus=null,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,closing=0;
  /* /work/<id> direct URLs: the same sheet, addressed by path instead of a hash */
  var pm=location.pathname.match(/^\/work\/([^\/]+)\/?$/),fromPath=!!(pm&&ids.indexOf(pm[1])>=0);
  function sheetURL(id){return fromPath?'/work/'+id:'#'+id}
  function art(id){return document.getElementById(id)}
  function mount(id){
    if(cur&&art(cur))store.appendChild(art(cur));
    var a=art(id);if(!a)return;
    a.classList.add('open','in');a.querySelectorAll('.step,.cs-media > *,.meta > *').forEach(function(e){e.classList.add('in')});
    var b=a.querySelector('.cmore');if(b)b.setAttribute('aria-expanded','true');
    bodyEl.appendChild(a);bodyEl.scrollTop=0;cur=id;
    var t=a.querySelector('h3');titleEl.innerHTML=t?t.innerHTML.replace(/<br\s*\/?>/g,' '):'';    if(window.rwPixel)window.rwPixel(a);
  }
  function open(id,push){
    if(ids.indexOf(id)<0)return;clearTimeout(closing);
    if(sheet.hidden){lastFocus=document.activeElement;sheet.hidden=false;root.classList.add('sheet-open');requestAnimationFrame(function(){requestAnimationFrame(function(){sheet.classList.add('on')})})}
    mount(id);panel.focus({preventScroll:true});
    if(push!==false){try{history.pushState({sheet:id,direct:0,path:fromPath?1:0},'',sheetURL(id))}catch(e){}}
  }
  function close(fromPop){
    if(sheet.hidden)return;sheet.classList.remove('on');panel.style.transform='';
    closing=setTimeout(function(){sheet.hidden=true;root.classList.remove('sheet-open');if(cur&&art(cur))store.appendChild(art(cur));cur=null;if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})},reduce?0:420);
    if(!fromPop&&history.state&&history.state.sheet){try{if(history.state.direct)history.replaceState(null,'',fromPath?'/':location.pathname+location.search);else history.back()}catch(e){}}
  }
  function step(d){if(!cur)return;var i=(ids.indexOf(cur)+d+ids.length)%ids.length;mount(ids[i]);try{history.replaceState({sheet:ids[i],direct:(history.state&&history.state.direct)?1:0,path:fromPath?1:0},'',sheetURL(ids[i]))}catch(e){}}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');
    if(a){var id=a.getAttribute('href').slice(1);if(ids.indexOf(id)>=0){e.preventDefault();open(id)}return}
    if(e.target.closest('[data-sheet-close]'))close();
    var s=e.target.closest('[data-sheet-step]');if(s)step(+s.dataset.sheetStep);
  });
  document.addEventListener('keydown',function(e){
    if(sheet.hidden)return;
    if(e.key==='Escape'){e.preventDefault();close()}
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.defaultPrevented&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
      var bk=document.getElementById('book-sheet');if(bk&&!bk.hidden)return;
      var tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select,[contenteditable],video,[role="slider"],[role="tablist"]'))return;
      if(tg&&tg!==panel&&tg.closest&&tg.closest('[tabindex="0"]'))return;
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);return}
    if(e.key==='Tab'){var f=panel.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])');if(!f.length)return;var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
  });
  addEventListener('popstate',function(e){if(e.state&&e.state.sheet)open(e.state.sheet,false);else close(true)});
  addEventListener('hashchange',function(){var id=location.hash.slice(1);if(ids.indexOf(id)>=0&&id!==cur)open(id,false)});
  /* drag the bar down to close (touch and mouse) */
  var bar=sheet.querySelector('.sheet-bar'),y0=null,dy=0;
  bar.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;y0=e.clientY;dy=0;panel.style.transition='none';bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',function(e){if(y0===null)return;dy=Math.max(0,e.clientY-y0);panel.style.transform='translateY('+dy+'px)'});
  function end(){if(y0===null)return;panel.style.transition='';y0=null;if(dy>120)close();else panel.style.transform=''}
  bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
  /* deep link: aftworks.com/#onepay or aftworks.com/work/onepay opens that case */
  var hid=location.hash.slice(1);
  if(ids.indexOf(hid)<0&&fromPath)hid=pm[1];
  if(ids.indexOf(hid)>=0){var go=function(){[].forEach.call(document.querySelectorAll('a.bc'),function(bc){io.observe(bc)})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})}
})();

