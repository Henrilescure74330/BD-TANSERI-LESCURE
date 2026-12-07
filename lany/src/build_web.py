# python3 build_web.py <dossier sortie> : version web protégée par mot de passe (« lany »), chiffrée AES-GCM
import base64, json, os, subprocess, sys, tempfile
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
d = os.path.dirname(os.path.abspath(__file__))
tmp = tempfile.mktemp(suffix='.html')
subprocess.check_call([sys.executable, os.path.join(d, 'build.py'), tmp])
bd = open(tmp, encoding='utf-8').read(); os.remove(tmp)
bd = ('<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>' + bd + '</body></html>')
salt = os.urandom(16); iv = os.urandom(12); n = 250000
key = PBKDF2HMAC(hashes.SHA256(), 32, salt, n).derive(b'lany')
c = AESGCM(key).encrypt(iv, bd.encode(), None)
ch = json.dumps({'s': base64.b64encode(salt).decode(), 'i': base64.b64encode(iv).decode(), 'n': n, 'c': base64.b64encode(c).decode()})
out = open(os.path.join(d, 'shell.html'), encoding='utf-8').read().replace('/*CHIFFRE*/null', ch).replace('/*MP3C*/', 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(d, 'connexion.mp3'), 'rb').read()).decode())
os.makedirs(sys.argv[1], exist_ok=True)
open(os.path.join(sys.argv[1], 'index.html'), 'w', encoding='utf-8').write(out); print(len(out))
