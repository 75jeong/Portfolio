
/* case cards: 3D tilt toward the pointer, a glass highlight that follows it, image zoom and lift */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  var mq=matchMedia('(min-width:641px)');
  [].forEach.call(document.querySelectorAll('#cases .bento-cases .bc'),function(c){
    var g=document.createElement('span');g.className='bc-glare';g.setAttribute('aria-hidden','true');c.appendChild(g);
    var tx=0,ty=0,tl=0,x=0,y=0,l=0,raf=0;
    function frame(){
      x+=(tx-x)*.14;y+=(ty-y)*.14;l+=(tl-l)*.14;
      var done=Math.abs(tx-x)<.001&&Math.abs(ty-y)<.001&&Math.abs(tl-l)<.001;
      if(done){x=tx;y=ty;l=tl}
      c._tilt=l<.001?'':'perspective(1000px) translateY('+(-10*l).toFixed(2)+'px) rotateX('+(-y*7).toFixed(2)+'deg) rotateY('+(x*9).toFixed(2)+'deg) scale('+(1+l*.025).toFixed(4)+')';
      if(window.__lgApply)window.__lgApply(c);else c.style.transform=c._tilt;
      raf=done?0:requestAnimationFrame(frame);
    }
    function go(){if(!raf)raf=requestAnimationFrame(frame)}
    c.addEventListener('pointerenter',function(){if(!mq.matches)return;tl=1;c.classList.add('hv');go()});
    c.addEventListener('pointermove',function(e){if(!mq.matches)return;
      var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      tx=Math.max(-1,Math.min(1,px*2-1));ty=Math.max(-1,Math.min(1,py*2-1));
      c.style.setProperty('--gx',(px*100).toFixed(1)+'%');c.style.setProperty('--gy',(py*100).toFixed(1)+'%');go()});
    c.addEventListener('pointerleave',function(){tx=0;ty=0;tl=0;c.classList.remove('hv');go()});
  });
})();
