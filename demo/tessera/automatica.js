// La demo automatica (Marco, 3-12-2026: «quando schiacciano le demo, se sono da telefono o da tablet hanno la demo automatica che si
// mostra tramite animazioni, non interagibile come da computer che c'è più spazio»).
// Da telefono e tablet la demo si guarda da sola: segue i passi della guida (N.guida, in ordine), apre la pagina, scorre al punto,
// un dito finto ci va sopra e, se il passo cita fra «» un tasto (un button, mai un link), lo tocca davvero per far vedere cosa succede.
// Sotto c'è una barra con il titolo del passo, il tempo che scorre e tre tasti: indietro, pausa, avanti. Lo schermo sotto non si tocca.
// Dal computer la demo resta quella di sempre, da provare con le mani. ?interattiva=1 la forza toccabile, ?automatica=1 automatica.
const Q = new URLSearchParams(location.search)
export const automatica = () => {
  if (Q.get('interattiva') === '1') return false
  if (Q.get('automatica') === '1') return true
  const tocco = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches
  return matchMedia('(max-width: 1024px)').matches || tocco
}

export function avvia ({ GUIDA, vaiGuida, puntoGuida, tastoCitato, nome, prenota, conLista = true }) {
  if (!GUIDA.length) return
  document.body.classList.add('automatica')
  // i passi: tutti quelli della guida tranne l'ultimo («La vostra lista», che si compila a mano): al suo posto la fine
  const PASSI = conLista ? GUIDA.slice(0, -1) : GUIDA.slice()
  const h = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e }

  const velo = h('div', 'auto-velo'); velo.setAttribute('aria-hidden', 'true')
  const dito = h('div', 'auto-dito'); dito.setAttribute('aria-hidden', 'true')
  const testa = h('div', 'auto-testa'); testa.append(h('span', 'auto-pill', 'Demo automatica'), h('span', 'auto-nome', nome))
  const barra = h('section', 'auto-barra'); barra.setAttribute('aria-live', 'polite')
  const conta = h('span', 'auto-conta'); const tit = h('b', 'auto-t'); const desc = h('p', 'auto-d')
  const tempo = h('div', 'auto-tempo'); const riempi = h('i'); tempo.append(riempi)
  const tasto = (cls, etichetta, svg) => { const b = h('button', 'auto-tasto ' + cls); b.type = 'button'; b.setAttribute('aria-label', etichetta); b.innerHTML = svg; return b }
  const SVG = p => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'
  const indietro = tasto('', 'Passo prima', SVG('M15 5l-7 7 7 7'))
  const pausa = tasto('grande', 'Pausa', SVG('M9 5v14M15 5v14'))
  const avanti = tasto('', 'Passo dopo', SVG('M9 5l7 7-7 7'))
  const tasti = h('div', 'auto-tasti'); tasti.append(indietro, pausa, avanti)
  // Marco, 3-12: «avvisa che da computer c'è la prova»
  const nota = h('p', 'auto-nota'); nota.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span><b>Dal computer provate il gestionale</b> con le vostre mani: stessa pagina, si tocca tutto.</span>'
  barra.append(h('div', 'auto-riga'), tit, desc, tempo, tasti, nota)
  barra.firstChild.append(conta)
  document.body.append(velo, dito, testa, barra)

  let n = 0, fermo = false, timer = null, durata = 0, partito = 0, resto = 0, gen = 0
  const aspetta = ms => new Promise(r => setTimeout(r, ms))

  function tempoPasso (p) { return Math.min(11000, Math.max(5500, 3200 + (p.d?.length ?? 0) * 42)) }
  function corri (ms) {
    durata = ms; resto = ms; partito = Date.now()
    riempi.style.transition = 'none'; riempi.style.transform = 'scaleX(0)'; void riempi.offsetWidth
    riempi.style.transition = `transform ${ms}ms linear`; riempi.style.transform = 'scaleX(1)'
    clearTimeout(timer); timer = setTimeout(() => vai(n + 1), ms)
  }
  function ferma () {
    fermo = true; clearTimeout(timer); resto = Math.max(0, resto - (Date.now() - partito))
    const ora = getComputedStyle(riempi).transform; riempi.style.transition = 'none'; riempi.style.transform = ora
    pausa.innerHTML = SVG('M8 5l11 7-11 7z'); pausa.setAttribute('aria-label', 'Riprendi')
  }
  function riprendi () {
    fermo = false; partito = Date.now()
    riempi.style.transition = `transform ${resto}ms linear`; riempi.style.transform = 'scaleX(1)'
    clearTimeout(timer); timer = setTimeout(() => vai(n + 1), resto)
    pausa.innerHTML = SVG('M9 5v14M15 5v14'); pausa.setAttribute('aria-label', 'Pausa')
  }
  pausa.onclick = () => fermo ? riprendi() : ferma()
  indietro.onclick = () => vai(n - 1)
  avanti.onclick = () => vai(n + 1)

  // il dito va sul punto e, se serve, tocca
  async function mostraDito (el, tocca, mio) {
    dito.classList.remove('su', 'tocca')
    if (!el) return
    await aspetta(750); if (mio !== gen) return
    const r = el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return
    dito.style.left = Math.round(Math.min(innerWidth - 30, Math.max(30, r.left + Math.min(r.width / 2, 120)))) + 'px'
    dito.style.top = Math.round(Math.min(innerHeight - 30, Math.max(30, r.top + Math.min(r.height / 2, 40)))) + 'px'
    dito.classList.add('su')
    if (!tocca) return
    await aspetta(900); if (mio !== gen) return
    dito.classList.add('tocca')
    try { tocca.click() } catch {}
    await aspetta(500); dito.classList.remove('tocca')
  }

  function vai (k) {
    gen++; const mio = gen; clearTimeout(timer)
    if (k < 0) k = 0
    if (k >= PASSI.length) return fine()
    n = k; barra.classList.remove('finita'); document.body.classList.remove('auto-fine')
    const p = PASSI[n]
    conta.textContent = `${n + 1} di ${PASSI.length}`
    tit.textContent = p.t; desc.textContent = p.d ?? ''
    indietro.disabled = n === 0
    vaiGuida(GUIDA.indexOf(p))
    // il punto della pagina e il tasto da toccare li cerchiamo quando la pagina è disegnata
    setTimeout(() => {
      if (mio !== gen) return
      const el = puntoGuida(p)
      // il punto va sotto la testa e sopra la barra in basso
      if (el) scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 84), behavior: 'smooth' })
      const t = tastoCitato(p); const tocca = t && t.tagName === 'BUTTON' && !t.closest('a') ? t : null
      mostraDito(tocca ?? el, tocca, mio)
    }, 350)
    if (fermo) { resto = tempoPasso(p); riempi.style.transition = 'none'; riempi.style.transform = 'scaleX(0)' } else corri(tempoPasso(p))
  }

  function fine () {
    gen++; clearTimeout(timer); dito.classList.remove('su', 'tocca')
    n = PASSI.length; document.body.classList.add('auto-fine'); barra.classList.add('finita')
    conta.textContent = 'Fine'
    tit.textContent = 'Vi piace? I posti per gennaio sono contati.'
    desc.textContent = 'Prenotare non costa nulla e non vi impegna.'
    riempi.style.transition = 'none'; riempi.style.transform = 'scaleX(1)'
    const azioni = h('div', 'auto-fine-azioni')
    const pr = h('a', 'auto-primo', prenota.testo); pr.href = prenota.url; pr.target = '_blank'; pr.rel = 'noopener'
    const ri = h('button', 'auto-secondo', 'Rivedi la demo'); ri.type = 'button'; ri.onclick = () => { azioni.remove(); if (fermo) riprendi(); vai(0) }
    azioni.append(pr, ri)
    barra.querySelector('.auto-fine-azioni')?.remove(); tasti.before(azioni)
    scrollTo({ top: 0, behavior: 'smooth' })
  }

  // lo schermo sotto non si tocca: niente scorrere a mano, niente tocchi
  for (const ev of ['wheel', 'touchmove']) addEventListener(ev, e => { if (!barra.contains(e.target)) e.preventDefault() }, { passive: false })
  document.addEventListener('visibilitychange', () => { if (document.hidden && !fermo && n < PASSI.length) ferma() })
  vai(0)
}
