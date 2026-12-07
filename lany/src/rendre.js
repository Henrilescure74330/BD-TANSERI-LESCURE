// node rendre.js : rend musique.js en musique.wav (PCM 16 bits stéréo 44,1 kHz)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'musique.js'), 'utf8') });
  const r = await p.evaluate((m) => rendre(m), process.argv[3] || null);
  await b.close();
  const pcm = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(44100 * 4, 28);
  h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(process.argv[2] || 'musique.wav', Buffer.concat([h, pcm]));
  console.log('durée', r.duree.toFixed(1), 's');
})();
