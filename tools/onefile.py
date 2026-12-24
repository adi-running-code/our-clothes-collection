# Embeds every product image into dist/index.html so the whole site is one file.
import base64,glob,json,os
m={os.path.basename(f)[:-5]:"data:image/webp;base64,"+base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('dist/products/*.webp')}
h=open('dist/index.html').read()
i=h.rindex('</head>')
open('dist/our-clothes-collection.html','w').write(h[:i]+"<script>window.__IMG="+json.dumps(m)+"</script>"+h[i:])
