// Motion graphic della home (4-12-2026, Marco: «non 3d, motion graphic»). Prova in locale.
// Mette .mo su <html>, spezza i titoli in parole, dà a ogni pezzo il suo numero (--p) per entrare in fila
// e accende .mo-in quando il pezzo arriva sullo schermo. Con «riduci movimento» lascia tutto fermo.
(function () {
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = document.documentElement;
  // 4-12-2026, Marco: «se il dispositivo è troppo vecchio caricalo normalmente». Su browser vecchi (senza @property,
  // IntersectionObserver o color-mix), su telefoni con poca memoria o pochi processori, o con il risparmio dati acceso,
  // non parte niente: resta il sito normale, com'era prima delle animazioni.
  var nav = navigator, conn = nav.connection || {};
  var vecchio = !window.IntersectionObserver || !window.CSS || !CSS.registerProperty || !CSS.supports('color', 'color-mix(in srgb, red 50%, blue)')
    || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || conn.saveData;
  if (vecchio) return;
  html.classList.add('mo');
  if (fermo) { document.querySelectorAll('.occhiello').forEach(function (o) { o.classList.add('mo-in'); }); return; }

  // i titoli parola per parola (le parti colorate restano intere, così la sfumatura non si spezza)
  var conta = 0;
  function spezza(el) {
    var p = 0;
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var pezzi = n.textContent.split(/(\s+)/), f = document.createDocumentFragment();
        pezzi.forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; }
          f.appendChild(parola(document.createTextNode(t), p++));
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') {
        var segnaposto = document.createComment('');
        n.replaceWith(segnaposto);
        segnaposto.replaceWith(parola(n, p++));
      }
    });
    conta++;
  }
  function parola(nodo, i) {
    var w = document.createElement('span'), d = document.createElement('span');
    w.className = 'mw'; w.style.setProperty('--p', i);
    d.appendChild(nodo); w.appendChild(d); return w;
  }
  document.querySelectorAll('.apertura h1, main h2, .cs-nata h3, .cs-nome').forEach(spezza);

  // le file: ogni figlio ha il suo numero
  function fila(sel, figli, nome) {
    document.querySelectorAll(sel).forEach(function (c) {
      c.querySelectorAll(figli).forEach(function (f, i) { f.style.setProperty(nome || '--p', i); });
    });
  }
  fila('.mestieri', ':scope > li');
  fila('.dentro', ':scope > div');
  fila('.linea-tempo', ':scope > li');
  fila('.perche ul', ':scope > li');
  fila('.mosaico', ':scope > .tessera');
  fila('.tessera .mini', ':scope > span', '--q');
  fila('.contatti', ':scope > a');
  document.querySelectorAll('.colonna-demo').forEach(function (c, k) {
    c.querySelectorAll('.riga-demo').forEach(function (r, i) { r.style.setProperty('--p', i); r.style.setProperty('--lato', k ? 1 : -1); });
  });
  document.querySelectorAll('.perche li').forEach(function (l, i) { l.style.setProperty('--p', i); });

  // l'apertura in sequenza: badge, titolo, frase, testo, chips, tasti
  var ap = document.querySelector('.apertura');
  if (ap) {
    var t = 0;
    function dopo(el, ms) { if (el) el.style.setProperty('--ritardo', ms + 'ms'); }
    dopo(ap.querySelector('.badge'), 100);
    dopo(ap.querySelector('h1'), 250);
    dopo(ap.querySelector('.risposta'), 900);
    dopo(ap.querySelector('.lead'), 1150);
    ap.querySelectorAll('.chips span').forEach(function (s, i) { dopo(s, 1300 + i * 70); });
    ap.querySelectorAll('.azioni .tasto').forEach(function (s, i) { dopo(s, 1700 + i * 120); });
    ap.querySelectorAll('.giro span').forEach(function (s, i) { s.style.setProperty('--n', i); });
    // il 3D dell'orbita: un mondo che segue il mouse e un piano inclinato con gli anelli e i posti
    var orb = ap.querySelector('.orbita'), giro = ap.querySelector('.giro');
    if (orb && giro) {
      var mondo = document.createElement('div'); mondo.className = 'mondo';
      var piano = document.createElement('div'); piano.className = 'piano';
      piano.innerHTML = '<i class="anello a2"></i><i class="anello a1"></i><i class="anello a3"></i>';
      while (orb.firstChild) mondo.appendChild(orb.firstChild);
      orb.appendChild(mondo);
      giro.replaceWith(piano); piano.appendChild(giro);
    }
    var cuore = ap.querySelector('.cuore');
    if (cuore) { var u = document.createElement('span'); u.className = 'uno'; u.textContent = 'dieci posti → uno'; (cuore.querySelector('small') || cuore).appendChild(u); }
    requestAnimationFrame(function () { requestAnimationFrame(function () { ap.classList.add('mo-in'); ap.querySelector('h1').classList.add('mo-in'); }); });
  }
  var fin = document.querySelector('.finale');
  if (fin) {
    fin.querySelector('.lead') && fin.querySelector('.lead').style.setProperty('--ritardo', '500ms');
    fin.querySelectorAll('.azioni .tasto').forEach(function (s, i) { s.style.setProperty('--ritardo', 700 + i * 120 + 'ms'); });
    fin.querySelector('.chiave-nota') && fin.querySelector('.chiave-nota').style.setProperty('--ritardo', '900ms');
  }

  // chi si accende arrivando sullo schermo
  var sel = ['main h2', '.cs-nata h3', '.cs-nome', '.occhiello', '.mestieri', '.manifesto .riga', '.tessera', '.riga-demo', '.testa-demo',
    '.dentro', '.linea-tempo', '.perche', '.cs-persona', '.contatti a', '.finale', '.fascia'];
  var tutti = document.querySelectorAll(sel.join(','));
  tutti.forEach(function (e) {
    if (e.matches('.occhiello, .tessera, .riga-demo, .contatti a')) e.classList.add('mo-el');
  });
  // i contenitori .appare che hanno pezzi animati dentro non scivolano tutti insieme
  document.querySelectorAll('.appare').forEach(function (a) {
    if (a.matches('.tessera, .cs-persona, .manifesto .riga, .linea-tempo li') || a.querySelector('.mestieri, .dentro, .perche ul')) a.classList.add('mo-pezzi');
  });
  var o = new IntersectionObserver(function (voci) {
    voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add('mo-in'); o.unobserve(v.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  tutti.forEach(function (e) { o.observe(e); });

  // il 100% che conta
  var num = document.querySelector('.cento .numero');
  if (num && num.firstChild && num.firstChild.nodeType === 3) {
    var testo = num.firstChild, fine = parseInt(testo.textContent, 10) || 100;
    testo.textContent = '0';
    var on = new IntersectionObserver(function (v) {
      if (!v[0].isIntersecting) return; on.disconnect();
      var t0 = performance.now(), dur = 1500;
      (function passo(t) {
        var x = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - x, 4);
        testo.textContent = Math.round(fine * e);
        if (x < 1) requestAnimationFrame(passo);
      })(t0);
    }, { threshold: .4 });
    on.observe(num);
  }

  // il 3D che segue il mouse (dal computer) o lo scorrimento (da telefono e tablet)
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mondoEl = document.querySelector('.mo .mondo'), numEl = document.querySelector('.cento .numero');
  if (mouse) {
    var inAttesa = false, mx = 0, my = 0;
    addEventListener('pointermove', function (e) {
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
      if (inAttesa) return; inAttesa = true;
      requestAnimationFrame(function () {
        inAttesa = false;
        if (mondoEl) { mondoEl.style.setProperty('--ty', (mx * 16).toFixed(2) + 'deg'); mondoEl.style.setProperty('--tx', (-my * 12).toFixed(2) + 'deg'); }
        if (numEl) { numEl.style.setProperty('--ny', (mx * 22).toFixed(2) + 'deg'); numEl.style.setProperty('--nx', (-my * 16).toFixed(2) + 'deg'); }
      });
    }, { passive: true });
    document.querySelectorAll('.tessera, .riga-demo, .striscia, .contatti a').forEach(function (c) {
      c.classList.add('inclina');
      var forza = c.matches('.riga-demo, .contatti a') ? 5 : 9;
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * forza).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * forza).toFixed(2) + 'deg');
        c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  // lo spazio: particelle nei colori di Mirion che vengono verso di te, seguono il mouse e accelerano quando scorri
  var cv = document.createElement('canvas'); cv.className = 'mo-spazio'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, punti = [], COL = ['235,172,255', '208,106,216', '255,163,100', '72,160,244', '244,238,246'];
  var vel = 0, ultimoY = scrollY, px = 0, py = 0, tpx = 0, tpy = 0;
  function misura() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 760 ? 110 : W < 1100 ? 170 : 240;
    punti = []; for (var i = 0; i < n; i++) punti.push(nuovo(true));
  }
  function nuovo(ovunque) {
    return { x: (Math.random() - .5) * 2.4, y: (Math.random() - .5) * 2.4, z: ovunque ? Math.random() : 1, c: COL[Math.random() * COL.length | 0], s: .6 + Math.random() * 1.6 };
  }
  addEventListener('pointermove', function (e) { tpx = e.clientX / innerWidth - .5; tpy = e.clientY / innerHeight - .5; }, { passive: true });
  function disegna() {
    var y = scrollY; vel += ((y - ultimoY) * .0009 - vel) * .12; ultimoY = y;
    px += (tpx - px) * .05; py += (tpy - py) * .05;
    cx.clearRect(0, 0, W, H);
    var passo = .0011 + Math.abs(vel), f = Math.max(W, H) * .55;
    for (var i = 0; i < punti.length; i++) {
      var p = punti[i]; p.z -= passo * (vel < 0 ? -1 : 1) * (vel < 0 ? .6 : 1);
      if (p.z <= .02) { punti[i] = p = nuovo(false); }
      if (p.z > 1) { p.z = .02 + Math.random() * .1; }
      var sx = W / 2 + (p.x - px * .35) * f / p.z, sy = H / 2 + (p.y - py * .35) * f / p.z;
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) { punti[i] = nuovo(false); continue; }
      var a = Math.min(1, (1 - p.z) * 1.4), r = p.s * (1.15 - p.z) * 1.6;
      cx.fillStyle = 'rgba(' + p.c + ',' + (a * .75).toFixed(3) + ')';
      cx.beginPath(); cx.arc(sx, sy, Math.max(.3, r), 0, 6.283); cx.fill();
      if (Math.abs(vel) > .004 && r > 1) { // la scia quando scorri veloce
        cx.strokeStyle = 'rgba(' + p.c + ',' + (a * .35).toFixed(3) + ')'; cx.lineWidth = r * .8;
        cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(W / 2 + (sx - W / 2) * (1 - Math.abs(vel) * 6), H / 2 + (sy - H / 2) * (1 - Math.abs(vel) * 6)); cx.stroke();
      }
    }
    if (!document.hidden && !spento) requestAnimationFrame(disegna);
  }
  var spento = false, quadri = 0, inizio = 0;
  function controlla(t) { // nei primi 2 secondi conta i fotogrammi: sotto i 30 al secondo il dispositivo fatica
    if (!inizio) inizio = t; quadri++;
    if (t - inizio < 2000) { requestAnimationFrame(controlla); return; }
    if (quadri / ((t - inizio) / 1000) < 30) alleggerisci();
  }
  function alleggerisci() {
    spento = true; cv.remove(); luci.remove();
    html.classList.add('mo-leggero');
  }
  setTimeout(function () { requestAnimationFrame(controlla); }, 1200);
  misura(); addEventListener('resize', misura);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !spento) requestAnimationFrame(disegna); });
  requestAnimationFrame(disegna);

  // la barra di avanzamento e le luci dello sfondo che seguono lo scorrimento
  var barra = document.createElement('div'); barra.className = 'mo-barra'; barra.setAttribute('aria-hidden', 'true');
  var luci = document.createElement('div'); luci.className = 'mo-luci'; luci.setAttribute('aria-hidden', 'true');
  luci.innerHTML = '<i></i><i></i><i></i>';
  document.body.appendChild(barra); document.body.prepend(luci);
  var attesa = false;
  function aggiorna() {
    attesa = false;
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    barra.style.setProperty('--avanza', h > 0 ? (y / h).toFixed(4) : 0);
    luci.style.setProperty('--scorre', y.toFixed(0));
    if (ap) ap.style.setProperty('--volo', Math.min(1, Math.max(0, y / (ap.offsetHeight * .9))).toFixed(3));
    if (!mouse) {
      var f = Math.min(1, y / innerHeight);
      if (mondoEl) mondoEl.style.setProperty('--tx', (f * 14).toFixed(2) + 'deg');
      if (numEl) { var r = numEl.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight - .5; numEl.style.setProperty('--nx', (c * -24).toFixed(2) + 'deg'); }
    }
  }
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
  addEventListener('resize', aggiorna);
  aggiorna();
})();
