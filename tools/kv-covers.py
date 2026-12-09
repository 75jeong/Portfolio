# 키비주얼을 대표 썸네일·상세 커버로 사용 (index.html, projects.html). 재실행 가능.
import re,sys
KV={'rlwrld':('th-rlwrld.v3.webp','kv-rlwrld.webp',2800,1576),
    'yoki':('th-yoki.v3.webp','kv-yoki.webp',2304,1296),
    'pikabon':('th-pikabon.v3.webp','kv-pikabon.webp',2560,1440),
    'workspot':('th-workspot.v3.webp','kv-workspot.webp',2304,1296),
    'pokke':('th-pokke.v3.webp','kv-pokke.webp',3200,1706)}
CSS='''<style id="kv-cover">
html[data-aw] .case .cs-hero .cs-cover.cs-cover-kv{height:auto!important;aspect-ratio:16/9;object-fit:cover;margin:auto 0;border-radius:clamp(12px,1.2vw,20px)}
@media (max-width:767px){html[data-aw] .case .cs-hero .cs-cover.cs-cover-kv{top:calc(var(--wk-top,80px) + 24px)!important;left:24px!important;right:auto!important;width:calc(100% - 48px)!important;height:auto!important;margin:0!important}}
</style>'''
for f in sys.argv[1:]:
  s=open(f).read()
  for cid,(old,new,w,h) in KV.items():
    s=s.replace('/assets/work/'+old,'/assets/work/'+new)
    s=re.sub(r'(<img[^>]*src="/assets/work/'+re.escape(new)+r'"[^>]*?)width="\d+" height="\d+"',lambda m:m.group(1)+f'width="{w}" height="{h}"',s)
    s=s.replace(f'<img class="cs-cover" src="/assets/work/{new}"',f'<img class="cs-cover cs-cover-kv" src="/assets/work/{new}"')
  s=re.sub(r'<style id="kv-cover">.*?</style>\n?','',s,flags=re.S)
  if f.endswith('index.html'): s=s.replace('</head>',CSS+'\n</head>',1)
  open(f,'w').write(s); print(f,'ok',s.count('kv-'))
