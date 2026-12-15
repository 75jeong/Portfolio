
/* ===== awake layer: interactions ===== */
(function(){
  var root=document.documentElement,reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* Tokyo clock in the hero meta row */
  var ck=document.getElementById('aw-clock');
  function tick(){if(!ck)return;try{ck.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit'}).format(new Date())}catch(e){}}
  tick();setInterval(tick,15000);

  /* burger lines on the menu pill */
  var mb=document.getElementById('menu-open');
  if(mb&&!mb.querySelector('.aw-burger')){var bg=document.createElement('span');bg.className='aw-burger';bg.innerHTML='<i></i><i></i>';mb.appendChild(bg)}

  /* swap arrows on pills */
  ['.bar .cta','.contact-v .book','.contact-v .btn','.menu-foot .cta'].forEach(function(q){[].forEach.call(document.querySelectorAll(q),function(a){a.setAttribute('data-arrow','')})});
  [].forEach.call(document.querySelectorAll('[data-arrow]'),function(a){if(a.querySelector('.aw-sw'))return;var s=document.createElement('span');s.className='aw-sw';s.setAttribute('aria-hidden','true');s.innerHTML='<i>↗</i><i>↗</i>';a.appendChild(s)});

  /* rising titles: each line slides up out of a mask */
  [].forEach.call(document.querySelectorAll('.aw-rv'),function(el){
    if(el.dataset.split)return;el.dataset.split=1;
    var parts=el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML=parts.map(function(p,i){return '<span class="aw-mask"><span style="transition-delay:'+(i*90)+'ms">'+p+'</span></span>'}).join('');
  });
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.18}):null;
  function watch(q){[].forEach.call(document.querySelectorAll(q),function(el){if(io)io.observe(el);else el.classList.add('in')})}
  watch('.aw-big,.aw-cta,#how details.pr');
  /* hero lines rise once the loader is gone */
  function heroIn(){[].forEach.call(document.querySelectorAll('.aw-hero .aw-h'),function(h,i){setTimeout(function(){h.classList.add('in')},120+i*160)})}
  if(root.classList.contains('loading'))addEventListener('pf:open',heroIn,{once:true});else heroIn();
  setTimeout(heroIn,2600);
  /* fade-up for blocks */
  [].forEach.call(document.querySelectorAll('#now .principles .pr,.works tbody tr,#career .tl > li,#career .side > div'),function(el){el.classList.add('aw-up')});
  watch('.aw-up');

  /* statement panel: words light up and the guide lines draw as you scroll through it */
  var st=document.querySelector('.aw-stmt'),words=[];
  if(st){
    [].forEach.call(st.querySelectorAll('.aw-words > span'),function(sp){
      var lang=sp.className;var walk=function(node){
        [].slice.call(node.childNodes).forEach(function(n){
          if(n.nodeType===3){var t=n.textContent;if(!t.trim()){return}
            var toks=lang==='ja'?t.split(''):t.split(/(\s+)/);
            var f=document.createDocumentFragment();
            toks.forEach(function(tk){if(/^\s+$/.test(tk)||tk===''){f.appendChild(document.createTextNode(tk));return}var w=document.createElement('span');w.className='w';w.textContent=tk;f.appendChild(w)});
            n.parentNode.replaceChild(f,n)}
          else if(n.nodeType===1)walk(n)})};
      walk(sp)});
    var lines=st.querySelector('.aw-lines');
    var onScroll=function(){
      var r=st.getBoundingClientRect(),vh=innerHeight;
      var p=Math.max(0,Math.min(1,(vh*.85-r.top)/(r.height*.75)));
      if(lines)lines.style.setProperty('--lp',reduce?1:Math.min(1,p*1.4).toFixed(3));
      var vis=[].filter.call(st.querySelectorAll('.aw-words .w'),function(w){return w.offsetParent});
      var n=Math.round(vis.length*Math.min(1,p*1.25));
      vis.forEach(function(w,i){w.classList.toggle('on',reduce||i<n)});
    };
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
    [].forEach.call(document.querySelectorAll('[data-lang],.menu-lang'),function(b){b.addEventListener('click',function(){setTimeout(onScroll,30)})});
  }

  /* booking badge: also step aside when the contact panel (with the footer) comes in */
  var bdg=document.getElementById('badge'),cv=document.querySelector('section.contact-v');
  if(bdg&&cv&&'IntersectionObserver' in window)new IntersectionObserver(function(es){bdg.classList.toggle('hide-foot',es[0].isIntersecting)},{threshold:0}).observe(cv);
  /* nav pills turn dark once the hero is behind */
  var hero=document.querySelector('.aw-hero');
  if(hero&&'IntersectionObserver' in window){new IntersectionObserver(function(es){root.classList.toggle('aw-past',!es[0].isIntersecting)},{rootMargin:'-80px 0px 0px 0px'}).observe(hero)}

  /* case grid: every second visible tile drops into the right column */
  var grid=document.querySelector('#cases .bento-cases');
  function stagger(){if(!grid||grid.classList.contains('aw-feat'))return;var k=0,two=innerWidth>760;[].forEach.call(grid.querySelectorAll('.bc'),function(c){
    if(c.classList.contains('off')||c.classList.contains('aw-more')){c.style.gridRow=c.style.gridColumn='';return}
    var pair=Math.floor(k/2),right=k%2===1;
    /* each tile spans two half-rows; the right column starts one half-row lower, so tiles stagger without overlapping */
    if(two){c.style.gridColumn=right?'2':'1';c.style.gridRow=(pair*2+(right?2:1))+' / span 2';c.style.setProperty('--aw-x',right?(pair%2?'7.1vw':'16.2vw'):(pair%2?'15.3vw':'8.9vw'))}else{c.style.gridColumn=c.style.gridRow=''}
    c.classList.toggle('aw-right',right);k++})}
  addEventListener('resize',function(){clearTimeout(window.__awst);window.__awst=setTimeout(stagger,150)});
  stagger();[].forEach.call(document.querySelectorAll('.ccf'),function(b){b.addEventListener('click',function(){setTimeout(stagger,20)})});
  if(grid){[].forEach.call(grid.querySelectorAll('.bc'),function(c){c.classList.add('aw-up')});watch('#cases .bento-cases .bc')}
  /* reveal grows from where the cursor enters the image */
  if(grid&&fine){[].forEach.call(grid.querySelectorAll('.bc'),function(c){var m=c.querySelector('.bc-media');if(!m)return;
    function at(e){var r=m.getBoundingClientRect();m.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');m.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')}
    c.addEventListener('pointerenter',at);c.addEventListener('pointermove',at)})}

  /* principles: always open, stacked; summaries do not toggle */
  [].forEach.call(document.querySelectorAll('#how details.pr'),function(d,i){d.open=true;d.style.setProperty('--i',i);d.style.setProperty('--rot',((i-1)*-1.1)+'deg');
    var su=d.querySelector('summary');if(su){su.addEventListener('click',function(e){e.preventDefault()});su.setAttribute('tabindex','-1')}});

  /* case tiles: no 3D tilt in this layer, the awake hover is scale + cross-fade only */
  window.__lgApply=function(c){c.style.transform=''};[].forEach.call(document.querySelectorAll('#cases .bc'),function(c){c.classList.remove('hv')});

  /* hero coins: float, collide, get pushed by the cursor, can be thrown */
  var box=document.querySelector('.aw-coins');
  if(box){
    var svg='<svg class="aw-coin-l" viewBox="0 0 3406 1004" aria-hidden="true"><use href="#aktw"/></svg>';
    var TOP=86,mob=innerWidth<761,N=mob?5:9,C=[],W=0,H=0,mx=-999,my=-999,drag=null,last=0;
    /* on phones the copy fills the top half, so the coins stay in the photo area below it */
    var ph=document.querySelector('.aw-photo'),mt=document.querySelector('.aw-meta'),FX=-9999,FY=-9999,FRX=0,FRY=0;
    function face(c){var ax=FRX+c.r,ay=FRY+c.r,dx=(c.x-FX)/ax,dy=(c.y-FY)/ay,d=Math.sqrt(dx*dx+dy*dy);if(d>=1)return;if(d<1e-3){dx=1;dy=0;d=1}var nx=dx/d,ny=dy/d;c.x=FX+nx*ax;c.y=FY+ny*ay;var gx=nx/ax,gy=ny/ay,gl=Math.sqrt(gx*gx+gy*gy);gx/=gl;gy/=gl;var vn=c.vx*gx+c.vy*gy;if(vn<0){c.vx-=1.8*vn*gx;c.vy-=1.8*vn*gy}}
    function size(){var r=box.getBoundingClientRect();W=r.width;
      if(innerWidth<761&&ph){var pr=ph.getBoundingClientRect();var sd=document.querySelector('.aw-side');TOP=Math.max(86,pr.top-r.top+20,sd?sd.getBoundingClientRect().bottom-r.top+24:0);H=(mt?mt.getBoundingClientRect().top:r.bottom)-r.top-6}
      else{TOP=86;H=r.height}
      /* face zone: the head sits at 43% / 15.5% of photo-hi.webp, about 44% x 28% of it */
      if(ph){var q=ph.getBoundingClientRect();FX=q.left-r.left+q.width*.43;FY=q.top-r.top+q.height*.155;FRX=q.width*.23+10;FRY=q.height*.15+10}
      C.forEach(function(c){if(c.y<TOP+c.r)c.y=TOP+c.r+Math.random()*Math.max(1,H-TOP-2*c.r)})}
    size();addEventListener('resize',size);addEventListener('load',size);setTimeout(size,800);
    for(var i=0;i<N;i++){var rr=mob?22+Math.random()*10:Math.max(34,Math.min(56,innerWidth*.029))+Math.random()*Math.max(18,Math.min(30,innerWidth*.016)),el=document.createElement('span');el.className='aw-coin'+(i%2?' dk':'');el.style.width=el.style.height=(rr*2)+'px';el.innerHTML=svg;box.appendChild(el);
      C.push({el:el,r:rr,x:rr+Math.random()*(W-2*rr),y:TOP+rr+Math.random()*Math.max(1,(mob?H-TOP:H*.55)-2*rr),vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,a:Math.random()*360,va:(Math.random()-.5)*.4})}
    box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(drag){drag.vx=(mx-drag.x)*.5;drag.vy=(my-drag.y)*.5;drag.x=mx;drag.y=my}});
    box.addEventListener('pointerleave',function(){mx=my=-999});
    hero.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
    C.forEach(function(c){c.el.addEventListener('pointerdown',function(e){drag=c;c.el.setPointerCapture(e.pointerId)});c.el.addEventListener('pointerup',function(){drag=null});c.el.addEventListener('pointercancel',function(){drag=null});c.el.addEventListener('pointermove',function(e){if(drag!==c)return;var r=box.getBoundingClientRect();var nx=e.clientX-r.left,ny=e.clientY-r.top;c.vx=(nx-c.x)*.6;c.vy=(ny-c.y)*.6;c.x=nx;c.y=ny})});
    var visible=true;if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting},{}).observe(box);
    /* intro: coins drop in from above and bounce on the floor of their area, then settle into the floating motion */
    var DROP={on:false,t0:0,end:0};
    /* intro: coins pop in where they float, scaling from 0 with a springy overshoot, one after another */
    var POP={t0:0};C.forEach(function(c,i){c.pd=i*90+Math.random()*70;c.ps=reduce?1:0;if(!reduce){c.el.style.transform='scale(.6)';c.el.style.opacity='0'}});
    function popStart(){if(!POP.t0)POP.t0=performance.now()}
    if(reduce)POP.t0=1;else if(root.classList.contains('loading'))addEventListener('pf:open',function(){setTimeout(popStart,300)},{once:true});else setTimeout(popStart,400);
    setTimeout(popStart,3000);
    /* pop-in: from 60% size and transparent (never from nothing), springy overshoot, then settle */
    function popScale(c,now){if(c.ps>=1)return 1;if(!POP.t0)return .6;var t=(now-POP.t0-c.pd)/850;if(t<=0)return .6;if(t>=1){c.ps=1;c.el.style.opacity='';return 1}
      c.el.style.opacity=Math.min(1,t/.16).toFixed(3);return Math.max(.6,1-Math.cos(t*Math.PI*3.2)*Math.exp(-5.2*t))}
    if(DROP.on){C.forEach(function(c,i){c.delay=i*110+Math.random()*90;c.x=c.r+Math.random()*Math.max(1,W-2*c.r);c.y=(mob?TOP-c.r-20:TOP-c.r-60)-Math.random()*(mob?40:160);c.vx=(Math.random()-.5)*2.2;c.vy=0;c.el.style.opacity='0'})}
    function dropStart(){if(!DROP.on||DROP.t0)return;DROP.t0=performance.now();DROP.end=DROP.t0+C.length*110+2200}
    if(root.classList.contains('loading'))addEventListener('pf:open',function(){setTimeout(dropStart,350)},{once:true});else setTimeout(dropStart,450);
    setTimeout(dropStart,3200);
    function step(t){
      var now=performance.now(),intro=DROP.on&&(!DROP.t0||now<DROP.end);
      if(intro&&visible){
        var g=.55*Math.max(.7,Math.min(1.3,H/700));
        C.forEach(function(c){
          if(!DROP.t0||now<DROP.t0+c.delay||c===drag)return;
          if(c.el.style.opacity==='0'){c.el.style.transition='opacity .25s';c.el.style.opacity='1'}
          /* keeps bouncing: the cursor knocks coins up, and resting coins hop now and then */
          var mdx=c.x-mx,mdy=c.y-my,md=Math.sqrt(mdx*mdx+mdy*mdy),MR=c.r+80;
          if(md<MR&&md>0){var mf=(MR-md)/MR*2.2;c.vx+=mdx/md*mf;c.vy+=mdy/md*mf-mf*.6}
          var fl=H-c.r;
          c.vy+=g;c.vx*=.992;c.x+=c.vx;c.y+=c.vy;c.a+=c.vx*1.6;
          if(c.x<c.r){c.x=c.r;c.vx=Math.abs(c.vx)*.7}if(c.x>W-c.r){c.x=W-c.r;c.vx=-Math.abs(c.vx)*.7}
          if(c.y>fl){c.y=fl;c.vy=-Math.abs(c.vy)*.62;c.vx*=.9;if(Math.abs(c.vy)<1.1)c.vy=0}if(c.y<c.r-40){c.y=c.r-40;c.vy=Math.abs(c.vy)*.5}
        });
        for(var i=0;i<C.length;i++)for(var j=i+1;j<C.length;j++){var a=C[i],b=C[j];if(a.el.style.opacity==='0'||b.el.style.opacity==='0')continue;var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy),m=a.r+b.r;
          if(d<m&&d>0){var o=(m-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;var p=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(p>0){a.vx-=p*nx*.7;a.vy-=p*ny*.7;b.vx+=p*nx*.7;b.vy+=p*ny*.7}}}
        C.forEach(face);
        C.forEach(function(c){c.el.style.transform='translate3d('+(c.x-c.r).toFixed(1)+'px,'+(c.y-c.r).toFixed(1)+'px,0) rotate('+c.a.toFixed(1)+'deg)'});
        return requestAnimationFrame(step);
      }
      if(DROP.on&&!DROP.done){DROP.done=1;C.forEach(function(c){c.el.style.opacity='1';
        /* drift back up to a spot in the usual floating layout (velocity that the .985 damping turns into that distance) */
        var k=0,tx,ty;do{tx=c.r+Math.random()*Math.max(1,W-2*c.r);ty=TOP+c.r+Math.random()*Math.max(1,(mob?H-TOP:H*.62)-2*c.r);k++}
        while(k<30&&FRX&&Math.pow((tx-FX)/(FRX+c.r),2)+Math.pow((ty-FY)/(FRY+c.r),2)<1.2);
        c.vx=(tx-c.x)*.015;c.vy=(ty-c.y)*.015})}
      if(visible&&!reduce){
        C.forEach(function(c){
          if(c!==drag){
            var dx=c.x-mx,dy=c.y-my,d=Math.sqrt(dx*dx+dy*dy),R=c.r+90;
            if(d<R&&d>0){var f=(R-d)/R*1.6;c.vx+=dx/d*f;c.vy+=dy/d*f;c.va+=(dx>0?1:-1)*f*.6}
            c.vx*=.985;c.vy*=.985;c.va*=.98;
            c.vx+=(Math.random()-.5)*.03;c.vy+=(Math.random()-.5)*.03;
            c.x+=c.vx;c.y+=c.vy;c.a+=c.va+c.vx*.4;
            if(c.x<c.r){c.x=c.r;c.vx=Math.abs(c.vx)*.8}if(c.x>W-c.r){c.x=W-c.r;c.vx=-Math.abs(c.vx)*.8}
            if(c.y<c.r+TOP){c.y=c.r+TOP;c.vy=Math.abs(c.vy)*.8}if(c.y>H-c.r){c.y=H-c.r;c.vy=-Math.abs(c.vy)*.8}
          }
        });
        for(var i=0;i<C.length;i++)for(var j=i+1;j<C.length;j++){var a=C[i],b=C[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy),m=a.r+b.r;
          if(d<m&&d>0){var o=(m-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;var p=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(p>0){a.vx-=p*nx*.9;a.vy-=p*ny*.9;b.vx+=p*nx*.9;b.vy+=p*ny*.9}}}
      }
      C.forEach(face);
      var pnow=performance.now();
      C.forEach(function(c){var k=popScale(c,pnow);c.el.style.transform='translate3d('+(c.x-c.r).toFixed(1)+'px,'+(c.y-c.r).toFixed(1)+'px,0) rotate('+c.a.toFixed(1)+'deg)'+(c.ps<1||k!==1?' scale('+Math.max(0,k).toFixed(3)+')':'')});
      requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
})();

/* hero: a line ties the left half of the headline to the right half, so it reads as one sentence */
(function(){
  var hero=document.querySelector('.aw-hero');if(!hero)return;
  var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('class','aw-tie');svg.setAttribute('aria-hidden','true');
  var ln=document.createElementNS(NS,'line'),d1=document.createElementNS(NS,'circle'),d2=document.createElementNS(NS,'circle');
  d1.setAttribute('r','4');d2.setAttribute('r','4');svg.appendChild(ln);svg.appendChild(d1);svg.appendChild(d2);hero.appendChild(svg);
  function vis(sel){var lang=document.documentElement.dataset.lang||'ja';return document.querySelector(sel+' .'+lang)}
  /* glyph boxes only: walk the text nodes so block wrappers (the rising masks) do not widen the boxes */
  function rects(el){var out=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n;while(n=w.nextNode()){if(!n.textContent.trim())continue;var r=document.createRange();r.selectNodeContents(n);[].forEach.call(r.getClientRects(),function(x){if(x.width>2)out.push(x)})}
    out.sort(function(a,b){return a.top-b.top||a.left-b.left});return out}
  function place(){
    if(innerWidth<761){svg.style.display='none';return}
    var L=vis('.aw-l'),Rt=vis('.aw-r');if(!L||!Rt){svg.style.display='none';return}
    var a=rects(L),b=rects(Rt);if(!a.length||!b.length)return;
    var lt=a[a.length-1].top,la=a.filter(function(x){return Math.abs(x.top-lt)<4}).reduce(function(m,x){return x.right>m.right?x:m}),rt0=b[0].top,rb=b.filter(function(x){return Math.abs(x.top-rt0)<4}).reduce(function(m,x){return x.left<m.left?x:m}),h=hero.getBoundingClientRect(),g=Math.max(18,innerWidth*.014);
    /* a level line: it runs at the height of the left half and stops at the right-hand line closest to that height */
    var cy=la.top+la.height*.52,hit=b.filter(function(x){return x.top<=cy&&x.bottom>=cy}),near=hit.length?hit[0]:b.reduce(function(m,x){return Math.abs(x.top+x.height/2-cy)<Math.abs(m.top+m.height/2-cy)?x:m});
    var nt=near.top;rb=b.filter(function(x){return Math.abs(x.top-nt)<4}).reduce(function(m,x){return x.left<m.left?x:m});
    var x1=la.right-h.left+g,y1=cy-h.top,x2=rb.left-h.left-g,y2=y1;
    if(x2-x1<40){svg.style.display='none';return}
    svg.style.display='';svg.setAttribute('width',h.width);svg.setAttribute('height',h.height);svg.setAttribute('viewBox','0 0 '+h.width+' '+h.height);
    ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',x2);ln.setAttribute('y2',y2);
    d1.setAttribute('cx',x1);d1.setAttribute('cy',y1);d2.setAttribute('cx',x2);d2.setAttribute('cy',y2);
    var len=Math.hypot(x2-x1,y2-y1);ln.style.strokeDasharray=len;
    /* before the draw-in, hide the line instantly: animating the offset here made it flash in and retract first */
    if(!svg.classList.contains('on')){ln.style.transition='none';ln.style.strokeDashoffset=len;ln.getBoundingClientRect();ln.style.transition=''}
  }
  /* the headline lines rise into place first; measure after they have settled, then draw */
  var shown=false;function show(){if(shown)return;shown=true;setTimeout(function(){place();requestAnimationFrame(function(){svg.classList.add('on');ln.style.strokeDashoffset=0})},1300)}
  [].forEach.call(document.querySelectorAll('.aw-hero .aw-mask > span'),function(sp){sp.addEventListener('transitionend',function(){if(shown)place()})});
  addEventListener('resize',function(){clearTimeout(window.__awtie);window.__awtie=setTimeout(place,120)});
  [].forEach.call(document.querySelectorAll('[data-lang],.menu-lang button,.lang button'),function(b){b.addEventListener('click',function(){setTimeout(place,60)})});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
  var root=document.documentElement;
  if(root.classList.contains('loading'))addEventListener('pf:open',function(){setTimeout(show,500)},{once:true});else setTimeout(show,600);
  setTimeout(show,3400);setTimeout(place,5200);
  new MutationObserver(function(){setTimeout(place,40)}).observe(root,{attributes:true,attributeFilter:['data-lang']});
})();

/* CASE STUDIES title: outline fills left to right as it scrolls into view */
(function(){
  var hs=[].slice.call(document.querySelectorAll('#cases h2.aw-big,#how h2.aw-big'));if(!hs.length)return;
  var raf=0;
  function upd(){raf=0;var vh=innerHeight;hs.forEach(function(h){var r=h.getBoundingClientRect();
    var p=(vh*.92-r.top)/(vh*.92-vh*.22);p=Math.max(0,Math.min(1,p));
    h.style.setProperty('--fp',(p*100).toFixed(1)+'%')})}
  function req(){if(!raf)raf=requestAnimationFrame(upd)}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
})();

window.__REEL={"rlwrld": [["/assets/work/hv-rlwrld-2.webp", "50% 50%", 1], ["/assets/work/hv-rlwrld-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-rlwrld-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-rlwrld.webp", "50% 50%", 1]], "yoki": [["/assets/work/hv-yoki-2.webp", "50% 50%", 1], ["/assets/work/hv-yoki-3.webp", "50% 50%", 1], ["/assets/work/hv-yoki-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-yoki.webp", "50% 50%", 1]], "pikabon": [["/assets/work/hv-pikabon-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pikabon-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pikabon-4.v3.webp", "50% 50%", 1], ["/assets/work/kv-pikabon.webp", "50% 50%", 1]], "uline": [["/assets/work/hv-uline-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-uline-3.webp", "50% 50%", 1], ["/assets/work/hv-uline-4.v3.webp", "50% 50%", 1], ["/assets/work/th-uline.v3.webp", "50% 50%", 1]], "link": [["/assets/work/hv-link-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-link-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-link-4.v3.webp", "50% 50%", 1], ["/assets/work/th-link.v3.webp", "50% 50%", 1]], "workspot": [["/assets/work/hv-workspot-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-workspot-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-workspot-4.webp", "50% 50%", 1], ["/assets/work/kv-workspot.webp", "50% 50%", 1]], "shuttlepay": [["/assets/work/hv-shuttlepay-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-shuttlepay-3.webp", "50% 50%", 1], ["/assets/work/hv-shuttlepay-4.v3.webp", "50% 50%", 1], ["/assets/work/th-shuttlepay.v3.webp", "50% 50%", 1]], "pairs": [["/assets/work/hv-pairs-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pairs-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pairs-4.v3.webp", "50% 50%", 1], ["/assets/work/th-pairs.v3.webp", "50% 50%", 1]], "taxnap": [["/assets/work/hv-taxnap-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-taxnap-3.webp", "50% 50%", 1], ["/assets/work/hv-taxnap-4.v3.webp", "50% 50%", 1], ["/assets/work/th-taxnap.v3.webp", "50% 50%", 1]], "wealthpark": [["/assets/work/hv-wealthpark-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-wealthpark-3.webp", "50% 50%", 1], ["/assets/work/hv-wealthpark-4.webp", "50% 50%", 1], ["/assets/work/th-wealthpark.v3.webp", "50% 50%", 1]], "wplab": [["/assets/work/hv-wplab-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-wplab-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-wplab-4.webp", "50% 50%", 1], ["/assets/work/th-wplab.v3.webp", "50% 50%", 1]], "pokke": [["/assets/work/hv-pokke-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-pokke-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-pokke-4.webp", "50% 50%", 1], ["/assets/work/kv-pokke.webp", "50% 50%", 1]], "kyash": [["/assets/work/hv-kyash-2.v5.webp", "50% 50%", 1], ["/assets/work/hv-kyash-3.webp", "50% 50%", 1], ["/assets/work/hv-kyash-4.v3.webp", "50% 50%", 1], ["/assets/work/th-kyash.v4.webp", "50% 50%", 1]], "croc": [["/assets/work/hv-croc-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-croc-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-croc-4.v3.webp", "50% 50%", 1], ["/assets/work/th-croc.v3.webp", "50% 50%", 1]], "metajob": [["/assets/work/hv-metajob-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-metajob-3.webp", "50% 50%", 1], ["/assets/work/hv-metajob-4.v3.webp", "50% 50%", 1], ["/assets/work/metajob-th.webp", "50% 50%", 1]], "one": [["/assets/work/hv-one-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-one-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-one-4.v3.webp", "50% 50%", 1], ["/assets/work/one-th.webp", "50% 50%", 1]], "onepay": [["/assets/work/hv-onepay-2.webp", "50% 50%", 1], ["/assets/work/hv-onepay-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-onepay-4.v3.webp", "50% 50%", 1], ["/assets/work/onepay-th.webp", "50% 50%", 1]], "aeon": [["/assets/work/hv-aeon-2.webp", "50% 50%", 1], ["/assets/work/hv-aeon-3.webp", "50% 50%", 1], ["/assets/work/hv-aeon-4.webp", "50% 50%", 1], ["/assets/work/th-aeon.webp", "50% 50%", 1]], "cookpadvideo": [["/assets/work/hv-cookpadvideo-2.webp", "50% 50%", 1], ["/assets/work/hv-cookpadvideo-3.webp", "50% 50%", 1], ["/assets/work/hv-cookpadvideo-4.webp", "50% 50%", 1], ["/assets/work/th-cookpadvideo.webp", "50% 50%", 1]], "cookpad": [["/assets/work/hv-cookpad-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-cookpad-3.webp", "50% 50%", 1], ["/assets/work/hv-cookpad-4.webp", "50% 50%", 1], ["/assets/work/th-cookpad.v3.webp", "50% 50%", 1]], "logoideas": [["/assets/work/hv-logoideas-2.v3.webp", "50% 50%", 1], ["/assets/work/hv-logoideas-3.v3.webp", "50% 50%", 1], ["/assets/work/hv-logoideas-4.webp", "50% 50%", 1], ["/assets/work/th-logoideas.v3.webp", "50% 50%", 1]]};
/* case cards: hover frames change with a flowing wave (WebGL), one shared canvas moves into the hovered card */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  var R=window.__REEL||{};
  var cv=document.createElement('canvas');cv.className='aw-rip';cv.setAttribute('aria-hidden','true');
  var gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false,alpha:true});
  if(!gl)return;
  document.documentElement.classList.add('aw-gl');
  var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS=['precision mediump float;',
  'uniform sampler2D tA,tB;uniform vec2 res,sA,sB,oA,oB;uniform float zA,zB,prog,time;uniform vec3 bg;',
  /* cover-fit: s = visible part of the image, o = object-position */
  'vec2 fit(vec2 uv,vec2 s,vec2 o,float z){vec2 k=s/z;return uv*k+(1.-k)*o;}',
  'vec3 smp(sampler2D t,vec2 uv){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return bg;vec4 c=texture2D(t,uv);return mix(bg,c.rgb,c.a);}',
  'void main(){vec2 uv=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);',
  ' float front=mix(1.25,-.25,prog);',
  ' float wave=.07*sin(uv.y*7.+time*2.6)+.035*sin(uv.y*17.-time*4.1);',
  ' float d=uv.x+wave-front;',
  ' float m=smoothstep(-.11,.11,d);',
  ' float rip=sin(d*46.-time*9.)*exp(-abs(d)*7.)*sin(3.14159*prog);',
  ' vec2 off=vec2(rip*.018,rip*.011)+vec2(0.,.006*sin(uv.x*12.+time*3.))*sin(3.14159*prog);',
  ' vec3 a=smp(tA,fit(uv+off*(1.-m),sA,oA,zA));',
  ' vec3 b=smp(tB,fit(uv-off*m,sB,oB,zB));',
  ' gl_FragColor=vec4(mix(a,b,m),1.);}'].join('\n');
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.documentElement.classList.remove('aw-gl');return}
  gl.useProgram(pr);
  var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var U={};['tA','tB','res','sA','sB','oA','oB','zA','zB','prog','time','bg'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  gl.uniform1i(U.tA,0);gl.uniform1i(U.tB,1);
  var cache={};
  function tex(src,cb){var c=cache[src];if(c){if(c.ok)cb(c);else c.q.push(cb);return}
    c=cache[src]={q:[cb]};var im=new Image();im.decoding='async';im.onload=function(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);c.t=t;c.w=im.naturalWidth;c.h=im.naturalHeight;c.ok=1;c.q.forEach(function(f){f(c)});c.q=[]};
    im.src=src}
  function pos(s){var m=(s||'50% 50%').split(' ');return [parseFloat(m[0])/100,parseFloat(m[1]||m[0])/100]}
  var cur=null,raf=0,A=null,B=null,t0=0,phase=0,k=0,list=[],bgc=[0,0,0],W=0,H=0;
  var DUR=window.__RIP_DUR||700,HOLD=750;
  function setFrame(slot,f){var c=f.c;var ca=W/H,ia=c.w/c.h,s=ia>ca?[ca/ia,1]:[1,ia/ca];var o=pos(f.pos);
    gl.activeTexture(slot?gl.TEXTURE1:gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,c.t);
    gl.uniform2f(slot?U.sB:U.sA,s[0],s[1]);gl.uniform2f(slot?U.oB:U.oA,o[0],o[1]);gl.uniform1f(slot?U.zB:U.zA,f.z||1)}
  function frame(now){
    if(!cur){raf=0;return}
    /* 새 카드의 첫 프레임이 준비되기 전에는 그리지 않는다 (이전 카드 이미지가 비치지 않게) */
    if(!A){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);raf=requestAnimationFrame(frame);return}
    var t=now-t0,p;
    if(phase===0){p=Math.min(1,t/DUR);p=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;if(t>=DUR){phase=1;t0=now;A=B;setFrame(0,A);p=0}}
    else{p=0;if(t>=HOLD&&list.length>1){var nb=list[k%list.length];if(nb.c){k++;B=nb;setFrame(1,B);setFrame(0,A);phase=0;t0=now}}}
    gl.uniform1f(U.prog,phase===0?p:0);gl.uniform1f(U.time,now/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    raf=requestAnimationFrame(frame)}
  function size(media){var r=media.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=Math.round(r.width*d);H=Math.round(r.height*d);cv.width=W;cv.height=H;gl.viewport(0,0,W,H);gl.uniform2f(U.res,W,H)}
  function rgb(s){var m=String(s).match(/[\d.]+/g)||[0,0,0];return [m[0]/255,m[1]/255,m[2]/255]}
  function enter(bc){
    var id=bc.dataset.case,media=bc.querySelector('.bc-media');if(!media||!R[id])return;
    cur=bc;A=null;B=null;phase=1;cv.classList.remove('in');media.appendChild(cv);size(media);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);bgc=rgb(getComputedStyle(media).backgroundColor);gl.uniform3f(U.bg,bgc[0],bgc[1],bgc[2]);
    var thumb=media.querySelector('img:not(.aw-gp)');
    list=R[id].map(function(r){return {src:r[0],pos:r[1],z:r[2]}});k=0;
    var first={src:thumb?thumb.getAttribute('src'):list[0].src,pos:'50% 50%',z:1};
    cv.classList.remove('in');
    tex(first.src,function(c){if(cur!==bc)return;first.c=c;A=first;setFrame(0,A);
      list.forEach(function(f){tex(f.src,function(c2){f.c=c2;if(cur===bc&&f===list[0]&&phase===1&&k===0){/* start as soon as the first frame is ready */}})});
      phase=1;t0=performance.now()-HOLD;cv.classList.add('in');if(!raf)raf=requestAnimationFrame(frame)})}
  function leave(bc){if(cur!==bc)return;cur=null;cv.classList.remove('in');setTimeout(function(){if(!cur&&cv.parentNode)cv.parentNode.removeChild(cv)},260)}
  [].forEach.call(document.querySelectorAll('a.bc'),function(bc){bc.addEventListener('mouseenter',function(){enter(bc)});bc.addEventListener('mouseleave',function(){leave(bc)})});
  /* warm the cache for the cards on screen */
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var r=R[e.target.dataset.case];var th=e.target.querySelector('.bc-media img:not(.aw-gp)');if(th)tex(th.getAttribute('src'),function(){});if(r)r.forEach(function(x){tex(x[0],function(){})})})},{rootMargin:'200px'});
    var go=function(){var go=function(){var go=function(){var go=function(){var go=function(){var go=function(){[].forEach.call(document.querySelectorAll('a.bc'),function(bc){io.observe(bc)})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})};var idle=window.requestIdleCallback||function(f){setTimeout(f,1200)};if(document.readyState==='complete')idle(go);else addEventListener('load',function(){idle(go)},{once:true})}
})();

