"""Build index.html from src/app.tpl.html.

Inlines Leaflet's CSS and the campus/school data, and loads Leaflet's JS from cdnjs.
Run: python3 build.py
"""
import os, re

here = os.path.dirname(os.path.abspath(__file__))
p = lambda *a: os.path.join(here, *a)

tpl = open(p('src', 'app.tpl.html')).read()
css = open(p('vendor', 'leaflet.css')).read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'url\([^)]*\)', 'none', css)
data = open(p('src', 'data.js')).read()

out = (tpl.replace('__LEAFLET_CSS__', css)
          .replace('__DATA__', data)
          .replace('__LEAFLET_JS__', '<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>'))
open(p('index.html'), 'w').write(out)
print('wrote index.html', len(out), 'bytes')
