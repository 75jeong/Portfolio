p='tools/build-work.py'; s=open(p,encoding='utf-8').read()
if 'aw-expand' in s: print('skip'); raise SystemExit
s=s.replace("""html[data-aw] body.wk section.contact-v{""","""html.wk-enter body.wk::after{content:"";position:fixed;inset:0;z-index:9998;background:var(--wk-cbg);pointer-events:none;animation:wkFade .5s .06s cubic-bezier(.23,1,.32,1) forwards}
@keyframes wkFade{to{opacity:0;visibility:hidden}}
html.wk-enter .wk-main .case .cs-hero .cs-cover{animation:wkCov .8s cubic-bezier(.16,1,.3,1) both}
@keyframes wkCov{from{scale:.92}}
@media (prefers-reduced-motion:reduce){html.wk-enter body.wk::after{animation:none;display:none}html.wk-enter .wk-main .case .cs-hero .cs-cover{animation:none}}
html[data-aw] body.wk section.contact-v{""",1)
old="""    page = ('<!doctype html>\\n' + html_open + '\\n<head>\\n<!--wk-meta-->'"""
new="""    cm = re.search(r'--cbg:(#[0-9A-Fa-f]{3,8})', art); cbg = cm.group(1) if cm else '#0B0C0F'
    enter = ('<script>(function(){document.documentElement.style.setProperty("--wk-cbg","%s");try{if(sessionStorage.getItem("aw-expand")==="%s"){sessionStorage.removeItem("aw-expand");document.documentElement.classList.add("wk-enter")}}catch(e){}})()</script>\\n' % (cbg, id))
    page = ('<!doctype html>\\n' + html_open + '\\n<head>\\n' + enter + '<!--wk-meta-->'"""
assert old in s; s=s.replace(old,new,1)
open(p,'w',encoding='utf-8').write(s); print('ok')
