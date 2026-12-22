(function(){
/* 히어로 배경: 점 격자에 음파 링이 퍼진다. 주기적으로 한 번, 누른 자리에서 한 번 (SonarGrid를 바닐라 JS로 옮김) */
var cv=document.querySelector('header.aw-hero .b-sonar');if(!cv)return;var host=cv.parentNode,ctx=cv.getContext('2d');if(!ctx)return;
var O={spacing:26,dot:1.4,base:.26,every:2.6,speed:260,ring:90,amp:2.2,max:6,area:[.15,.2,.85,.8]};
var rm=matchMedia('(prefers-reduced-motion: reduce)'),W=0,H=0,raf=0,timer=0,vis=true,rings=[],col='#fff',next=performance.now()+O.every*1000,TAU=Math.PI*2;
function color(){col=getComputedStyle(cv).color}
function add(x,y,t){rings.push({x:x,y:y,b:t});while(rings.length>O.max)rings.shift()}
function draw(now){var life=(Math.hypot(W,H)+O.ring)/O.speed;rings=rings.filter(function(r){return (now-r.b)/1000<life});
 var live=rings.map(function(r){var a=(now-r.b)/1000,rad=a*O.speed;return{x:r.x,y:r.y,rad:rad,reach:rad+O.ring,fade:1-a/life}});
 ctx.clearRect(0,0,W,H);ctx.fillStyle=col;var cols=Math.ceil(W/O.spacing)+1,rows=Math.ceil(H/O.spacing)+1,ox=(W-(cols-1)*O.spacing)/2,oy=(H-(rows-1)*O.spacing)/2,hot=[];
 ctx.globalAlpha=O.base;ctx.beginPath();
 for(var i=0;i<cols;i++){var cx=ox+i*O.spacing;for(var j=0;j<rows;j++){var cy=oy+j*O.spacing,e=0;
  for(var k=0;k<live.length;k++){var r=live[k];if(Math.abs(cx-r.x)>r.reach||Math.abs(cy-r.y)>r.reach)continue;var d=Math.abs(Math.hypot(cx-r.x,cy-r.y)-r.rad);if(d>=O.ring)continue;var t=1-d/O.ring,q=t*t*(3-2*t)*r.fade;if(q>e)e=q}
  if(e<.01){ctx.moveTo(cx+O.dot,cy);ctx.arc(cx,cy,O.dot,0,TAU)}else hot.push(cx,cy,e)}}
 ctx.fill();
 for(var h=0;h<hot.length;h+=3){var en=hot[h+2];ctx.globalAlpha=O.base+(1-O.base)*en;ctx.beginPath();ctx.arc(hot[h],hot[h+1],O.dot*(1+O.amp*en),0,TAU);ctx.fill()}
 ctx.globalAlpha=1}
var seeded=false;
function resize(){var r=host.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!seeded){seeded=true;if(!rm.matches)add(W*(.15+.7*.68),H*(.2+.6*.34),performance.now()-500)}draw(performance.now())}
function idle(d){clearTimeout(timer);timer=setTimeout(function(){tick(performance.now())},Math.max(16,d))}
function tick(now){raf=0;if(!vis||document.hidden)return;if(rm.matches){rings=[];draw(now);return}
 if(now>=next){add(W*(O.area[0]+Math.random()*(O.area[2]-O.area[0])),H*(O.area[1]+Math.random()*(O.area[3]-O.area[1])),now);next=now+O.every*1000}
 draw(now);if(rings.length)raf=requestAnimationFrame(tick);else idle(next-now)}
function wake(){if(!raf){clearTimeout(timer);raf=requestAnimationFrame(tick)}}
host.addEventListener('pointerdown',function(e){if(rm.matches)return;var r=host.getBoundingClientRect();add(e.clientX-r.left,e.clientY-r.top,performance.now());wake()});
document.addEventListener('visibilitychange',function(){if(!document.hidden)wake()});
new ResizeObserver(resize).observe(host);new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)wake()}).observe(host);
color();resize();wake()})();