
(function(){
  var root=document.documentElement;
  function setLang(l){root.dataset.lang=l;root.lang=l;
    document.querySelectorAll('[data-lang]').forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.lang===l))});
    try{localStorage.setItem('pf-lang-v2',l)}catch(e){}}
  var init=root.dataset.lang||'en';
  root.dataset.lang=init;root.lang=init;
  document.querySelectorAll('[data-lang]').forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.lang===init))});
  document.getElementById('lang-ja').addEventListener('click',function(){setLang('ja')});
  document.getElementById('lang-en').addEventListener('click',function(){setLang('en')});
  document.getElementById('lang-ko').addEventListener('click',function(){setLang('ko')});

  /* light mode removed: the site is dark only */
  var mail=document.getElementById('copy-mail'),toast=document.getElementById('toast'),tt;
  function showToast(){try{window.getSelection().removeAllRanges()}catch(e){}toast.hidden=false;clearTimeout(tt);tt=setTimeout(function(){toast.hidden=true},1800)}
  function selectMail(){var r=document.createRange();r.selectNodeContents(mail);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r)}
  mail.addEventListener('click',function(){
    var text=(mail.querySelector('.aw-m-a')||mail).textContent.trim();
    try{navigator.clipboard.writeText(text).then(showToast,function(){selectMail();try{if(document.execCommand('copy'))showToast()}catch(e){}})}
    catch(e){selectMail();try{if(document.execCommand('copy'))showToast()}catch(e2){}}
  });
  document.getElementById('home-link').addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}});
  var modal=document.getElementById('menu-modal'),openBtn=document.getElementById('menu-open'),closeBtn=document.getElementById('menu-close');
  function openMenu(){modal.hidden=false;document.body.classList.add('menu-open');openBtn.setAttribute('aria-expanded','true');closeBtn.focus()}
  function closeMenu(refocus){modal.hidden=true;document.body.classList.remove('menu-open');openBtn.setAttribute('aria-expanded','false');if(refocus)openBtn.focus()}
  openBtn.addEventListener('click',openMenu);
  closeBtn.addEventListener('click',function(){closeMenu(true)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)closeMenu(true)});
  modal.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(e){closeMenu(false);if(a.dataset.top){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}})});
  modal.querySelectorAll('.menu-lang').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang)})});
  matchMedia('(min-width:761px)').addEventListener('change',function(m){if(m.matches&&!modal.hidden)closeMenu(false)});
})();
