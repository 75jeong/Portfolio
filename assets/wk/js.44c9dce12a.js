
/* loader: real progress (DOM, fonts, hero video, window load) with a minimum show time */
(function(){
  var root=document.documentElement,ld=document.getElementById('loader');
  if(!ld||!root.classList.contains('loading'))return;
  var bar=document.getElementById('ld-bar'),pct=document.getElementById('ld-pct'),seen=false;
  try{seen=sessionStorage.getItem('pf-seen')==='1';sessionStorage.setItem('pf-seen','1')}catch(e){}
  if(seen)ld.classList.add('quick');
  var minT=seen?700:2100,t0=performance.now(),target=15,shown=0,done=false,steps={};
  function hit(k,v){if(!steps[k]){steps[k]=1;target=Math.max(target,v)}}
  hit('dom',35);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){hit('fonts',60)});else hit('fonts',60);
  var v=document.querySelector('.reel-video')||document.querySelector('.hero-video');
  if(v){if(v.readyState>=2)hit('video',85);else{v.addEventListener('loadeddata',function(){hit('video',85)},{once:true});v.addEventListener('error',function(){hit('video',85)},{once:true})}}else hit('video',85);
  if(document.readyState==='complete')hit('load',100);else addEventListener('load',function(){hit('load',100)});
  setTimeout(function(){hit('video',85);hit('load',100)},4200);
  function tick(now){
    var el=now-t0,cap=Math.min(target,15+85*Math.min(1,el/minT));
    shown+=(cap-shown)*.12;if(cap-shown<.4)shown=cap;
    bar.style.transform='scaleX('+(shown/100).toFixed(3)+')';pct.textContent=Math.round(shown);
    if(shown>=100&&el>=minT&&!done){done=true;setTimeout(open,180);return}
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function open(){
    ld.classList.add('leaving');root.classList.remove('loading');
    try{dispatchEvent(new Event('pf:open'))}catch(e){}
    setTimeout(function(){ld.remove()},1100);
  }
})();
