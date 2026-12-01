# 홈 카드 링크를 시트(#id) 대신 상세 페이지(/work/id)로 바꾼다. 한 번만 실행하면 된다.
import re
p='index.html'; s=open(p,encoding='utf-8').read()
ids=re.findall(r'<article class="case[^"]*" id="([^"]+)"',s)
n=0
for i in ids:
  s,k=re.subn(r'href="#%s"'%i,'href="/work/%s"'%i,s); n+=k
if 'id="wk-hash"' not in s:
  js='<script id="wk-hash">(function(){var h=location.hash.slice(1);if(/^(%s)$/.test(h))location.replace("/work/"+h)})()</script>\n'%'|'.join(ids)
  s=s.replace('</head>',js+'</head>',1)
open(p,'w',encoding='utf-8').write(s); print('links',n)
