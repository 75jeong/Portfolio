
/* RLWRLD: pixels blink in and out, sweeping left to right, until the logo is built */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,NS='http://www.w3.org/2000/svg';
  function ghosts(svg){
    if(svg._g)return svg._g;var on={},out=[];
    [].forEach.call(svg.querySelectorAll('rect'),function(r){on[r.getAttribute('x')+','+r.getAttribute('y')]=1});
    for(var y=0;y<4;y++)for(var x=0;x<28;x++){if(on[x+','+y])continue;
      var g=document.createElementNS(NS,'rect');g.setAttribute('x',x);g.setAttribute('y',y);g.setAttribute('width','1.02');g.setAttribute('height','1.02');g.setAttribute('class','rw-ghost');g.setAttribute('aria-hidden','true');svg.appendChild(g);out.push(g)}
    return svg._g=out;
  }
  function seq(t0,n){var s=[],t=t0;for(var i=0;i<n;i++){s.push([t,1]);t+=40+Math.random()*70;s.push([t,0]);t+=30+Math.random()*80}return {s:s,t:t}}
  function play(svg){
    if(svg._raf)cancelAnimationFrame(svg._raf);
    svg.classList.remove('rw-done');
    var items=[],end=0,real=[].slice.call(svg.querySelectorAll('rect:not(.rw-ghost)'));
    real.forEach(function(r){var x=+r.getAttribute('x'),q=seq(x*26+Math.random()*220,1+(Math.random()*3|0));q.s.push([q.t,1]);items.push({el:r,s:q.s});end=Math.max(end,q.t)});
    ghosts(svg).forEach(function(g){if(Math.random()<.45)return;var x=+g.getAttribute('x'),q=seq(Math.max(0,x*26-80+Math.random()*260),1+(Math.random()*2|0));items.push({el:g,s:q.s});end=Math.max(end,q.t)});
    var start=performance.now();
    (function tick(now){var t=now-start;
      items.forEach(function(it){var v=0;for(var i=0;i<it.s.length&&it.s[i][0]<=t;i++)v=it.s[i][1];it.el.style.opacity=v});
      if(t<end+40){svg._raf=requestAnimationFrame(tick);return}
      svg._raf=0;items.forEach(function(it){it.el.style.opacity=''});svg.classList.add('rw-done');
    })(start);
  }
  window.rwPixel=function(a){
    var svg=a&&a.querySelector('.rw-mark');if(!svg)return;
    if(reduce||!document.documentElement.classList.contains('motion')){svg.classList.add('rw-done');return}
    if(svg._raf){cancelAnimationFrame(svg._raf);svg._raf=0}
    [].forEach.call(svg.querySelectorAll('rect'),function(r){r.style.opacity=''});
    svg.classList.remove('rw-done');
    if(svg._io)svg._io.disconnect();
    /* wait for the sheet to slide up, then play once the logo is in view */
    var io=svg._io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();svg._io=0;setTimeout(function(){play(svg)},260)},{threshold:.5});
    setTimeout(function(){if(svg._io===io)io.observe(svg)},200);
  };
})();
