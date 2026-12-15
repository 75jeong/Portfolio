
/* case studies carousel: buttons, counter, mouse drag; the track bleeds to both edges of the window */
(function(){
  var t=document.querySelector('#cases .bento-cases');if(!t)return;
  var sec=t.parentElement,prev=document.querySelector('.cc-prev'),next=document.querySelector('.cc-next'),cnt=document.querySelector('.cc-count'),all=[].slice.call(document.querySelectorAll('#cases .bc, #cases .ar')),cards=all;
  function edge(){var l=Math.max(0,Math.round(sec.getBoundingClientRect().left));t.style.setProperty('--edge',l+'px')}
  function step(){var c=cards[0];if(!c)return 300;var g=parseFloat(getComputedStyle(t).columnGap)||0;return c.getBoundingClientRect().width+g}
  function per(){var pd=parseFloat(getComputedStyle(t).paddingLeft)||0;return Math.max(1,Math.floor((t.clientWidth-2*pd+8)/step()))}
  function upd(){if(!prev||!next||!cnt)return;var s=step(),i=Math.round(t.scrollLeft/s),max=t.scrollWidth-t.clientWidth-2;prev.disabled=t.scrollLeft<=2;next.disabled=t.scrollLeft>=max;
    var a=Math.min(cards.length,i+1),b=Math.min(cards.length,i+per());cnt.textContent=(a<10?'0':'')+a+(b>a?'–'+(b<10?'0':'')+b:'')+' / '+cards.length}
  if(prev&&next&&cnt){prev.addEventListener('click',function(){t.scrollBy({left:-step()*per(),behavior:'smooth'})});
  next.addEventListener('click',function(){t.scrollBy({left:step()*per(),behavior:'smooth'})});
  t.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',function(){edge();upd()});edge();upd();}
  [].forEach.call(document.querySelectorAll('.ccf'),function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');
    [].forEach.call(document.querySelectorAll('.ccf'),function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});
    all.forEach(function(c){var ok=f==='all'||(' '+(c.getAttribute('data-tags')||'')+' ').indexOf(' '+f+' ')>=0;c.classList.toggle('off',!ok)});
    cards=all.filter(function(c){return !c.classList.contains('off')});t.scrollLeft=0;upd()})});
  var down=false,x0=0,s0=0,moved=false;
  t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;x0=e.clientX;s0=t.scrollLeft});
  addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-x0;if(!moved&&Math.abs(dx)>6){moved=true;t.classList.add('drag')}if(moved)t.scrollLeft=s0-dx});
  addEventListener('pointerup',function(){if(!down)return;down=false;if(moved){var s=step();t.classList.remove('drag');t.scrollTo({left:Math.round(t.scrollLeft/s)*s,behavior:'smooth'});t.addEventListener('click',function k(ev){ev.preventDefault();ev.stopPropagation();t.removeEventListener('click',k,true)},true);setTimeout(function(){moved=false},0)}});
})();
