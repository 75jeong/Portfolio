
/* Paper plane mini game in the contact scene.
   Physics run in the background image's own pixel space (1920x1074),
   so the flight lines up with the cliff and clouds at any screen size. */
(function(){
  var sec=document.getElementById('contact'),play=document.getElementById('pp-play');
  if(!sec||!play)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){play.hidden=true;return}
  var root=document.documentElement,bg=sec.querySelector('.contact-bg'),cv=document.getElementById('pp'),ctx=cv.getContext('2d');
  var hud=document.getElementById('pp-hud'),hint=document.getElementById('pp-hint'),windEl=document.getElementById('pp-wind'),bestEl=document.getElementById('pp-best'),meterEl=document.getElementById('pp-live');
  var res=document.getElementById('pp-result'),resM=document.getElementById('pp-m'),resMsg=document.getElementById('pp-msg'),resNew=document.getElementById('pp-new');
  var closeBtn=document.getElementById('pp-close'),again=document.getElementById('pp-again'),book=sec.querySelector('.book');
  var IW=1920,IH=1074,START={x:992,y:548},EDGE=1460,ANG=-26*Math.PI/180;
  var T={
    ja:{hint:'長押しでパワーをためて、離して飛ばす',wind:'風',best:'ベスト',grass:'まだ崖の上。もう少し強く。',cloud:'雲の海まで届きました。',far:'メッセージは雲の向こうへ。',beam:'光の柱に乗りました。',nb:'自己ベスト更新'},
    en:{hint:'Press and hold to charge, release to throw',wind:'Wind',best:'Best',grass:'Still on the cliff. Throw harder.',cloud:'It reached the sea of clouds.',far:'Your message flew past the clouds.',beam:'It rode the beam of light.',nb:'New personal best'},
    ko:{hint:'길게 눌러 힘을 모은 뒤 손을 떼서 날리기',wind:'바람',best:'최고',grass:'아직 절벽 위예요. 조금 더 세게.',cloud:'구름 바다까지 닿았어요.',far:'메시지가 구름 너머로 날아갔어요.',beam:'빛기둥을 타고 올라갔어요.',nb:'최고 기록 갱신'}
  };
  function L(){return T[root.dataset.lang]||T.en}
  var best=0;try{best=+localStorage.getItem('pf-pp-best')||0}catch(e){}
  var state='idle',t0=0,power=0,wind=0,plane=null,trail=[],specks=[],puffs=[],raf=0,last=0,rodeBeam=false,dpr=1;

  /* image space -> section space (object-fit: cover) */
  var map={s:1,ox:0,oy:0,w:0,h:0};
  function measure(){
    var r=sec.getBoundingClientRect(),w=r.width,h=r.height;dpr=Math.min(2,window.devicePixelRatio||1);
    if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
    var pos=(getComputedStyle(bg).backgroundPosition||'50% 45%').split(' ');
    var px=parseFloat(pos[0])/100,py=parseFloat(pos[1]||'50')/100,s=Math.max(w/IW,h/IH);
    map={s:s,ox:(w-IW*s)*px,oy:(h-IH*s)*py,w:w,h:h};
  }
  function sx(x){return x*map.s+map.ox}
  function sy(y){return y*map.s+map.oy}
  function cloudY(x){return x<EDGE?604:640+30*Math.sin(x/120)}
  var BEAM={x0:1180,x1:1320,y0:100,y1:520,f:820},THERM={x0:1600,x1:1780,y0:180,y1:600,f:640};
  function inZ(z,x,y){return x>z.x0&&x<z.x1&&y>z.y0&&y<z.y1}

  function setText(){var l=L();hint.textContent=l.hint;windEl.textContent=l.wind+' '+(wind>=0?'→ ':'← ')+Math.abs(wind/10).toFixed(1)+' m/s';bestEl.textContent=best?l.best+' '+best+' m':''}
  function newRound(){
    wind=Math.round((Math.random()*90-40));plane=null;trail=[];puffs=[];rodeBeam=false;power=0;
    res.hidden=true;hint.hidden=false;meterEl.hidden=true;state='ready';setText();
    if(book)book.classList.remove('pp-pulse');
  }
  function open(){
    if(state!=='idle')return;
    sec.classList.add('pp-on');cv.hidden=false;hud.hidden=false;play.hidden=true;
    specks=[];for(var i=0;i<46;i++)specks.push(seedSpeck(Math.random()<.6?BEAM:THERM,true));
    newRound();last=performance.now();raf=requestAnimationFrame(loop);
  }
  function close(){
    state='idle';cancelAnimationFrame(raf);sec.classList.remove('pp-on');cv.hidden=true;hud.hidden=true;res.hidden=true;play.hidden=false;
    if(book)book.classList.remove('pp-pulse');play.focus({preventScroll:true});
  }
  function seedSpeck(z,anyY){return {z:z,x:z.x0+Math.random()*(z.x1-z.x0),y:anyY?z.y0+Math.random()*(z.y1-z.y0):z.y1,v:30+Math.random()*50,r:.6+Math.random()*1.2}}
  function charge(){if(state!=='ready')return;state='charging';t0=performance.now();hint.hidden=true}
  function launch(){
    if(state!=='charging')return;
    var v=190+520*power;plane={x:START.x,y:START.y,vx:v*Math.cos(ANG),vy:v*Math.sin(ANG),t:0,a:ANG,alpha:1,sink:0};
    state='flying';meterEl.hidden=false;
  }
  function land(kind){
    state='landed';var m=Math.max(0,Math.round((plane.x-START.x)/10)),l=L();
    resM.textContent=m+' m';
    resMsg.textContent=kind==='grass'?l.grass:(plane.x>IW?l.far:(rodeBeam?l.beam:l.cloud));
    var nb=m>best;if(nb){best=m;try{localStorage.setItem('pf-pp-best',String(best))}catch(e){}}
    resNew.textContent=nb?l.nb:'';resNew.hidden=!nb;setText();
    meterEl.hidden=true;
    setTimeout(function(){if(state==='landed'){res.hidden=false;if(kind!=='grass'&&book)book.classList.add('pp-pulse')}},kind==='grass'?250:700);
    for(var i=0;i<10;i++)puffs.push({x:plane.x,y:plane.y,vx:(Math.random()-.5)*60,vy:-Math.random()*30,r:4+Math.random()*8,a:.5});
  }

  function step(dt){
    if(state==='charging'){var k=(performance.now()-t0)/1300;power=.5-.5*Math.cos(k*Math.PI*2)}
    specks.forEach(function(p,i){p.y-=p.v*dt;if(p.y<p.z.y0)specks[i]=seedSpeck(p.z,false)});
    puffs.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=14*dt;p.a-=.45*dt});puffs=puffs.filter(function(p){return p.a>0});
    if(state==='flying'){
      var P=plane,n=Math.max(1,Math.ceil(dt*240)),h=dt/n;
      for(var i=0;i<n;i++){
        var tl=0;if(inZ(BEAM,P.x,P.y)){tl=BEAM.f;rodeBeam=true}else if(inZ(THERM,P.x,P.y))tl=THERM.f;
        P.vx+=(-0.30*P.vx+wind)*h;P.vy+=(640-0.36*Math.max(P.vx,0)-1.0*P.vy-tl)*h;P.x+=P.vx*h;P.y+=P.vy*h;P.t+=h;
        if(P.y>cloudY(P.x)){land(P.x<EDGE?'grass':'cloud');break}
        if(P.t>24){land('cloud');break}
      }
      P.a=Math.atan2(P.vy,P.vx)+Math.sin(P.t*9)*.06;
      trail.push({x:P.x,y:P.y});if(trail.length>90)trail.shift();
      meterEl.textContent=Math.max(0,Math.round((P.x-START.x)/10))+' m';
    }else if(state==='landed'&&plane){plane.sink+=dt;plane.alpha=Math.max(0,1-plane.sink*1.6);plane.y+=20*dt;if(trail.length)trail.shift()}
  }

  function drawPlane(x,y,a,scale,alpha){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
    ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
    ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-12,-8);ctx.lineTo(-6,0);ctx.closePath();ctx.fillStyle='#FBF6EE';ctx.fill();
    ctx.shadowColor='transparent';
    ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-6,0);ctx.lineTo(-12,7);ctx.closePath();ctx.fillStyle='#D8CBB8';ctx.fill();
    ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-8,1.6);ctx.lineTo(-6,0);ctx.closePath();ctx.fillStyle='#B9A88F';ctx.fill();
    ctx.restore();
  }
  function draw(){
    var c=ctx,s=map.s;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,map.w,map.h);
    var ps=Math.max(.9,Math.min(1.6,s*1.4));
    /* rising light in the updraft zones */
    specks.forEach(function(p){var z=p.z,k=(p.y-z.y0)/(z.y1-z.y0);c.globalAlpha=.55*Math.sin(Math.PI*k);c.fillStyle='#FFE2BC';c.beginPath();c.arc(sx(p.x),sy(p.y),p.r*ps,0,7);c.fill()});
    c.globalAlpha=1;
    /* trail */
    for(var i=0;i<trail.length;i+=2){var q=trail[i];c.globalAlpha=(i/trail.length)*.7;c.fillStyle='#FFF4E4';c.beginPath();c.arc(sx(q.x),sy(q.y),1.4*ps,0,7);c.fill()}
    c.globalAlpha=1;
    puffs.forEach(function(p){c.globalAlpha=p.a;c.fillStyle='#FFEBD2';c.beginPath();c.arc(sx(p.x),sy(p.y),p.r*ps,0,7);c.fill()});c.globalAlpha=1;
    var X=sx(START.x),Y=sy(START.y);
    if(state==='ready'||state==='charging'){
      /* aim dots and power ring around the plane at the laptop */
      for(var d=1;d<=4;d++){c.globalAlpha=.25+.12*d*(state==='charging'?power+.3:.4);c.fillStyle='#FFF4E4';c.beginPath();c.arc(X+Math.cos(ANG)*(30+d*13)*ps,Y+Math.sin(ANG)*(30+d*13)*ps,1.8*ps,0,7);c.fill()}
      c.globalAlpha=1;var R=30*ps;
      c.lineWidth=3*ps;c.lineCap='round';c.strokeStyle='rgba(255,244,228,.22)';c.beginPath();c.arc(X,Y,R,0,7);c.stroke();
      if(state==='charging'){var g=c.createLinearGradient(X-R,Y,X+R,Y);g.addColorStop(0,'#FF4800');g.addColorStop(.55,'#FF4800');g.addColorStop(1,'#FF4800');
        c.strokeStyle=g;c.beginPath();c.arc(X,Y,R,-Math.PI/2,-Math.PI/2+power*Math.PI*2);c.stroke()}
      else{var pulse=.5+.5*Math.sin(performance.now()/380);c.strokeStyle='rgba(255,215,168,'+(.25+.35*pulse)+')';c.beginPath();c.arc(X,Y,R+4*pulse*ps,0,7);c.stroke()}
      drawPlane(X,Y-2*ps,ANG,ps,1);
    }else if(plane){
      var px=sx(plane.x),py=sy(plane.y);
      if(px<map.w+20)drawPlane(px,py,plane.a,ps,plane.alpha);
      else if(state==='flying'){var ey=Math.max(70,Math.min(map.h-70,py));c.fillStyle='rgba(255,244,228,.9)';c.beginPath();c.moveTo(map.w-14,ey);c.lineTo(map.w-28,ey-8);c.lineTo(map.w-28,ey+8);c.closePath();c.fill()}
    }
  }
  function loop(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;measure();step(dt);draw();
    if(state!=='idle')raf=requestAnimationFrame(loop);
  }

  play.addEventListener('click',open);
  closeBtn.addEventListener('click',close);
  again.addEventListener('click',function(e){e.stopPropagation();newRound()});
  sec.addEventListener('contextmenu',function(e){if(state!=='idle')e.preventDefault()});
  sec.addEventListener('pointerdown',function(e){
    if(state==='idle'||e.button>0)return;
    if(e.target.closest('a,button,.pp-result'))return;
    if(state==='landed'){newRound();return}
    e.preventDefault();charge();
  });
  addEventListener('pointerup',function(){launch()});
  addEventListener('pointercancel',function(){if(state==='charging'){state='ready';hint.hidden=false}});
  addEventListener('keydown',function(e){
    if(state==='idle')return;
    if(e.key==='Escape'){close();return}
    if((e.key===' '||e.code==='Space')&&!e.repeat&&!(e.target.closest&&e.target.closest('a,button:not(#pp-close)'))){e.preventDefault();if(state==='landed')newRound();else charge()}
  });
  addEventListener('keyup',function(e){if(e.key===' '||e.code==='Space')launch()});
  new MutationObserver(function(){if(state!=='idle')setText()}).observe(root,{attributes:true,attributeFilter:['data-lang']});
})();
