// Il menu da telefono (vedi menu.css): copia le voci della barra in un pannello che si apre col tasto Menu.
(function () {
  var cima = document.querySelector('.cima'), nav = cima && cima.querySelector('nav');
  if (!nav) return;
  var tasto = document.createElement('button');
  tasto.type = 'button'; tasto.className = 'apri-menu'; tasto.setAttribute('aria-label', 'Menu'); tasto.setAttribute('aria-expanded', 'false');
  tasto.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var pannello = document.createElement('div');
  pannello.className = 'pannello-menu'; pannello.id = 'pannello-menu';
  tasto.setAttribute('aria-controls', pannello.id);
  nav.querySelectorAll('a').forEach(function (a) {
    var c = a.cloneNode(true); c.className = a.classList.contains('primario') ? 'primario' : ''; pannello.appendChild(c);
  });
  nav.appendChild(tasto);
  cima.appendChild(pannello);
  function chiudi() { pannello.classList.remove('aperto'); tasto.setAttribute('aria-expanded', 'false'); }
  tasto.addEventListener('click', function (e) {
    e.stopPropagation();
    var apri = !pannello.classList.contains('aperto');
    pannello.classList.toggle('aperto', apri); tasto.setAttribute('aria-expanded', String(apri));
  });
  pannello.addEventListener('click', function (e) { if (e.target.closest('a')) chiudi(); });
  document.addEventListener('click', function (e) { if (!pannello.contains(e.target)) chiudi(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); });
})();
