// Le sei pagine Prenota, una per settore (Marco, 3-12-2026). La fonte è prenota/index.html: dopo ogni modifica si rifanno con
//   node prenota/settori.mjs
// Cambiano solo titolo e descrizione; il settore la pagina lo legge dal suo indirizzo (/prenota/<settore>/).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const qui = dirname(fileURLToPath(import.meta.url))
const fonte = readFileSync(join(qui, 'index.html'), 'utf8')
const SETTORI = {
  bb: ['B&amp;B e case vacanza', 'per B&amp;B, case vacanza e Airbnb'],
  artigiani: ['Artigiani', 'per idraulici, elettricisti e imprese'],
  estetica: ['Estetica e parrucchieri', 'per centri estetici e parrucchieri'],
  palestre: ['Palestre', 'per palestre e centri fitness'],
  guide: ['Guide alpine', 'per guide alpine e maestri di sci'],
  immobiliare: ['Agenzie immobiliari', 'per le agenzie immobiliari']
}
for (const [k, [corto, per]] of Object.entries(SETTORI)) {
  const pagina = fonte
    .replace('<title>Prenota il tuo posto · Mirion</title>', `<title>Prenota il tuo posto · ${corto} · Mirion</title>`)
    .replace('nel tuo settore. Prenotare', `${per}. Prenotare`)
    .replace('<!doctype html>', `<!doctype html>\n<!-- Copia di /prenota/index.html fatta da prenota/settori.mjs: non modificarla a mano. -->`)
  mkdirSync(join(qui, k), { recursive: true })
  writeFileSync(join(qui, k, 'index.html'), pagina)
}
console.log('pagine Prenota rifatte:', Object.keys(SETTORI).join(', '))
