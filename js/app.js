// Examen A2 : navigation, exercices, intrus, phrases libres, rédaction, cartes mémoire et quiz.
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Stockage (peut échouer : navigation privée, etc.) ---------- */
  var mem = {};
  function lire(cle, defaut) {
    try { var v = window.localStorage.getItem('ville-pc:' + cle); return v ? JSON.parse(v) : defaut; }
    catch (e) { return mem[cle] !== undefined ? mem[cle] : defaut; }
  }
  function ecrire(cle, val) {
    mem[cle] = val;
    try { window.localStorage.setItem('ville-pc:' + cle, JSON.stringify(val)); } catch (e) { /* ignoré */ }
  }

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Chapitres (titres) ---------- */
  var chapitres = $$('.chap').map(function (s) { return { id: s.id, titre: s.getAttribute('data-titre') }; });
  var titreDe = {};
  chapitres.forEach(function (c, i) { titreDe[c.id] = { titre: c.titre, n: i + 1 }; });

  /* ---------- Rail : menu mobile, chapitre courant, chapitres révisés ---------- */
  var rail = $('#rail');
  var bouton = $('.rail-bouton');
  if (bouton) {
    bouton.addEventListener('click', function () {
      var ouvert = rail.classList.toggle('ouvert');
      bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });
    $$('#rail-liste a').forEach(function (a) {
      a.addEventListener('click', function () {
        rail.classList.remove('ouvert');
        bouton.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rail.classList.contains('ouvert')) {
        rail.classList.remove('ouvert');
        bouton.setAttribute('aria-expanded', 'false');
        bouton.focus();
      }
    });
  }

  var revises = lire('revises', {});
  var cases = $$('.rev input');
  function majProgres() {
    var n = cases.filter(function (c) { return c.checked; }).length;
    $('#nb-revises').textContent = n;
    $('#nb-total').textContent = cases.length;
    $('#pl-revises').textContent = n > 1 ? 's' : '';
    $('#pl-revises2').textContent = n > 1 ? 's' : '';
  }
  cases.forEach(function (c) {
    c.checked = !!revises[c.getAttribute('data-chap')];
    c.addEventListener('change', function () {
      revises[c.getAttribute('data-chap')] = c.checked;
      ecrire('revises', revises);
      majProgres();
    });
  });
  majProgres();

  var liens = {};
  $$('.rail-chapitres a').forEach(function (a) { liens[a.getAttribute('href').slice(1)] = a; });
  function marquer(id) {
    Object.keys(liens).forEach(function (k) {
      if (k === id) liens[k].setAttribute('aria-current', 'true');
      else liens[k].removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var visibles = {};
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visibles[en.target.id] = en.isIntersecting; });
      var premier = null;
      for (var i = 0; i < chapitres.length; i++) {
        if (visibles[chapitres[i].id]) { premier = chapitres[i].id; break; }
      }
      marquer(premier);
    }, { rootMargin: '-15% 0px -70% 0px' });
    $$('.chap').forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Mini-tests ---------- */
  // Normalise une réponse : casse, apostrophes, virgules, « (e) », espaces, point final.
  function norm(s) {
    return s.toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/\(e\)/g, '')
      .replace(/[,;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\s*-\s*/g, '-')
      .replace(/\s*[.!?]+\s*$/, '')
      .trim();
  }
  function sansAccents(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function egal(a, b) { return a === b || a.replace(/-/g, ' ') === b.replace(/-/g, ' '); }
  function dans(liste, v) { return liste.some(function (x) { return egal(x, v); }); }

  // Texte déjà imprimé avant et après un trou (sans les indications « (verbe) »).
  function entourage(champ) {
    var li = champ.closest('li, p, figure') || champ.parentNode;
    var w = champ.parentNode;
    var avant = document.createRange(), apres = document.createRange();
    avant.setStart(li, 0); avant.setEndBefore(w);
    apres.setStartAfter(w); apres.setEnd(li, li.childNodes.length);
    var propre = function (t) { return norm(t.replace(/\([^)]*\)/g, ' ').replace(/[→≠]/g, ' ')); };
    return { avant: propre(avant.toString()), apres: propre(apres.toString()) };
  }

  // L’élève peut recopier les mots déjà imprimés : « j’ai mangé » pour j’(manger), « à côté de l’hôpital »…
  function candidats(v, ent) {
    var out = [v];
    var tp = ent.avant.split(' ').filter(Boolean);
    var tf = ent.apres.split(' ').filter(Boolean);
    var debuts = [v];
    for (var k = Math.min(5, tp.length); k >= 1; k--) {
      var seg = tp.slice(-k).join(' ');
      if (v.indexOf(seg + ' ') === 0) debuts.push(v.slice(seg.length + 1));
      else if (seg.slice(-1) === "'" && v.indexOf(seg) === 0 && v.length > seg.length) debuts.push(v.slice(seg.length));
    }
    // … ou ajouter le sujet : « elle a regardé » pour « et (regarder) »
    debuts.slice().forEach(function (d) {
      var m = d.match(/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )(.+)$/);
      if (m) debuts.push(m[2]);
    });
    debuts.forEach(function (d) {
      out.push(d);
      for (var j = Math.min(4, tf.length); j >= 1; j--) {
        var fin = tf.slice(0, j).join(' ');
        if (d.length > fin.length && d.slice(-fin.length) === fin && /[ ']/.test(d.charAt(d.length - fin.length - 1))) {
          out.push(d.slice(0, d.length - fin.length).replace(/ $/, ''));
        }
      }
    });
    return out.map(function (x) { return x.replace(/^-+\s*/, '').trim(); }).filter(Boolean);
  }

  // Réponses acceptées d’un trou : data-rep = « a|b|~c ». ~c = accepté mais signalé (article oublié).
  function lireReponses(champ) {
    var brut = champ.getAttribute('data-rep').split('|');
    var r = { exactes: [], toleres: [], affichees: [] };
    brut.forEach(function (x) {
      if (x.charAt(0) === '~') r.toleres.push(norm(x.slice(1)));
      else { r.exactes.push(norm(x)); r.affichees.push(x); }
    });
    // À l’écran, on ne montre pas les « un / une » jumeaux, et au plus trois réponses.
    var principales = r.affichees.filter(function (x) { return !/^(un|une) \S/.test(x); });
    r.affichees = (principales.length ? principales : r.affichees).slice(0, 3);
    return r;
  }

  // 'ok' | 'presque' (juste mais accent ou article oublié) | 'ko'
  function statut(champ) {
    var v = norm(champ.value);
    if (!v) return 'ko';
    var r = champ._rep || (champ._rep = lireReponses(champ));
    var ent = champ._ent || (champ._ent = entourage(champ));
    var cands = candidats(v, ent);
    if (cands.some(function (c) { return dans(r.exactes, c); })) return 'ok';
    if (cands.some(function (c) { return dans(r.toleres, c); })) return 'presque';
    var sa = function (l) { return l.map(sansAccents); };
    if (cands.some(function (c) { var s = sansAccents(c); return dans(sa(r.exactes), s) || dans(sa(r.toleres), s); })) return 'presque';
    return 'ko';
  }
  // Un chapitre est coché « révisé » quand tous ses exercices à trous sont parfaits.
  function majRevision(chap) {
    var exos = $$('.exo[data-chap="' + chap + '"], .intrus[data-chap="' + chap + '"]');
    var box = $('.rev input[data-chap="' + chap + '"]');
    if (!box || !exos.length) return;
    var tous = exos.every(function (e) { return e.getAttribute('data-parfait') === '1'; });
    if (tous && !box.checked) { box.checked = true; box.dispatchEvent(new Event('change')); }
  }
  $$('.exo').forEach(function (exo) {
    var champs = $$('.trou', exo);
    champs.forEach(function (c) {
      var w = document.createElement('span');
      w.className = 'trou-w' + (c.getAttribute('data-rep').split('|')[0].length > 18 ? ' long' : '');
      c.parentNode.insertBefore(w, c);
      w.appendChild(c);
      var corr = document.createElement('span');
      corr.className = 'corr';
      corr.setAttribute('aria-live', 'polite');
      w.appendChild(corr);
    });
    // Le texte autour des trous est lu une seule fois, avant toute correction.
    champs.forEach(function (c) { c._ent = entourage(c); c._rep = lireReponses(c); });

    var actions = document.createElement('div');
    actions.className = 'exo-actions';
    actions.innerHTML =
      '<button type="button" class="btn corriger">Corriger</button>' +
      '<button type="button" class="lien recommencer" hidden>Recommencer</button>' +
      '<p class="score" aria-live="polite"></p>';
    exo.appendChild(actions);
    var bC = $('.corriger', actions), bR = $('.recommencer', actions), score = $('.score', actions);

    function corriger() {
      var bonnes = 0, presque = 0;
      champs.forEach(function (c) {
        var w = c.parentNode, corr = $('.corr', w);
        w.classList.remove('ok', 'ko', 'presque');
        corr.textContent = '';
        var s = statut(c);
        var modele = c._rep.affichees.join(' / ');
        if (s === 'ok') { w.classList.add('ok'); bonnes++; }
        else if (s === 'presque') {
          // Juste, mais il manque un accent ou l’article : on compte le point et on montre la bonne écriture.
          w.classList.add('ok', 'presque'); bonnes++; presque++;
          corr.textContent = modele;
        } else {
          w.classList.add('ko');
          corr.textContent = modele;
        }
        c.disabled = true;
      });
      var total = champs.length;
      var msg = bonnes === total ? (presque ? 'Presque parfait' : 'Parfait !') : bonnes >= total * 0.7 ? 'Bien' : 'À revoir';
      score.innerHTML = '<b>' + bonnes + '</b> / ' + total + '<span>' + msg + '</span>' +
        (presque ? '<em class="score-note">En jaune vif : c’est juste, mais regarde l’accent ou l’article.</em>' : '');
      bC.hidden = true; bR.hidden = false; bR.focus();
      if (bonnes === total && !presque) { exo.setAttribute('data-parfait', '1'); majRevision(exo.getAttribute('data-chap')); }
    }
    function recommencer() {
      champs.forEach(function (c) {
        c.disabled = false; c.value = '';
        c.parentNode.classList.remove('ok', 'ko', 'presque');
        $('.corr', c.parentNode).textContent = '';
      });
      exo.removeAttribute('data-parfait');
      score.textContent = '';
      bR.hidden = true; bC.hidden = false;
      if (champs[0]) champs[0].focus();
    }
    bC.addEventListener('click', corriger);
    bR.addEventListener('click', recommencer);
    champs.forEach(function (c, i) {
      c.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (i < champs.length - 1) champs[i + 1].focus(); else corriger();
      });
    });
  });

  /* ---------- Trouve l’intrus ---------- */
  $$('.intrus').forEach(function (bloc) {
    var lignes = $$('.intrus-liste > li', bloc);
    var pied = document.createElement('div');
    pied.className = 'exo-actions';
    pied.innerHTML = '<button type="button" class="lien recommencer" hidden>Recommencer</button><p class="score" aria-live="polite"></p>';
    bloc.appendChild(pied);
    var bR = $('.recommencer', pied), score = $('.score', pied);
    var faites = 0, bonnes = 0;

    function bilan() {
      if (faites < lignes.length) { score.textContent = ''; bR.hidden = faites === 0; return; }
      var msg = bonnes === lignes.length ? 'Parfait !' : bonnes >= lignes.length * 0.7 ? 'Bien' : 'À revoir';
      score.innerHTML = '<b>' + bonnes + '</b> / ' + lignes.length + '<span>' + msg + '</span>';
      bR.hidden = false;
      if (bonnes === lignes.length) { bloc.setAttribute('data-parfait', '1'); majRevision(bloc.getAttribute('data-chap')); }
    }

    lignes.forEach(function (li) {
      var boutons = $$('button', li), retour = $('.intrus-retour', li);
      var reponse = li.getAttribute('data-rep'), pourquoi = li.getAttribute('data-why');
      boutons.forEach(function (b) {
        b.addEventListener('click', function () {
          if (li.getAttribute('data-fait')) return;
          li.setAttribute('data-fait', '1');
          faites++;
          var ok = b.textContent.trim() === reponse;
          if (ok) bonnes++;
          boutons.forEach(function (x) {
            x.disabled = true;
            if (x.textContent.trim() === reponse) x.classList.add('juste');
          });
          if (!ok) b.classList.add('faux');
          retour.innerHTML = '<b>' + (ok ? 'Oui.' : 'Non.') + '</b> L’intrus : <i>' + reponse + '</i>. ' + pourquoi;
          bilan();
        });
      });
    });

    bR.addEventListener('click', function () {
      faites = 0; bonnes = 0;
      bloc.removeAttribute('data-parfait');
      lignes.forEach(function (li) {
        li.removeAttribute('data-fait');
        $('.intrus-retour', li).textContent = '';
        $$('button', li).forEach(function (x) { x.disabled = false; x.classList.remove('juste', 'faux'); });
      });
      score.textContent = ''; bR.hidden = true;
      var premier = $('.choix button', bloc); if (premier) premier.focus();
    });
  });

  /* ---------- Phrases libres : voir un exemple ---------- */
  $$('.libre').forEach(function (bloc) {
    var bouton = $('.libre-voir', bloc), ex = $('.libre-ex', bloc);
    bouton.addEventListener('click', function () {
      var ouvert = ex.hidden;
      ex.hidden = !ouvert;
      bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      bouton.textContent = ouvert ? 'Cacher l’exemple' : 'Voir un exemple';
    });
  });

  /* ---------- Rédaction : sujet, texte, compteur de mots ---------- */
  var zone = $('#redac-texte');
  if (zone && window.SUJETS) {
    var sujets = window.SUJETS;
    var textes = lire('textes', {});
    var iSujet = lire('sujet', 0);
    if (typeof iSujet !== 'number' || iSujet < 0 || iSujet >= sujets.length) iSujet = 0;
    var elCompte = $('#redac-compte'), elJauge = $('#redac-jauge'), elEtat = $('#redac-etat');
    var minuteur = null;

    var compter = function (t) { var m = t.trim().match(/\S+/g); return m ? m.length : 0; };
    var majCompte = function () {
      var n = compter(zone.value);
      elCompte.innerHTML = '<b>' + n + '</b> mot' + (n > 1 ? 's' : '');
      elJauge.style.width = Math.min(100, Math.round(n / 80 * 100)) + '%';
      elJauge.parentNode.setAttribute('data-etat', n >= 60 && n <= 80 ? 'ok' : n > 80 ? 'long' : '');
    };
    var montrerSujet = function (focus) {
      var s = sujets[iSujet];
      $('#redac-n').textContent = (iSujet + 1) + ' sur ' + sujets.length;
      $('#redac-titre').textContent = s.titre;
      $('#redac-consigne').textContent = s.consigne;
      $('#redac-aide').innerHTML = s.aide.map(function (a) { return '<li>' + a + '</li>'; }).join('');
      zone.value = textes[iSujet] || '';
      elEtat.textContent = '';
      majCompte();
      if (focus) $('#redac-titre').focus();
    };
    zone.addEventListener('input', function () {
      textes[iSujet] = zone.value;
      majCompte();
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { ecrire('textes', textes); }, 300);
    });
    $('#redac-tirage').addEventListener('click', function () {
      var j = iSujet;
      if (sujets.length > 1) { while (j === iSujet) j = Math.floor(Math.random() * sujets.length); }
      iSujet = j; ecrire('sujet', iSujet); montrerSujet(true);
    });
    $('#redac-effacer').addEventListener('click', function () {
      if (zone.value && !window.confirm('Effacer ton texte ?')) return;
      zone.value = ''; textes[iSujet] = ''; ecrire('textes', textes); majCompte(); zone.focus();
    });
    $('#redac-copier').addEventListener('click', function () {
      var t = zone.value;
      if (!t.trim()) { elEtat.textContent = 'Écris d’abord ton texte.'; return; }
      var fini = function () { elEtat.textContent = 'Texte copié.'; };
      var secours = function () {
        zone.select();
        try { if (document.execCommand('copy')) fini(); else elEtat.textContent = 'Copie impossible : sélectionne le texte à la main.'; }
        catch (e) { elEtat.textContent = 'Copie impossible : sélectionne le texte à la main.'; }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fini, secours);
      else secours();
    });
    montrerSujet(false);
  }

  /* ---------- Outils communs ---------- */
  function melanger(t) {
    var a = t.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function plur(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  var filtre = $('#filtre-chap');
  chapitres.forEach(function (c, i) {
    var o = document.createElement('option');
    o.value = c.id; o.textContent = (i + 1) + '. ' + c.titre;
    filtre.appendChild(o);
  });

  /* ---------- Onglets ---------- */
  var onglets = $$('.onglets [role=tab]');
  function choisirOnglet(cible, focus) {
    onglets.forEach(function (o) {
      var actif = o === cible;
      o.setAttribute('aria-selected', actif ? 'true' : 'false');
      o.tabIndex = actif ? 0 : -1;
      $('#' + o.getAttribute('aria-controls')).hidden = !actif;
    });
    if (focus) cible.focus();
  }
  onglets.forEach(function (o, i) {
    o.addEventListener('click', function () { choisirOnglet(o); });
    o.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        choisirOnglet(onglets[(i + (e.key === 'ArrowRight' ? 1 : onglets.length - 1)) % onglets.length], true);
      }
    });
  });

  /* ---------- Cartes mémoire ---------- */
  var statuts = lire('cartes', {});
  var cartes = window.CARTES.map(function (c, i) { return { id: i, c: c[0], q: c[1], r: c[2] }; });
  var deck = [], pos = 0, seulementRevoir = false, melange = false;
  var elCarte = $('#carte'), elQ = $('#carte-q'), elR = $('#carte-r'), elEtiq = $('#carte-etiq');
  var elCompteur = $('#cartes-compteur');

  function construireDeck() {
    var ch = filtre.value;
    deck = cartes.filter(function (c) {
      return (!ch || c.c === ch) && (!seulementRevoir || statuts[c.id] === 'revoir');
    });
    if (melange) deck = melanger(deck);
    pos = 0;
  }
  function afficherCarte(instant) {
    var sais = 0, revoir = 0;
    deck.forEach(function (c) { if (statuts[c.id] === 'sais') sais++; else if (statuts[c.id] === 'revoir') revoir++; });
    if (!deck.length) {
      elCarte.classList.remove('retournee');
      elCarte.removeAttribute('data-etat');
      elEtiq.textContent = '';
      elQ.textContent = seulementRevoir ? 'Aucune carte à revoir.' : 'Aucune carte.';
      elR.textContent = '';
      elCompteur.textContent = '';
      return;
    }
    var c = deck[pos];
    if (instant) elCarte.classList.add('instantane'); else elCarte.classList.remove('instantane');
    elCarte.classList.remove('retournee');
    if (statuts[c.id]) elCarte.setAttribute('data-etat', statuts[c.id]); else elCarte.removeAttribute('data-etat');
    elEtiq.textContent = titreDe[c.c].n + '. ' + titreDe[c.c].titre;
    elQ.textContent = c.q;
    elR.textContent = c.r;
    elCompteur.innerHTML = 'Carte <b>' + (pos + 1) + '</b> sur ' + deck.length + ' · ' + plur(sais, 'carte') + ' sue' + (sais > 1 ? 's' : '') + ' · ' + revoir + ' à revoir';
    elCarte.setAttribute('aria-label', 'Carte ' + (pos + 1) + ' sur ' + deck.length + '. ' + c.q + '. Appuie pour voir la réponse.');
  }
  function retourner(instant) {
    if (!deck.length) return;
    if (instant) elCarte.classList.add('instantane'); else elCarte.classList.remove('instantane');
    elCarte.classList.toggle('retournee');
    elCarte.setAttribute('aria-label', 'Carte ' + (pos + 1) + ' sur ' + deck.length + '. ' + (elCarte.classList.contains('retournee') ? 'Réponse : ' + deck[pos].r : deck[pos].q));
  }
  function aller(delta, instant) {
    if (!deck.length) return;
    pos = (pos + delta + deck.length) % deck.length;
    afficherCarte(instant);
  }
  function marquerCarte(etat, instant) {
    if (!deck.length) return;
    statuts[deck[pos].id] = etat;
    ecrire('cartes', statuts);
    if (seulementRevoir && etat === 'sais') {
      deck.splice(pos, 1);
      if (pos >= deck.length) pos = 0;
      afficherCarte(instant);
    } else {
      aller(1, instant);
    }
  }
  elCarte.addEventListener('click', function (e) { retourner(e.detail === 0); });
  $('#carte-prec').addEventListener('click', function (e) { aller(-1, e.detail === 0); });
  $('#carte-suiv').addEventListener('click', function (e) { aller(1, e.detail === 0); });
  $('#carte-sais').addEventListener('click', function (e) { marquerCarte('sais', e.detail === 0); });
  $('#carte-revoir').addEventListener('click', function (e) { marquerCarte('revoir', e.detail === 0); });
  $('#carte-melange').addEventListener('click', function () { melange = !melange; construireDeck(); afficherCarte(true); this.textContent = melange ? 'Remettre dans l’ordre' : 'Mélanger'; });
  $('#carte-revoir-seules').addEventListener('click', function () {
    seulementRevoir = !seulementRevoir; construireDeck(); afficherCarte(true);
    this.textContent = seulementRevoir ? 'Réviser toutes les cartes' : 'Réviser seulement les cartes à revoir';
  });
  $('#carte-reset').addEventListener('click', function () { statuts = {}; ecrire('cartes', statuts); construireDeck(); afficherCarte(true); });
  filtre.addEventListener('change', function () { construireDeck(); afficherCarte(true); quizReset(); });

  document.addEventListener('keydown', function (e) {
    var panneau = $('#panneau-cartes');
    if (panneau.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
    var r = panneau.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === ' ' && t === elCarte) { e.preventDefault(); retourner(true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); aller(1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); aller(-1, true); }
    else if (e.key === 's' || e.key === 'S') { marquerCarte('sais', true); }
    else if (e.key === 'r' || e.key === 'R') { marquerCarte('revoir', true); }
  });

  construireDeck();
  afficherCarte(true);

  /* ---------- Quiz ---------- */
  var quiz = [], qi = 0, bonnesRep = 0, erreurs = [];
  var elAccueil = $('#quiz-accueil'), elJeu = $('#quiz-jeu'), elFin = $('#quiz-fin');
  var elQuestion = $('#quiz-question'), elOptions = $('#quiz-options'), elRetour = $('#quiz-retour'), elSuite = $('#quiz-suite');

  function quizReset() {
    elAccueil.hidden = false; elJeu.hidden = true; elFin.hidden = true;
  }
  function lancer(n) {
    var ch = filtre.value;
    var pool = window.QUIZ.filter(function (q) { return !ch || q[0] === ch; });
    if (!pool.length) { elAccueil.querySelector('p').textContent = 'Pas de questions pour ce chapitre. Choisis « Tous les chapitres ».'; return; }
    quiz = melanger(pool);
    if (n > 0) quiz = quiz.slice(0, Math.min(n, quiz.length));
    qi = 0; bonnesRep = 0; erreurs = [];
    elAccueil.hidden = true; elFin.hidden = true; elJeu.hidden = false;
    question();
  }
  function question() {
    var q = quiz[qi];
    $('#quiz-compteur').innerHTML = 'Question <b>' + (qi + 1) + '</b> sur ' + quiz.length + ' · ' + titreDe[q[0]].n + '. ' + titreDe[q[0]].titre;
    elQuestion.textContent = q[1];
    elRetour.textContent = '';
    elSuite.hidden = true;
    elOptions.innerHTML = '';
    melanger(q[2].map(function (t, i) { return { t: t, ok: i === 0 }; })).forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = o.t; b.setAttribute('data-ok', o.ok ? '1' : '0');
      b.addEventListener('click', function () { repondre(b, o.ok, q); });
      elOptions.appendChild(b);
    });
  }
  function repondre(bouton, ok, q) {
    $$('button', elOptions).forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-ok') === '1') b.classList.add('juste');
    });
    if (ok) { bonnesRep++; elRetour.innerHTML = '<b>Bravo.</b> ' + q[3]; }
    else {
      bouton.classList.add('faux');
      erreurs.push(q);
      elRetour.innerHTML = '<b>Pas tout à fait.</b> ' + q[3];
    }
    elSuite.textContent = qi === quiz.length - 1 ? 'Voir mon résultat' : 'Question suivante';
    elSuite.hidden = false;
    elSuite.focus();
  }
  elSuite.addEventListener('click', function () {
    if (qi < quiz.length - 1) { qi++; question(); elQuestion.focus(); }
    else fin();
  });
  function fin() {
    elJeu.hidden = true; elFin.hidden = false;
    $('#quiz-score').innerHTML = '<b>' + bonnesRep + '</b> / ' + quiz.length;
    var p = bonnesRep / quiz.length;
    $('#quiz-bilan').textContent = p === 1 ? 'Parfait ! Aucune erreur.' : p >= 0.7 ? 'Très bien. Relis les chapitres ci-dessous.' : 'Continue : relis les chapitres ci-dessous et refais un quiz.';
    var ul = $('#quiz-erreurs');
    ul.innerHTML = '';
    var vus = {};
    erreurs.forEach(function (q) {
      if (vus[q[1]]) return; vus[q[1]] = 1;
      var li = document.createElement('li');
      li.innerHTML = '<a href="#' + q[0] + '">Chapitre ' + titreDe[q[0]].n + ' · ' + titreDe[q[0]].titre + '</a><br>' + q[1] + ' → <b>' + q[2][0] + '</b>';
      ul.appendChild(li);
    });
  }
  $$('[data-n]', elAccueil).forEach(function (b) { b.addEventListener('click', function () { lancer(parseInt(b.getAttribute('data-n'), 10)); }); });
  $('#quiz-rejouer').addEventListener('click', quizReset);
})();
