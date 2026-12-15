
/* hero mask replay on language switch + career scroll highlight */
(function(){
  var root=document.documentElement;
  if(!root.classList.contains('motion'))return;
  new MutationObserver(function(){
    document.querySelectorAll('.hero h1').forEach(function(h){h.classList.remove('in');void h.offsetWidth;requestAnimationFrame(function(){h.classList.add('in')})});
  }).observe(root,{attributes:true,attributeFilter:['data-lang']});
  /* intro paragraph: split into words (ko/en) or short chunks (ja) */
  var ps=[].slice.call(document.querySelectorAll('#career .sec-head p'));
  ps.forEach(function(p){
    var ja=p.classList.contains('ja'),t=p.textContent;
    var parts=ja?t.match(/[^、。]+[、。]?/g):t.split(/(\s+)/);
    p.innerHTML=parts.map(function(x){return /^\s+$/.test(x)?x:'<span class="w">'+x+'</span>'}).join('');
  });
  var items=[].slice.call(document.querySelectorAll('#career .tl > li')),tick=false;
  function update(){
    tick=false;var vh=innerHeight;
    ps.forEach(function(p){if(!p.offsetParent)return;var r=p.getBoundingClientRect(),k=(vh*.82-r.top)/(r.height+vh*.3),ws=p.querySelectorAll('.w');
      ws.forEach(function(w,i){w.classList.toggle('on',k*ws.length>i)})});
    var best=null,bd=1e9,mid=vh*.45;
    items.forEach(function(li){var r=li.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var d=Math.abs((r.top+Math.min(r.height,vh*.5)/2)-mid);if(d<bd){bd=d;best=li}});
    items.forEach(function(li){li.classList.toggle('hot',li===best)});
  }
  function on(){if(!tick){tick=true;requestAnimationFrame(update)}}
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);
  new MutationObserver(on).observe(root,{attributes:true,attributeFilter:['data-lang']});
  update();
})();
