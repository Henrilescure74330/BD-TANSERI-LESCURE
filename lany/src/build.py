# python3 build.py <fichier de sortie> : intègre images et musique dans un seul HTML autonome
import base64, os, re, sys
d = os.path.dirname(os.path.abspath(__file__))
bd = open(os.path.join(d, 'bd.html'), encoding='utf-8').read()
for n in set(re.findall(r'\{\{IMG:([a-z0-9-]+)\}\}', bd)):
    b = base64.b64encode(open(os.path.join(d, n + '.jpg'), 'rb').read()).decode()
    bd = bd.replace('{{IMG:%s}}' % n, 'data:image/jpeg;base64,' + b)
bd = bd.replace('{{MP3}}', 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(d, 'musique.mp3'), 'rb').read()).decode())
assert '{{' not in bd
open(sys.argv[1], 'w', encoding='utf-8').write(bd)
print(len(bd))
