
/* booking: open cal.com inside a bottom sheet instead of a new tab */
(function(){
  var sheet=document.getElementById('book-sheet');if(!sheet)return;
  var root=document.documentElement,panel=sheet.querySelector('.sheet-panel'),body=sheet.querySelector('.book-body'),frame=null,last=null,closing=0,
      reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,URL='https://cal.com/jeong75/30min';
  function open(push){
    clearTimeout(closing);
    if(!frame){frame=document.createElement('iframe');frame.className='book-frame';frame.title='Cal.com';frame.setAttribute('allow','payment');
      frame.addEventListener('load',function(){frame.classList.add('ok');var w=body.querySelector('.book-wait');if(w)w.remove()});frame.src=URL+'?embed=true&theme=dark&layout=month_view';body.appendChild(frame)}
    if(sheet.hidden){last=document.activeElement;sheet.hidden=false;root.classList.add('sheet-open');requestAnimationFrame(function(){requestAnimationFrame(function(){sheet.classList.add('on')})})}
    panel.focus({preventScroll:true});
    if(push!==false){try{history.pushState({book:1},'','#book')}catch(e){}}
  }
  function close(fromPop){
    if(sheet.hidden)return;sheet.classList.remove('on');panel.style.transform='';
    closing=setTimeout(function(){sheet.hidden=true;if(document.getElementById('case-sheet').hidden)root.classList.remove('sheet-open');if(last&&last.focus)last.focus({preventScroll:true})},reduce?0:420);
    if(!fromPop&&history.state&&history.state.book){try{history.back()}catch(e){}}
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-book-close]')){close();return}
    var a=e.target.closest&&e.target.closest('a[href^="'+URL+'"]');
    if(!a||a.hasAttribute('data-book-ext')||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();open();
  });
  document.addEventListener('keydown',function(e){if(!sheet.hidden&&e.key==='Escape'){e.preventDefault();close()}});
  addEventListener('popstate',function(e){if(e.state&&e.state.book)open(false);else close(true)});
  addEventListener('hashchange',function(){if(location.hash==='#book')open(false)});
  /* the custom cursor can't follow into the iframe: hide it there */
  body.addEventListener('mouseover',function(e){if(e.target===frame){var c=document.querySelector('.cur');if(c)c.classList.remove('vis')}});
  /* drag the bar down to close */
  var bar=sheet.querySelector('.sheet-bar'),y0=null,dy=0;
  bar.addEventListener('pointerdown',function(e){if(e.target.closest('button,a'))return;y0=e.clientY;dy=0;panel.style.transition='none';bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',function(e){if(y0===null)return;dy=Math.max(0,e.clientY-y0);panel.style.transform='translateY('+dy+'px)'});
  function end(){if(y0===null)return;panel.style.transition='';y0=null;if(dy>120)close();else panel.style.transform=''}
  bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
  if(location.hash==='#book'){var go=function(){try{history.replaceState({book:1},'','#book')}catch(e){}open(false)};if(root.classList.contains('loading'))addEventListener('pf:open',go,{once:true});else setTimeout(go,300)}
})();
