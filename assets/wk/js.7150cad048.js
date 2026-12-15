
/* motion: scroll reveal, typewriter, count-up */
(function(){
  var root=document.documentElement;
  if(!root.classList.contains('motion'))return;
  window.__motionReady=true;
  var RV='.hero .who,.hero h1,.hero .lede,.facts,.draftnote,.sec-head > p,.pr,.meta > :not(.no),.step,.cs-media > *,.tl > li,.side > div,.flowkey';
  var LANGS=['ja','en','ko'];
  function shown(el){return el.getClientRects().length>0}
  function langSiblings(el){if(!el)return [];
    var isLang=LANGS.some(function(l){return el.classList.contains(l)});
    if(!isLang||!el.parentNode)return [el];
    return Array.prototype.filter.call(el.parentNode.children,function(c){
      return c.tagName===el.tagName&&LANGS.some(function(l){return c.classList.contains(l)})&&c.className.replace(/\b(ja|en|ko|in)\b/g,'').trim()===el.className.replace(/\b(ja|en|ko|in)\b/g,'').trim()});
  }
  function reveal(el,delay){if(!el)return;langSiblings(el).forEach(function(s){s.style.setProperty('--d',(delay||0)+'ms');s.classList.add('in')})}

  /* ---------- typewriter ---------- */
  function wrap(el){
    if(el.dataset.twWrapped)return;
    el.dataset.twWrapped='1';
    var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    nodes.forEach(function(t){
      if(!t.nodeValue.trim()){return}
      var frag=document.createDocumentFragment();
      Array.from(t.nodeValue).forEach(function(c){
        var s=document.createElement('span');s.className='ch';s.textContent=c;frag.appendChild(s)});
      t.parentNode.replaceChild(frag,t);
    });
    el.classList.add('tw');
  }
  function visibleText(el){return Array.prototype.filter.call(el.querySelectorAll('.ch'),shown).map(function(c){return c.textContent}).join('').replace(/\s+/g,' ').trim()}
  function label(el){if(el.tagName==='H2')el.setAttribute('aria-label',visibleText(el));else if(el.tagName==='H1'&&!el.hasAttribute('aria-label')){var c=el.cloneNode(true);c.querySelectorAll('br').forEach(function(b){b.replaceWith(' ')});el.setAttribute('aria-label',c.textContent.replace(/\s+/g,' ').trim())}}
  function type(el,opt){
    opt=opt||{};
    wrap(el);
    clearTimeout(el._twT);
    el.classList.remove('typed');
    var all=el.querySelectorAll('.ch');
    Array.prototype.forEach.call(all,function(c){c.classList.remove('on')});
    var chars=Array.prototype.filter.call(all,shown);
    var visible=chars.filter(function(c){return c.textContent.trim()}).length||1;
    var step=Math.max(opt.min||22,Math.min(opt.max||90,(opt.total||900)/visible));
    var i=0,prev=null,caret=el._caret;
    if(!caret){caret=el._caret=document.createElement('span');caret.className='tw-caret';caret.setAttribute('aria-hidden','true')}
    el.appendChild(caret);
    function place(c,atEnd){
      var op=caret.offsetParent||el,o=op.getBoundingClientRect(),r=c.getBoundingClientRect();
      var h=r.height;caret.style.height=(h*0.78)+'px';
      caret.style.transform='translate('+((atEnd?r.right:r.left)-o.left-op.clientLeft+1)+'px,'+(r.top-o.top-op.clientTop+h*0.12)+'px)';
    }
    if(chars[0])place(chars[0],false);
    caret.classList.remove('typing');
    el._twStarted=true;label(el);
    function tick(){
      if(i>=chars.length){
        caret.classList.remove('typing');
        if(prev&&opt.hold){el._twT=setTimeout(done,opt.hold)}else done();
        return}
      var c=chars[i++];c.classList.add('on');prev=c;
      caret.classList.add('typing');
      if(c.textContent.trim())place(c,true);
      var d=c.textContent.trim()?step*(0.6+Math.random()*0.8):0;
      if(/[、。,.!?・·]/.test(c.textContent))d+=step*3;
      el._twT=setTimeout(tick,d);
    }
    function done(){el.classList.add('typed');if(caret.parentNode)caret.remove();if(opt.after)opt.after()}
    el._twT=setTimeout(tick,opt.delay||0);
  }
  function finish(el){clearTimeout(el._twT);el.classList.add('typed');if(el._caret&&el._caret.parentNode)el._caret.remove();label(el)}

  /* ---------- count-up ---------- */
  function countUp(b,delay){
    var m=b.textContent.match(/^(\d+)(.*)$/);if(!m)return;
    var to=+m[1],suf=m[2],from=to>1000?to-10:0,dur=1300,t0;
    b.textContent=from+suf;
    setTimeout(function(){requestAnimationFrame(function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      b.textContent=Math.round(from+(to-from)*e)+suf;if(p<1)requestAnimationFrame(f)})},delay);
  }

  /* ---------- hero intro sequence ---------- */
  var heroV=document.querySelector('.hero-v'),video=document.querySelector('.hero-video');
  function vidOn(){heroV&&heroV.classList.add('vid-on')}
  var photo=document.querySelector('.hero .photo');
  function whenOpen(fn){if(!root.classList.contains('loading'))fn();else addEventListener('pf:open',fn,{once:true})}
  function onSeen(el,fn){if(!el||!('IntersectionObserver' in window))return fn();var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:.25});o.observe(el)}
  whenOpen(function(){onSeen(heroV,function(){
  if(video){video.addEventListener('playing',vidOn);if(!video.paused&&video.readyState>2)vidOn()}
  setTimeout(vidOn,1400);
  setTimeout(function(){photo&&photo.classList.add('in')},350);
  setTimeout(function(){var av=document.querySelector('.hero .avatar');if(av)av.classList.add('in');reveal(document.querySelector('.hero .who'),0)},150);
  function heroH1(){return Array.prototype.filter.call(document.querySelectorAll('.hero h1'),shown)[0]}
  function afterHero(){
    var ledes=Array.prototype.filter.call(document.querySelectorAll('.hero .lede'),function(p){return p.classList.contains(root.dataset.lang||'ja')});
    ledes.forEach(function(p,i){reveal(p,i*140)});
    var hc=document.querySelector('.hero-cta');if(hc)setTimeout(function(){hc.classList.add('in')},300);
    var dn=document.querySelector('.draftnote');if(dn)reveal(dn,700);
  }
  document.querySelectorAll('.hero h1').forEach(function(h){h.classList.add('in')});
  setTimeout(afterHero,1000);
  })});

  /* ---------- scroll reveal ---------- */
  var heroScope=document.querySelector('.hero');
  var targets=Array.prototype.filter.call(document.querySelectorAll(RV),function(el){return !heroScope.contains(el)});
  var io=new IntersectionObserver(function(entries){
    var k=0;
    entries.forEach(function(e){
      if(!e.isIntersecting)return;
      io.unobserve(e.target);
      if(e.target.classList.contains('in'))return;
      reveal(e.target,Math.min(k++,6)*90);
    });
  },{rootMargin:'0px 0px -8% 0px',threshold:0.12});
  targets.forEach(function(el){io.observe(el)});

  /* typewriter on scroll: section titles, case numbers, email */
  var twEls=document.querySelectorAll('.sec-head h2:not(.aw-big),.meta .no');
  var mailEl=document.querySelector('.copy-mail');
  twEls.forEach(wrap);
  var twio=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting)return;
      twio.unobserve(e.target);
      var el=e.target;
      if(el.matches('.sec-head h2'))type(el,{total:650,max:70,min:30,hold:900});
      else if(el.matches('.meta .no'))type(el,{total:600,max:40,min:18});
      else type(el,{delay:250,total:1100,max:45,min:22,hold:2200});
    });
  },{rootMargin:'0px 0px -12% 0px',threshold:0.6});
  twEls.forEach(function(el){if(el!==mailEl)twio.observe(el)});

  var contact=document.querySelector('.contact-v');
  if(contact){var cio=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;cio.disconnect();
    contact.classList.add('in');
    contact.querySelectorAll('.contact .label').forEach(function(l){reveal(l,250)});
    
    var bk=contact.querySelector('.book');if(bk)reveal(bk,800);
    var fc=contact.querySelector('.ft-cv');if(fc)reveal(fc,920);
    contact.querySelectorAll('.contact .links a').forEach(function(a,i){reveal(a,1000+i*90)});
    var f=contact.querySelector('footer');if(f)reveal(f,1300);
  },{threshold:0.3});cio.observe(contact)}

  /* ---------- language switch ---------- */
  new MutationObserver(function(){
    twEls.forEach(function(el){if(el._twStarted)finish(el)});
    document.querySelectorAll('.hero .lede').forEach(function(p){p.classList.add('in')});
  }).observe(root,{attributes:true,attributeFilter:['data-lang']});
})();
