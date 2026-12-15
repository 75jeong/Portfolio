
/* hero photo turns into sand around the pointer, then drifts back.
   base: the photo at full resolution with holes where grains have left;
   dust: the moving grains. Grains snap back into the base once home. */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var fig=document.querySelector('.hero .photo'),img=fig&&fig.querySelector('img');if(!fig||!img)return;
  function mk(){var c=document.createElement('canvas');c.className='sand';c.setAttribute('aria-hidden','true');fig.appendChild(c);return c}
  var base=mk(),dust=mk(),bx=base.getContext('2d'),dx2=dust.getContext('2d');
  var W=0,H=0,N=0,DPR=1,hi,hx,hy,x,y,vx,vy,col,kk,away,buf,u32,ready=false,active=false,raf=0,still=0,nAway=0;
  var mx=-1e4,my=-1e4,pmx=0,pmy=0,pvx=0,pvy=0,R=70,S=2;
  function build(){
    var r=img.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);if(!W||!H||!img.naturalWidth)return false;
    DPR=Math.min(devicePixelRatio||1,2);
    var cs=getComputedStyle(img),pos=cs.objectPosition.split(' ').map(parseFloat),iw=img.naturalWidth,ih=img.naturalHeight,sc=Math.max(W/iw,H/ih),dw=iw*sc,dh=ih*sc;
    var ox=(W-dw)*(pos[0]/100),oy=(H-dh)*((isNaN(pos[1])?50:pos[1])/100),flt=cs.filter!=='none'?cs.filter:'none';
    hi=document.createElement('canvas');hi.width=Math.round(W*DPR);hi.height=Math.round(H*DPR);var h=hi.getContext('2d');h.filter=flt;h.drawImage(img,ox*DPR,oy*DPR,dw*DPR,dh*DPR);
    var lo=document.createElement('canvas');lo.width=W;lo.height=H;var o=lo.getContext('2d');o.filter=flt;o.drawImage(img,ox,oy,dw,dh);
    var d=o.getImageData(0,0,W,H).data,list=[];
    for(var yy=0;yy<H;yy+=S)for(var xx=0;xx<W;xx+=S){var i=(yy*W+xx)*4;if(d[i+3]<8)continue;list.push(xx,yy,(255<<24)|(d[i+2]<<16)|(d[i+1]<<8)|d[i])}
    N=list.length/3;hx=new Float32Array(N);hy=new Float32Array(N);x=new Float32Array(N);y=new Float32Array(N);vx=new Float32Array(N);vy=new Float32Array(N);col=new Uint32Array(N);kk=new Float32Array(N);away=new Uint8Array(N);
    for(var n=0;n<N;n++){hx[n]=x[n]=list[n*3];hy[n]=y[n]=list[n*3+1];col[n]=list[n*3+2]>>>0;kk[n]=.006+Math.random()*.014}
    base.width=hi.width;base.height=hi.height;dust.width=W;dust.height=H;
    buf=dx2.createImageData(W,H);u32=new Uint32Array(buf.data.buffer);
    [base,dust].forEach(function(c){c.style.webkitMaskImage=cs.webkitMaskImage;c.style.maskImage=cs.maskImage;c.style.opacity=cs.opacity});
    return true;
  }
  function frame(){
    raf=0;var tr=getComputedStyle(img).translate;base.style.translate=dust.style.translate=tr;
    var R2=R*R,P=S*DPR;u32.fill(0);
    for(var n=0;n<N;n++){
      var ex=x[n]-mx,ey=y[n]-my,d2=ex*ex+ey*ey;
      if(d2<R2){var d=Math.sqrt(d2)||1,f=1-d/R;f*=f;
        vx[n]+=ex/d*f*3.2+(Math.random()-.5)*f*4+pvx*f*.35;
        vy[n]+=ey/d*f*3.2+(Math.random()-.5)*f*4+pvy*f*.35-f*.6}
      if(!away[n]&&vx[n]===0&&vy[n]===0)continue;
      vx[n]=(vx[n]+(hx[n]-x[n])*kk[n])*.93;vy[n]=(vy[n]+(hy[n]-y[n])*kk[n])*.93;x[n]+=vx[n];y[n]+=vy[n];
      var e=Math.abs(x[n]-hx[n])+Math.abs(y[n]-hy[n]);
      if(e>.8){if(!away[n]){away[n]=1;nAway++;bx.clearRect(hx[n]*DPR,hy[n]*DPR,P,P)}}
      else if(e<.4&&Math.abs(vx[n])+Math.abs(vy[n])<.08){x[n]=hx[n];y[n]=hy[n];vx[n]=vy[n]=0;
        if(away[n]){away[n]=0;nAway--;bx.drawImage(hi,hx[n]*DPR,hy[n]*DPR,P,P,hx[n]*DPR,hy[n]*DPR,P,P)}}
      if(!away[n])continue;
      var px=x[n]|0,py=y[n]|0;if(px<0||py<0||px>=W-1||py>=H-1)continue;
      var i=py*W+px,c=col[n];u32[i]=c;u32[i+1]=c;u32[i+W]=c;u32[i+W+1]=c;
    }
    dx2.putImageData(buf,0,0);pvx*=.8;pvy*=.8;
    var near=mx>-R&&my>-R&&mx<W+R&&my<H+R;
    if(!nAway&&!near){if(++still>10){active=false;fig.classList.remove('sanding');for(var k=0;k<N;k++){vx[k]=vy[k]=0;x[k]=hx[k];y[k]=hy[k]}return}}else still=0;
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(!ready){ready=build();if(!ready)return}
    if(!active){active=true;still=0;bx.clearRect(0,0,base.width,base.height);bx.drawImage(hi,0,0);fig.classList.add('sanding')}
    if(!raf)raf=requestAnimationFrame(frame);
  }
  addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse'||!fig.classList.contains('in'))return;
    var r=img.getBoundingClientRect();if(!r.width)return;
    var nx=e.clientX-r.left,ny=e.clientY-r.top;pvx=nx-pmx;pvy=ny-pmy;pmx=nx;pmy=ny;
    if(ready&&!active&&(Math.abs(r.width-W)>2||Math.abs(r.height-H)>2))ready=false;
    mx=nx;my=ny;
    if(nx>-R&&ny>-R&&nx<r.width+R&&ny<r.height+R)start();
  },{passive:true});
  document.documentElement.addEventListener('mouseleave',function(){mx=my=-1e4});
  addEventListener('resize',function(){if(!active)ready=false},{passive:true});
})();
