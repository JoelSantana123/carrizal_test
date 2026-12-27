'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('node:crypto');

const OUT = path.join(__dirname, 'public');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
}

async function main() {
  let sharp = null;
  try {
    sharp = require('sharp');
  } catch {
    console.warn('Aviso: sharp no esta instalado, copiando PNG originales.');
  }

  cleanDir(OUT);
  ensureDir(path.join(OUT, 'escenarios'));
  ensureDir(path.join(OUT, 'personajes'));
  ensureDir(path.join(OUT, 'sonidos'));

  const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const scripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const usedPngs = new Set();
  const hasher = crypto.createHash('sha256');
  hasher.update(indexHtml);

  for (const rel of scripts) {
    const src = path.join(__dirname, rel);
    const dst = path.join(OUT, rel);
    ensureDir(path.dirname(dst));
    const txt = fs.readFileSync(src, 'utf8');
    hasher.update(rel);
    hasher.update(txt);
    for (const m of txt.matchAll(/personajes\/([a-z]+)\.png/g)) usedPngs.add(m[1]);
    const outTxt = sharp ? txt.replace(/personajes\/([a-z]+)\.png/g, 'personajes/$1.webp') : txt;
    fs.writeFileSync(dst, outTxt, 'utf8');
  }

  const buildVer = hasher.digest('hex').slice(0, 8);
  const bustedHtml = indexHtml.replace(/<script\s+src="([^"]+)"><\/script>/g, `<script src="$1?v=${buildVer}"></script>`);
  fs.writeFileSync(path.join(OUT, 'index.html'), bustedHtml, 'utf8');

  let rawBytes = 0, outBytes = 0;
  for (const name of [...usedPngs].sort()) {
    const src = path.join(__dirname, 'personajes', name + '.png');
    if (!fs.existsSync(src)) continue;
    rawBytes += fs.statSync(src).size;
    if (sharp) {
      const dst = path.join(OUT, 'personajes', name + '.webp');
      const buf = await sharp(src).webp({ quality: 86, alphaQuality: 92, effort: 4 }).toBuffer();
      fs.writeFileSync(dst, buf);
      outBytes += buf.length;
    } else {
      const dst = path.join(OUT, 'personajes', name + '.png');
      fs.copyFileSync(src, dst);
      outBytes += fs.statSync(dst).size;
    }
  }

  console.log(
    `Build web listo en public/: ${scripts.length} scripts, ${usedPngs.size} hojas (${(rawBytes / 1048576).toFixed(1)} MB -> ${(outBytes / 1048576).toFixed(1)} MB ${sharp ? 'WebP' : 'PNG'})`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
