
(function(){
  var mob=matchMedia('(max-width:760px)').matches,v={dataset:{d:'/assets/reel-d.mp4',m:'/assets/reel-m.mp4'},poster:mob?'/assets/reel-poster-m.jpg':'/assets/reel-poster.jpg'};
  document.querySelectorAll('.fb-vid').forEach(function(f){
    var s2=document.createElement('source');s2.src=mob?v.dataset.m:v.dataset.d;s2.type='video/mp4';f.appendChild(s2);f.poster=v.poster;
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){if(es[0].isIntersecting){if(f.preload==='none'){f.preload='auto';f.load()}if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var q=f.play();if(q&&q.catch)q.catch(function(){})}}else f.pause()},{rootMargin:'200px 0px'}).observe(f.parentNode)});
  /* badge: hide over the contact block */
  var badge=document.getElementById('badge'),contact=document.getElementById('contact');
  if(badge&&contact&&'IntersectionObserver' in window){new IntersectionObserver(function(es){badge.classList.toggle('hide',es[0].isIntersecting)},{threshold:.12}).observe(contact)}
  var heroX=document.querySelector('header.hero-x');if(badge&&heroX&&'IntersectionObserver' in window){badge.classList.add('hide-hero');new IntersectionObserver(function(es){badge.classList.toggle('hide-hero',es[0].isIntersecting)},{threshold:.35}).observe(heroX)}
  /* drift edge to the viewport */
  var dr=document.querySelector('.drift'),sec=document.getElementById('cases');
  var fin=document.querySelector('.fixband.fb-in');
  function edge(){if(dr&&sec)dr.style.setProperty('--dedge',Math.max(0,Math.round(sec.getBoundingClientRect().left))+'px');if(fin&&fin.parentNode)fin.style.setProperty('--fedge',Math.max(0,Math.round(fin.parentNode.getBoundingClientRect().left))+'px')}
  edge();addEventListener('resize',edge);
})();
