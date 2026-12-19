/* The Gastronomie House, maquette Deweto. Rien n'est envoyé ; le coffret reste dans l'onglet (sessionStorage). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var tous = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N = ' ';

  /* ---- Produits. site:1 = nom et prix relevés sur leur site le 14/12/2026. Le reste est un exemple. */
  var C = { creme: '#FFF1D6', ambre: '#F5A93B', brique: '#D2492A', vert: '#4F8A62', nuit: '#17130F', olive: '#9AA34A', acier: '#D5D8D8', bois: '#C98B4B', choco: '#6B3A22', rose: '#F3B59B', ciel: '#A9CBD3' };
  // mot posé à plat ou debout, toujours à la bonne largeur
  function mot(t, x, y, l, h, c, v) {
    return '<text x="' + x + '" y="' + y + '" textLength="' + l + '" lengthAdjust="spacingAndGlyphs" font-size="' + h + '" fill="' + c + '"' + (v ? ' transform="rotate(-90 ' + x + ' ' + y + ')"' : '') + '>' + t + '</text>';
  }
  var bout = 'M20 4h14v46c0 12 16 16 16 34v112H4V84c0-18 16-22 16-34z';
  var P = {
    huile: { n: "Huile d'olive", c: 'epicerie', p: 16, w: 60, h: 158, d: '<path d="M22 0h16v16H22z" fill="' + C.ambre + '"/><path d="M8 14h44l6 12v132H2V26z" fill="' + C.olive + '"/><path d="M2 40h56v6H2zM2 142h56v6H2z" fill="' + C.creme + '"/>' + mot('HUILE', 43, 136, 84, 35, C.nuit, 1) },
    moutarde: { n: 'Moutarde', c: 'epicerie', p: 6, w: 74, h: 92, d: '<path d="M12 0h50v18H12z" fill="' + C.brique + '"/><path d="M6 16h62c8 10 8 66 0 76H6c-8-10-8-66 0-76z" fill="' + C.creme + '"/><path d="M1 34h72v34H1z" fill="' + C.ambre + '"/>' + mot('MOUTARDE', 6, 57, 62, 18, C.nuit) },
    miel: { n: 'Miel', c: 'epicerie', p: 11, w: 72, h: 96, d: '<path d="M8 0h56v18H8z" fill="' + C.creme + '"/><rect y="16" width="72" height="80" rx="9" fill="' + C.ambre + '"/><path d="M0 34h72v40H0z" fill="' + C.nuit + '"/>' + mot('MIEL', 7, 65, 58, 30, C.ambre) },
    confiture: { n: 'Confiture', c: 'epicerie', p: 7, w: 72, h: 94, d: '<path d="M4 4l8-4h48l8 4 4 22H0z" fill="' + C.creme + '"/><path d="M10 0h10l-4 26H4zM34 0h10l2 26H32zM58 0h4l10 26H60z" fill="' + C.brique + '"/><rect x="3" y="24" width="66" height="70" rx="8" fill="' + C.brique + '"/><path d="M3 42h66v30H3z" fill="' + C.creme + '"/>' + mot('CONFITURE', 8, 63, 56, 17, C.brique) },
    sauce: { n: 'Sauce', c: 'epicerie', p: 8, w: 46, h: 138, d: '<path d="M15 0h16v20H15z" fill="' + C.creme + '"/><path d="M16 18h14c0 18 16 18 16 36v84H0V54c0-18 16-18 16-36z" fill="' + C.brique + '"/><path d="M0 60h46v68H0z" fill="' + C.ambre + '"/>' + mot('SAUCE', 33, 123, 58, 27, C.nuit, 1) },
    chocolats: { n: 'Chocolats de Karen', c: 'epicerie', p: 22, w: 104, h: 88, d: '<path d="M0 0h104v88H0z" fill="' + C.choco + '"/><path d="M78 0h12v88H78z" fill="' + C.ambre + '"/><path d="M0 18h104" stroke="' + C.nuit + '" stroke-opacity=".35" stroke-width="2"/>' + mot('CHOCO', 7, 47, 64, 23, C.creme) + mot('LATS', 7, 70, 64, 23, C.creme) },
    rouge: { n: 'Vin rouge', c: 'vins', p: 18, w: 54, h: 196, d: '<path d="' + bout + '" fill="' + C.vert + '"/><path d="M18 0h18v34H18z" fill="' + C.brique + '"/><path d="M4 94h46v88H4z" fill="' + C.creme + '"/>' + mot('ROUGE', 38, 177, 78, 31, C.brique, 1) },
    blanc: { n: 'Vin blanc', c: 'vins', p: 17, w: 54, h: 196, d: '<path d="' + bout + '" fill="#C9C86B"/><path d="M18 0h18v34H18z" fill="' + C.creme + '"/><path d="M4 94h46v88H4z" fill="' + C.nuit + '"/>' + mot('BLANC', 38, 177, 78, 31, C.creme, 1) },
    bulles: { n: 'Vin pétillant', c: 'vins', p: 24, w: 62, h: 198, d: '<path d="M22 6h18v40c2 18 22 24 22 48v104H0V94c0-24 20-30 22-48z" fill="' + C.vert + '"/><path d="M20 0h22v44c4 12 8 16 10 22H10c2-6 6-10 10-22z" fill="' + C.ambre + '"/><path d="M0 104h62v80H0z" fill="' + C.rose + '"/>' + mot('BULLES', 43, 179, 70, 33, C.nuit, 1) },
    spiritueux: { n: 'Spiritueux', c: 'vins', p: 42, w: 84, h: 146, d: '<path d="M31 0h22v22H31z" fill="' + C.bois + '"/><path d="M32 20h20v14c0 12 32 8 32 26v86H0V60c0-18 32-14 32-26z" fill="#E08A2B"/><path d="M8 72h68v50H8z" fill="' + C.creme + '"/>' + mot('SPIRI', 14, 94, 56, 20, C.nuit) + mot('TUEUX', 14, 115, 56, 20, C.nuit) },
    glouglou: { n: 'Carafe Glouglou', c: 'table', p: 39, w: 82, h: 156, d: '<path d="M24 0h40l-6 44c2 18 24 28 24 62 0 30-10 50-22 50H22C10 156 0 136 0 106c0-34 24-44 26-62z" fill="' + C.ciel + '"/><path d="M60 14c26-4 26 46 8 58" fill="none" stroke="' + C.ciel + '" stroke-width="8"/>' + mot('GLOU', 12, 104, 58, 24, C.nuit) + mot('GLOU', 12, 128, 58, 24, C.nuit) },
    zesteur: { n: 'Zesteur premium', c: 'table', p: 24.95, site: 1, w: 34, h: 176, d: '<path d="M6 0h22v98H6z" fill="' + C.acier + '"/><path d="M11 8v84M17 8v84M23 8v84" stroke="' + C.nuit + '" stroke-width="3" stroke-dasharray="3 4"/><rect x="2" y="94" width="30" height="82" rx="8" fill="' + C.brique + '"/>' + mot('ZESTE', 24, 169, 66, 19, C.creme, 1) },
    roulette: { n: 'Roulette à pizza', c: 'table', p: 19.95, site: 1, w: 68, h: 150, d: '<circle cx="34" cy="34" r="34" fill="' + C.acier + '"/><circle cx="34" cy="34" r="25" fill="none" stroke="' + C.nuit + '" stroke-opacity=".25" stroke-width="2"/><path d="M28 34h12v40H28z" fill="#8D9292"/><circle cx="34" cy="34" r="7" fill="' + C.nuit + '"/><rect x="20" y="66" width="28" height="84" rx="8" fill="' + C.nuit + '" stroke="' + C.acier + '" stroke-width="2"/>' + mot('PIZZA', 41, 143, 68, 18, C.creme, 1) },
    rape: { n: 'Râpe à 4 faces', c: 'table', p: 54.95, site: 1, w: 82, h: 138, d: '<path d="M20 12c0-16 42-16 42 0" fill="none" stroke="' + C.brique + '" stroke-width="9"/><path d="M14 14h54l14 124H0z" fill="' + C.acier + '"/><path d="M26 30l-6 70M36 30l-3 70M46 30l3 70M56 30l6 70" stroke="' + C.nuit + '" stroke-width="5" stroke-dasharray="5 8"/>' + mot('RÂPE', 12, 128, 58, 20, C.nuit) }
  };
  function dessin(id) { var p = P[id]; return '<svg viewBox="0 0 ' + p.w + ' ' + p.h + '" style="--w:' + p.w + ';--h:' + p.h + '" aria-hidden="true">' + p.d + '</svg>'; }
  function prix(v) { return v.toFixed(2).replace('.', ',') + N + '€'; }
  tous('[data-dessin]').forEach(function (e) { e.innerHTML = dessin(e.dataset.dessin); });

  /* ---- État */
  var CLE = 'tgh-coffret', n = 0, etat;
  function lire() { try { var v = JSON.parse(sessionStorage.getItem(CLE)); if (v && [3, 5, 8].indexOf(v.t) > -1 && Array.isArray(v.l)) return v; } catch (e) { } return { t: 5, l: ['rouge', 'miel', 'huile'] }; }
  function ecrire() { try { sessionStorage.setItem(CLE, JSON.stringify({ t: etat.t, l: etat.l.map(function (x) { return x.id; }) })); } catch (e) { } }
  (function () { var v = lire(); etat = { t: v.t, l: v.l.filter(function (id) { return P[id]; }).slice(0, v.t).map(function (id) { return { k: ++n, id: id }; }) }; })();
  // un lien ?coffret=... depuis l'accueil prépare un coffret d'exemple
  var q = new URLSearchParams(location.search).get('coffret');
  var IDEES = { table: [5, ['glouglou', 'blanc', 'zesteur', 'huile']], douceurs: [3, ['miel', 'chocolats', 'confiture']], pizza: [5, ['roulette', 'huile', 'sauce', 'rouge']] };
  if (q && IDEES[q]) { etat = { t: IDEES[q][0], l: IDEES[q][1].map(function (id) { return { k: ++n, id: id }; }) }; ecrire(); history.replaceState(null, '', location.pathname); }

  function total() { return etat.l.reduce(function (s, x) { return s + P[x.id].p; }, 0); }
  function nb(id) { return etat.l.filter(function (x) { return x.id === id; }).length; }
  function exemple() { return etat.l.some(function (x) { return !P[x.id].site; }); }

  /* ---- La caisse dessinée */
  var caisses = tous('[data-caisse]');
  caisses.forEach(function (c) {
    c.innerHTML = '<div class="fond"></div><div class="rang"></div><div class="frisure"></div><div class="face"><span>The Gastronomie House</span><span class="f2">Lyon 3e</span></div>';
  });
  function mesure(c) {
    var r = $('.rang', c), larg = r.clientWidth, haut = r.clientHeight, vides = etat.t - etat.l.length;
    var w = etat.l.reduce(function (s, x) { return s + P[x.id].w; }, 0) + vides * 50 + (etat.t - 1) * 9;
    c.style.setProperty('--u', Math.min(haut / 202, larg / w).toFixed(4) + 'px');
  }
  function peindre(anime) {
    caisses.forEach(function (c) {
      var r = $('.rang', c), avant = {};
      tous('.prod', r).forEach(function (e) { if (!e.dataset.sort) avant[e.dataset.k] = e.getBoundingClientRect(); });
      tous('.vide', r).forEach(function (e) { e.remove(); });
      tous('.prod', r).forEach(function (e) {
        if (etat.l.some(function (x) { return x.k == e.dataset.k; })) return;
        if (!anime || doux) return e.remove();
        // sortie par le haut, là où le produit est entré
        var b = e.getBoundingClientRect(), rb = r.getBoundingClientRect();
        e.dataset.sort = '1'; e.disabled = true;
        e.style.cssText = 'position:absolute;left:' + (b.left - rb.left) + 'px;bottom:0;pointer-events:none';
        e.style.setProperty('--u', getComputedStyle(c).getPropertyValue('--u'));
        e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90px)', opacity: 0 }], { duration: 200, easing: 'ease-in' }).onfinish = function () { e.remove(); };
      });
      mesure(c);
      etat.l.forEach(function (x) {
        var e = $('.prod[data-k="' + x.k + '"]', r), neuf = !e;
        if (neuf) {
          e = document.createElement('button'); e.type = 'button'; e.className = 'prod'; e.dataset.k = x.k;
          e.setAttribute('aria-label', 'Retirer du coffret : ' + P[x.id].n); e.title = 'Retirer';
          e.innerHTML = dessin(x.id);
        }
        r.appendChild(e);
      });
      for (var i = etat.l.length; i < etat.t; i++) { var v = document.createElement('span'); v.className = 'vide'; r.appendChild(v); }
      if (!anime || doux) return;
      tous('.prod', r).forEach(function (e) {
        if (e.dataset.sort) return;
        var a = avant[e.dataset.k], b = e.getBoundingClientRect();
        if (!a) e.animate([{ transform: 'translateY(-130px) rotate(-5deg)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 430, easing: 'cubic-bezier(.3,1.35,.5,1)' });
        else if (Math.abs(a.left - b.left) > 1 || Math.abs(a.width - b.width) > 1)
          e.animate([{ transform: 'translateX(' + (a.left - b.left) + 'px) scale(' + a.width / b.width + ')', transformOrigin: '0 100%' }, { transform: 'none', transformOrigin: '0 100%' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' });
      });
    });
    var l = etat.l.length, reste = etat.t - l;
    tous('[data-compte]').forEach(function (e) { e.textContent = l + '/' + etat.t; });
    tous('[data-total]').forEach(function (e) { e.textContent = prix(total()); });
    tous('[data-nature]').forEach(function (e) { e.textContent = l ? (exemple() ? "prix d'exemple" : 'prix du site') : ''; });
    tous('[data-reste]').forEach(function (e) { e.textContent = !l ? 'Le coffret est vide.' : reste ? 'Encore ' + reste + (reste > 1 ? ' places' : ' place') + '.' : 'Le coffret est plein.'; });
    tous('[data-qte]').forEach(function (e) {
      var k = nb(e.dataset.qte); $('.qn', e).textContent = k; e.classList.toggle('a', k > 0); $('.moins', e).disabled = !k;
    });
    tous('[data-ajout]').forEach(function (e) { var k = nb(e.dataset.ajout); e.classList.toggle('a', k > 0); var b = $('.nbre', e); if (b) b.textContent = k || ''; });
    tous('input[name=taille]').forEach(function (e) { e.checked = +e.value === etat.t; });
    var alc = etat.l.some(function (x) { return P[x.id].c === 'vins'; });
    tous('[data-alcool]').forEach(function (e) { e.hidden = !alc; });
    ecrire();
  }
  function dire(t, action) {
    tous('[data-dit]').forEach(function (e) {
      e.textContent = t;
      if (action) { var b = document.createElement('button'); b.type = 'button'; b.textContent = action.t; b.addEventListener('click', action.f); e.appendChild(document.createTextNode(' ')); e.appendChild(b); }
    });
  }
  function ajouter(id) {
    if (etat.l.length >= etat.t) {
      var plus = etat.t === 3 ? 5 : etat.t === 5 ? 8 : 0;
      return dire('Le coffret est plein.', plus ? { t: 'Passer à ' + plus + ' produits', f: function () { etat.t = plus; etat.l.push({ k: ++n, id: id }); dire(P[id].n + ', ajouté.'); peindre(1); } } : null), tous('[data-caisse]').forEach(function (c) { if (!doux) $('.face', c).animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 220); });
    }
    etat.l.push({ k: ++n, id: id }); dire(P[id].n + ', ajouté.'); peindre(1);
  }
  function retirer(i) { if (i < 0) return; var x = etat.l.splice(i, 1)[0]; dire(P[x.id].n + ', retiré.', { t: 'Remettre', f: function () { if (etat.l.length < etat.t) { etat.l.splice(i, 0, { k: ++n, id: x.id }); dire(''); peindre(1); } } }); peindre(1); }

  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('.prod'))) { var i = etat.l.findIndex(function (x) { return x.k == b.dataset.k; }); return retirer(i); }
    if ((b = e.target.closest('[data-ajout]'))) return ajouter(b.dataset.ajout);
    if ((b = e.target.closest('[data-qte] button'))) {
      var id = b.parentNode.dataset.qte;
      if (b.classList.contains('plus')) return ajouter(id);
      var d = -1; etat.l.forEach(function (x, j) { if (x.id === id) d = j; }); return retirer(d);
    }
  });
  tous('input[name=taille]').forEach(function (e) {
    e.addEventListener('change', function () {
      var t = +e.value, trop = etat.l.length - t;
      if (trop > 0) { dire('Retirez d\'abord ' + trop + (trop > 1 ? ' produits' : ' produit') + ' pour prendre ce format.'); return peindre(); }
      etat.t = t; dire(''); peindre(1);
    });
  });
  if (caisses.length || $('[data-compte]')) peindre();
  var larg0 = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== larg0) { larg0 = innerWidth; caisses.forEach(mesure); } });

  /* ---- Dates. Horaires OpenStreetMap (10/09/2025), à confirmer. */
  var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).reduce(function (o, x) { o[x.type] = +x.value; return o; }, {});
  var auj = new Date(parts.year, parts.month - 1, parts.day, 12), h = parts.hour + parts.minute / 60;
  var H = { 2: [11, 19.5], 3: [11, 19.5], 4: [11, 19.5], 5: [11, 19.5], 6: [10, 19] };
  function ferie(d) { return ['1-1', '1-5', '8-5', '14-7', '15-8', '1-11', '11-11', '25-12'].indexOf(d.getDate() + '-' + (d.getMonth() + 1)) > -1; }
  function ouvert(d) { return !!H[d.getDay()] && !ferie(d); }
  function plus(d, k) { var r = new Date(d); r.setDate(r.getDate() + k); return r; }
  function hh(x) { return Math.floor(x) + N + 'h' + (x % 1 ? N + '30' : ''); }
  function long(d) { return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }
  tous('[data-auj]').forEach(function (e) {
    var t = H[auj.getDay()], o = ouvert(auj), k = 1;
    if (o && h < t[0]) e.textContent = "Ouvre aujourd'hui à " + hh(t[0]);
    else if (o && h < t[1]) e.textContent = "Ouvert aujourd'hui jusqu'à " + hh(t[1]);
    else { while (!ouvert(plus(auj, k))) k++; var d = plus(auj, k); e.textContent = 'Fermé, ouvre ' + (k === 1 ? 'demain' : d.toLocaleDateString('fr-FR', { weekday: 'long' })) + ' à ' + hh(H[d.getDay()][0]); }
  });
  tous('[data-j]').forEach(function (e) { if (+e.dataset.j === auj.getDay()) e.className = 'auj'; });
  function jours(zone, liste, nom, ecrit) {
    zone.innerHTML = liste.map(function (d, i) {
      return '<label><input type="radio" name="' + nom + '" value="' + ecrit(d) + '" data-jour="' + d.getDay() + '"' + (i ? '' : ' checked') + '><span><small>' + d.toLocaleDateString('fr-FR', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('fr-FR', { month: 'short' }) + '</small></span></label>';
    }).join('');
  }
  function prochains(k, ok) { var l = [], d = plus(auj, 2); while (l.length < k) { if (ok(d)) l.push(d); d = plus(d, 1); } return l; }

  function fermer(dlg) { dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-fermer]')) dlg.close(); }); }
  function txt(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  /* ---- Page coffret */
  var fc = $('#retrait');
  if (fc) {
    var zh = $('#heures'), dlg = $('#recap');
    jours($('#jours'), prochains(6, ouvert), 'jour', long);
    var heures = function () {
      var t = H[+$('[name=jour]:checked').dataset.jour], l = [[t[0], 13], [13, 16], [16, t[1]]], a = $('[name=heure]:checked'), s = a ? +a.dataset.i : 2;
      zh.innerHTML = l.map(function (c, i) { var v = 'entre ' + hh(c[0]) + ' et ' + hh(c[1]); return '<label><input type="radio" name="heure" data-i="' + i + '" value="' + v + '"' + (i === s ? ' checked' : '') + '><span>' + hh(c[0]) + ' à ' + hh(c[1]) + '</span></label>'; }).join('');
    };
    heures(); $('#jours').addEventListener('change', heures);
    var motc = $('[name=mot]'); motc.addEventListener('input', function () { $('#reste-mot').textContent = 140 - motc.value.length + ' caractères restants'; });
    fermer(dlg);
    fc.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#erreur'), nom = $('[name=nom]'), maj = $('[name=majeur]'); err.textContent = ''; nom.removeAttribute('aria-invalid');
      if (etat.l.length < 3) { err.textContent = 'Mettez au moins 3 produits dans le coffret. Il y en a ' + etat.l.length + '.'; return; }
      if (!nom.value.trim()) { err.textContent = 'Il manque le nom pour le retrait.'; nom.setAttribute('aria-invalid', 'true'); return nom.focus(); }
      if (!maj.closest('[data-alcool]').hidden && !maj.checked) { err.textContent = 'Le coffret contient de l\'alcool : confirmez que vous êtes majeur.'; return maj.focus(); }
      var g = {}; etat.l.forEach(function (x) { g[x.id] = (g[x.id] || 0) + 1; });
      $('#ticket').innerHTML = Object.keys(g).map(function (id) { return '<li><span>' + (g[id] > 1 ? g[id] + ' × ' : '') + P[id].n + '</span><span>' + prix(g[id] * P[id].p) + '</span></li>'; }).join('') + '<li class="tot"><span>Total <small>' + (exemple() ? "prix d'exemple" : 'prix du site') + '</small></span><span>' + prix(total()) + '</span></li>';
      $('#quand').textContent = $('[name=jour]:checked').value + ', ' + $('[name=heure]:checked').value;
      $('#pour').textContent = nom.value.trim();
      $('#carte').hidden = !motc.value.trim(); $('#carte p').textContent = motc.value.trim();
      dlg.showModal(); dlg.scrollTop = 0;
    });
    $('#vider').addEventListener('click', function () { etat.l = []; dlg.close(); dire(''); peindre(1); scrollTo({ top: 0, behavior: doux ? 'auto' : 'smooth' }); });
  }

  /* ---- Page four */
  var ff = $('#four');
  if (ff) {
    var dl2 = $('#recap-four'), zj = $('#jours-four');
    var maj2 = function () {
      var f = $('[name=formule]:checked').value;
      jours(zj, prochains(6, f === 'Week-end' ? function (d) { return d.getDay() === 6 && !ferie(d); } : ouvert), 'date', function (d) { return (f === 'Week-end' ? 'week-end du ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : long(d)); });
      $('#prix-four').textContent = $('[name=formule]:checked').dataset.prix + N + '€';
    };
    maj2(); tous('[name=formule]').forEach(function (e) { e.addEventListener('change', maj2); });
    fermer(dl2);
    ff.addEventListener('submit', function (e) {
      e.preventDefault();
      $('#four-txt').innerHTML = 'Four à pizza Outdoorchef Prismo, formule ' + txt($('[name=formule]:checked').value.toLowerCase()) + ', ' + txt($('[name=date]:checked').value) + ' : <b>' + $('#prix-four').textContent + '</b>.';
      dl2.showModal();
    });
  }
})();
