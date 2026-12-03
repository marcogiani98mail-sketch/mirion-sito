// La guida da telefono (Marco, 3-12-2026). Da telefono il sito si apre con questa guida a schermo intero:
// una schermata alla volta, animazioni che fanno vedere come si fa, Avanti, Indietro (anche col tasto indietro del telefono)
// e la casetta per tornare all'inizio. Dal computer non parte: lì si prova il gestionale.
(function () {
  var telefono = window.matchMedia('(max-width: 760px)');
  var SETTORI = [
    ['bb', 'B&B e case vacanza', 'i-casa'], ['artigiani', 'Artigiani e imprese', 'i-operativo'],
    ['estetica', 'Estetica e parrucchieri', 'i-idea'], ['palestre', 'Palestre', 'i-peso'],
    ['guide', 'Guide alpine e sci', 'i-sito'], ['immobiliare', 'Agenzie immobiliari', 'i-gestionale']
  ];
  // esempi per le animazioni (dati inventati, come nelle demo)
  var OGGI = {
    bb: ['Arrivo ore 15 · camera 2, Sophie', 'Pulizia dopo la partenza delle 10', 'Schedina Alloggiati da mandare', 'Rispondere a Laura su Booking'],
    artigiani: ['Sopralluogo ore 9 · caldaia Bianchi', 'Preventivo da mandare a Rossi', 'Fattura scaduta: sollecito pronto', 'Materiale per il cantiere di via Roma'],
    estetica: ['10:00 piega · Giulia', 'Promemoria di domani mandati', 'Buco alle 15: chi richiamare', 'Tinta castano quasi finita'],
    palestre: ['Pilates 18:30 · 12 iscritti', '3 abbonamenti scadono questa settimana', 'Nuovo iscritto da salutare', 'Quote del mese da incassare'],
    guide: ['Uscita al Gran Paradiso · 4 posti', 'Caparra da ricevere da Luca', 'Meteo di sabato da controllare', 'Lezione di sci ore 10'],
    immobiliare: ['Visita ore 11 · trilocale in centro', '2 richieste nuove dai portali', 'Proposta da far firmare', 'Annuncio nuovo da preparare']
  };
  var CHAT = {
    bb: ['Hi! Can we check in at 11?', 'Hi Sophie! Check-in is from 3 pm, but you can leave your bags with us from 11.'],
    artigiani: ['Quando venite a vedere la caldaia?', 'Buongiorno! Possiamo passare giovedì alle 9. Le va bene?'],
    estetica: ['Posso spostare la piega a venerdì?', 'Certo Giulia! Venerdì alle 10 è libero, te lo segno?'],
    palestre: ['Stasera il pilates c\'è?', 'Sì, alle 18:30. C\'è ancora un posto: ti iscrivo?'],
    guide: ['Sabato con questo meteo si esce?', 'Ciao Luca, le previsioni sono buone: confermiamo sabato alle 7.'],
    immobiliare: ['Il trilocale in centro è ancora libero?', 'Sì, è disponibile. Le va bene una visita domani alle 11?']
  };
  // le caselle vere del preventivo (prenota/index.html)
  var CASELLE = {
    bb: ['Oggi, prenotazioni e calendari', 'Ospiti e messaggi', 'Check-in e burocrazia', 'Pulizie', 'Recensioni', 'Conti'],
    artigiani: ['Oggi e richieste dei clienti', 'Preventivi', 'Cantieri', 'Fatture e pagamenti', 'Manutenzioni'],
    estetica: ['Oggi e prenotazioni online', 'Promemoria e disdette', 'Clienti', 'Prodotti e magazzino', 'Recensioni e social'],
    palestre: ['Oggi, iscritti e abbonamenti', 'Corsi e sala', 'Mirion Fit (gratis)', 'Promozione Fit', 'Conti'],
    guide: ['Oggi, uscite e lezioni', 'Clienti e caparre', 'Meteo e annullamenti', 'Conti'],
    immobiliare: ['Oggi, richieste, immobili e agenda', 'Trattative', 'Affitti brevi', 'Portali', 'Conti']
  };
  var DEMO = { bb: '/demo/tessera/?n=bb', artigiani: '/demo/tessera/?n=ar', estetica: '/demo/tessera/?n=be', palestre: '/demo/tessera/?n=pa', guide: '/demo/tessera/?n=ga', immobiliare: '/demo/immobiliare/' };
  var INSTALLA = { bb: 'colleghiamo Airbnb e Booking e scriviamo con te i messaggi', immobiliare: 'portiamo dentro i tuoi immobili e i portali che usi' };

  var settore = 'bb', passo = 0, el, passi, barra, fondo;
  var spunta = '<span class="spunta"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  function ic(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function schermate() {
    var nome = SETTORI.filter(function (s) { return s[0] === settore; })[0][1];
    var uno = ['Fogli Excel', 'WhatsApp', 'Agenda', 'Mail', 'Fatture', 'Quaderno', 'Clienti', 'Turni'].map(function (t, i) {
      return '<span style="--a:' + (i * 45) + 'deg;--r:' + (i * 0.04) + 's">' + t + '</span>';
    }).join('');
    var oggi = OGGI[settore].map(function (t, i) {
      return '<div class="g-riga' + (i < 2 ? ' si' : '') + '" style="--r:' + (0.3 + i * 0.35) + 's">' + spunta + '<span class="testo">' + esc(t) + '</span></div>';
    }).join('');
    var caselle = CASELLE[settore].map(function (t, i) {
      return '<div class="g-casella' + (i === 0 ? ' base' : (i === 1 || i === 3 ? ' si' : '')) + '" style="--r:' + (0.6 + i * 0.5) + 's">' + spunta + esc(t) + '</div>';
    }).join('');
    var tappe = [
      ['Prenoti il posto', 'Dal sito, in un minuto. Non costa e non ti impegna.'],
      ['Ti chiamiamo', 'Entro 3 giorni lavorativi: decidiamo insieme le caselle.'],
      ['Installiamo noi', 'Un giorno per la Beta, tre per l\'Alpha: ' + (INSTALLA[settore] || 'colleghiamo quello che usi già') + '.'],
      ['Lavori con Mirion', 'Da gennaio 2027. Ti risponde sempre una persona.']
    ].map(function (t, i) {
      return '<div class="g-tappa" style="--r:' + (0.3 + i * 0.6) + 's"><span class="n">' + (i + 1) + '</span><div><b>' + t[0] + '</b><small>' + t[1] + '</small></div></div>';
    }).join('');
    return [
      '<p class="occhiello">Mirion · come funziona</p><div class="g-scena"><div class="g-uno">' + uno + '<svg class="logo" aria-hidden="true"><use href="#marchio"/></svg></div></div>' +
        '<h2>Dieci posti diventano <span class="sfuma">uno.</span></h2><p>Fogli, chat, agende e quaderni in un posto solo, fatto attorno al tuo lavoro. Ti facciamo vedere come funziona.</p>',
      '<p class="occhiello">Passo 1</p><h2>Che lavoro fai?</h2><p>Tocca il tuo: la guida ti mostra Mirion con il tuo lavoro.</p><div class="g-settori">' +
        SETTORI.map(function (s) { return '<button type="button" data-settore="' + s[0] + '" aria-pressed="' + (s[0] === settore) + '">' + ic(s[2]) + s[1] + '</button>'; }).join('') + '</div>',
      '<p class="occhiello">Passo 2 · ' + esc(nome) + '</p><div class="g-scena"><div class="g-tel"><div class="t">Oggi <small>esempio</small></div>' + oggi + '</div></div>' +
        '<h2>Apri <span class="sfuma">Oggi</span> e sai cosa fare.</h2><p>Una schermata sola: chi arriva, cosa c\'è da fare, chi aspetta una risposta. Tocchi e lo spunti.</p>',
      '<p class="occhiello">Passo 3</p><div class="g-scena"><div class="g-tel"><div class="t">Messaggi <small>esempio</small></div><div class="g-bolla lui">' + esc(CHAT[settore][0]) + '</div>' +
        '<div class="g-bolla noi"><small>Preparata da Mirion</small>' + esc(CHAT[settore][1]) + '</div><span class="g-approva">Approva</span></div><span class="g-dito"></span></div>' +
        '<h2>Mirion prepara, <span class="sfuma">tu approvi.</span></h2><p>Funziona anche senza IA. Con l\'IA le risposte te le scrive lei: ai tuoi clienti parte solo quello che approvi tu.</p>',
      '<p class="occhiello">Passo 4</p><div class="g-scena auto"><div class="g-caselle">' + caselle + '</div></div>' +
        '<h2>Paghi solo le <span class="sfuma">caselle che scegli.</span></h2><p>Parti dalla base e aggiungi quello che ti serve. Il prezzo lo vedi subito, prima di prenotare.</p>',
      '<p class="occhiello">Passo 5</p><div class="g-scena auto"><div class="g-linea">' + tappe + '</div></div>' +
        '<h2>Installiamo noi, <span class="sfuma">tu non configuri niente.</span></h2>',
      '<div class="g-scena" style="height:auto;min-height:0"><svg class="g-fine-logo" aria-hidden="true"><use href="#marchio"/></svg></div>' +
        '<h2>I posti per gennaio <span class="sfuma">sono contati.</span></h2><p>Prenotare non costa nulla e non ti impegna. ' + esc(nome) + ': scegli le caselle e vedi il prezzo.</p>' +
        '<div class="g-azioni"><a class="primo" href="/prenota/' + settore + '/">Prenota il tuo posto</a>' +
        '<a href="tel:+393926980523">Chiama Marco</a>' +
        '<a href="' + DEMO[settore] + '">Prova il gestionale <small>meglio dal computer</small></a>' +
        '<button type="button" data-chiudi>Vedi tutto il sito</button></div>'
    ];
  }

  function costruisci() {
    el = document.createElement('div');
    el.className = 'guida'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Guida a Mirion');
    el.innerHTML = '<div class="g-cima"><button class="g-ic" type="button" data-casa aria-label="Torna all\'inizio">' + ic('i-casa') + '</button>' +
      '<div class="g-barra" aria-hidden="true"></div>' +
      '<button class="g-ic" type="button" data-chiudi aria-label="Chiudi la guida e vedi tutto il sito"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="g-passi"></div>' +
      '<div class="g-fondo"><button class="g-indietro" type="button" aria-label="Indietro"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button class="g-avanti" type="button">Avanti</button></div>';
    document.body.appendChild(el);
    passi = el.querySelector('.g-passi'); barra = el.querySelector('.g-barra'); fondo = el.querySelector('.g-fondo');
    riempi();

    el.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-chiudi')) return chiudi();
      if (t.hasAttribute('data-casa')) return vai(0);
      if (t.classList.contains('g-indietro')) return history.state && history.state.guida > 0 ? history.back() : vai(passo - 1);
      if (t.classList.contains('g-avanti')) return vai(passo + 1);
      if (t.dataset.settore) { settore = t.dataset.settore; riempi(); vai(2); }
    });
    // scorrere col dito: verso sinistra avanti, verso destra indietro
    var x0 = null, y0 = 0;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0 && passo < passi.children.length - 1) vai(passo + 1);
      if (dx > 0 && passo > 0) vai(passo - 1);
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (el.hidden) return;
      if (e.key === 'ArrowRight') vai(passo + 1);
      if (e.key === 'ArrowLeft') vai(passo - 1);
      if (e.key === 'Escape') chiudi();
    });
    // il tasto indietro del telefono torna al passo prima
    window.addEventListener('popstate', function (e) {
      if (el.hidden) return;
      if (e.state && typeof e.state.guida === 'number') mostra(e.state.guida); else chiudi(true);
    });
  }

  function riempi() {
    passi.innerHTML = schermate().map(function (h) { return '<section class="g-passo">' + h + '</section>'; }).join('');
    barra.innerHTML = passi.children.length ? new Array(passi.children.length).join('<i></i>') + '<i></i>' : '';
    mostra(passo);
  }

  function mostra(n) {
    passo = Math.max(0, Math.min(n, passi.children.length - 1));
    Array.prototype.forEach.call(passi.children, function (s, i) {
      s.classList.toggle('prima', i < passo);
      if (i === passo) { s.classList.remove('attivo'); void s.offsetWidth; s.classList.add('attivo'); } else s.classList.remove('attivo');
      s.setAttribute('aria-hidden', i === passo ? 'false' : 'true');
      if (i !== passo) s.setAttribute('inert', ''); else s.removeAttribute('inert');
    });
    Array.prototype.forEach.call(barra.children, function (b, i) { b.classList.toggle('fatto', i <= passo); });
    el.querySelector('.g-indietro').disabled = passo === 0;
    var ultimo = passo === passi.children.length - 1;
    fondo.classList.toggle('nascosto', ultimo);
    el.querySelector('.g-avanti').textContent = passo === 0 ? 'Cominciamo' : (passo === 1 ? 'Avanti con ' + SETTORI.filter(function (s) { return s[0] === settore; })[0][1] : 'Avanti');
  }

  function vai(n) {
    if (n < 0 || n >= passi.children.length || n === passo) return;
    try { history.pushState({ guida: n }, ''); } catch (e) {}
    mostra(n);
  }

  function apri() {
    if (!el) costruisci();
    passo = 0; mostra(0);
    el.hidden = false; document.documentElement.classList.add('con-guida');
    try { history.pushState({ guida: 0 }, ''); } catch (e) {}
    el.querySelector('.g-avanti').focus({ preventScroll: true });
  }

  function chiudi(daIndietro) {
    if (!el || el.hidden) return;
    el.hidden = true; document.documentElement.classList.remove('con-guida');
    try { sessionStorage.setItem('mirion-guida', 'vista'); } catch (e) {}
    if (!daIndietro) { try { history.replaceState(null, ''); } catch (e) {} }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-apri-guida]'); if (!t) return;
    e.preventDefault(); apri();
  });

  // da telefono la guida parte da sola, se non l'ha già chiusa e se non è arrivato da un link (tessera, #sezione)
  var vista = false; try { vista = sessionStorage.getItem('mirion-guida') === 'vista'; } catch (e) {}
  if (telefono.matches && !vista && !location.search && !location.hash) apri();
})();
