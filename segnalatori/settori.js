// 5-12-2026 (Marco: «metti anche altre varianti come parrucchiere, immobiliare ecc.»): quanto prende il segnalatore, settore per settore.
// Canoni dal listino di Mirion (gli stessi della pagina Prenota, dal server dei posti, 5-12); dove il canone non c'è ancora: «su preventivo».
// Premio: 30 € quando il cliente ha pagato i primi 2 mesi + 10% del canone per 12 mesi.
(() => {
  const SETTORI = [
    ['bb', 'B&B e case vacanza', [39, 59, 99]],
    ['pulizie', 'Imprese di pulizie', null],
    ['immobiliare', 'Agenzie immobiliari', [149, 199, 329]],
    ['estetica', 'Parrucchieri ed estetica', [49, 79, 119]],
    ['artigiani', 'Artigiani e imprese', [49, 79, 119]],
    ['ristoranti', 'Ristoranti e agriturismi', null],
    ['palestre', 'Palestre', [199, 299, 449]]
  ]
  const PACC = ['Base', 'Con IA', 'Con agenti'], FISSO = 30, QUOTA = 0.1
  const euro = n => n.toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'
  for (const box of document.querySelectorAll('[data-guadagno]')) {
    const scelta = document.createElement('div'), tab = document.createElement('div')
    scelta.className = 'settori-scelta'; scelta.setAttribute('role', 'group'); scelta.setAttribute('aria-label', 'Il settore del cliente')
    tab.className = 'guadagno'
    const disegna = k => {
      const [, nome, c] = SETTORI.find(s => s[0] === k)
      for (const b of scelta.children) b.setAttribute('aria-pressed', String(b.dataset.k === k))
      tab.innerHTML = '<div class="g-testa"><span>Pacchetto del cliente</span><span>Premio fisso</span><span>10% del canone</span><span>In 12 mesi</span></div>' +
        (c ? c.map((canone, i) => `<div><span><b>${PACC[i]}</b><small>${canone} € al mese</small></span><span>${FISSO} €</span><span>${euro(canone * QUOTA)} al mese</span><span class="g-tot">${euro(FISSO + canone * QUOTA * 12)}</span></div>`).join('')
          : `<div class="g-preventivo"><span><b>${nome}</b><small>Canone su preventivo</small></span><span>${FISSO} €</span><span>10% del canone</span><span class="g-tot">dipende dal preventivo</span></div>`)
    }
    for (const [k, nome] of SETTORI) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = nome
      b.addEventListener('click', () => disegna(k)); scelta.append(b)
    }
    box.replaceChildren(scelta, tab); disegna('bb')
  }
})()
