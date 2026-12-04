// Prenota da telefono a passi (Marco, 3-12-2026: «da telefono è troppo caotico … tasto avanti, tornare indietro»).
// Sotto i 760px la pagina si legge una parte alla volta: posti, funzioni, pacchetto, i tuoi dati.
// Dal computer resta tutta insieme. Nella pagina senza settore (/prenota/) c'è solo la scelta, quindi niente passi.
(function () {
  if (!window.matchMedia('(max-width: 760px)').matches || document.body.classList.contains('scegli')) return;
  var main = document.querySelector('main');
  var GRUPPI = [
    ['I posti', ['.testa', '#et-settore', '#settori', '#vedi-demo', '#contatore']],
    ['Le funzioni', ['#caselle', '#nota-caselle']],
    ['Il pacchetto', ['#pacchetti', '#chiaro', '.promesse-prenota']],
    ['I tuoi dati', ['#modulo']]
  ];
  // i titoletti «Scegli le funzioni» e «Scegli il pacchetto» vanno col loro gruppo
  var titoletti = main.querySelectorAll('h2.titoletto');
  if (titoletti[0]) titoletti[0].setAttribute('data-passo-di', 1);
  if (titoletti[1]) titoletti[1].setAttribute('data-passo-di', 2);
  GRUPPI.forEach(function (g, i) {
    g[1].forEach(function (sel) { var e = main.querySelector(sel); if (e) e.setAttribute('data-passo-di', i); });
  });
  document.body.classList.add('a-passi');

  var barra = document.createElement('div');
  barra.className = 'p-barra';
  barra.innerHTML = GRUPPI.map(function (g) { return '<span><i></i>' + g[0] + '</span>'; }).join('');
  main.insertBefore(barra, main.firstChild);
  var fondo = document.createElement('div');
  fondo.className = 'p-fondo';
  fondo.innerHTML = '<button type="button" class="p-indietro" aria-label="Indietro"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="p-avanti"></button>';
  document.body.appendChild(fondo);

  var passo = 0;
  function mostra(n) {
    passo = Math.max(0, Math.min(n, GRUPPI.length - 1));
    document.body.setAttribute('data-passo', passo);
    Array.prototype.forEach.call(main.querySelectorAll('[data-passo-di]'), function (e) { e.classList.toggle('p-via', +e.getAttribute('data-passo-di') !== passo); });
    Array.prototype.forEach.call(barra.children, function (s, i) { s.classList.toggle('p-ok', i <= passo); s.classList.toggle('p-ora', i === passo); });
    fondo.querySelector('.p-indietro').disabled = passo === 0;
    var av = fondo.querySelector('.p-avanti');
    av.hidden = passo === GRUPPI.length - 1;
    av.textContent = 'Avanti: ' + (GRUPPI[passo + 1] ? GRUPPI[passo + 1][0].toLowerCase() : '');
    window.scrollTo(0, 0);
  }
  function vai(n) {
    if (n < 0 || n >= GRUPPI.length || n === passo) return;
    try { history.pushState({ passo: n }, ''); } catch (e) {}
    mostra(n);
  }
  fondo.querySelector('.p-avanti').addEventListener('click', function () { vai(passo + 1); });
  fondo.querySelector('.p-indietro').addEventListener('click', function () { if (history.state && history.state.passo > 0) history.back(); else vai(passo - 1); });
  Array.prototype.forEach.call(barra.children, function (s, i) { s.addEventListener('click', function () { vai(i); }); });
  window.addEventListener('popstate', function (e) { mostra(e.state && typeof e.state.passo === 'number' ? e.state.passo : 0); });
  try { history.replaceState({ passo: 0 }, ''); } catch (e) {}
  mostra(0);
})();
