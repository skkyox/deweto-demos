// Maquette : rien n'est envoyé, aucune donnée ne quitte la page.
(function () {
  // Horaires (site du salon et OpenStreetMap, à confirmer) : lundi au samedi 10 h-20 h, dimanche fermé.
  var NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function maintenant() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { jour: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
  }
  var n = maintenant(), texte, ouvert = false;
  if (n.jour === 0) texte = 'fermé le dimanche, ouvre lundi à 10 h';
  else if (n.h < 10) texte = 'ouvre à 10 h, sur rendez-vous';
  else if (n.h < 20) { ouvert = true; texte = 'ouvert jusqu’à 20 h, sur rendez-vous'; }
  else texte = n.jour === 6 ? 'fermé, ouvre lundi à 10 h' : 'fermé, ouvre demain à 10 h';
  document.querySelectorAll('[data-etat]').forEach(function (el) { el.textContent = 'Aujourd’hui : ' + texte; });
  document.querySelectorAll('[data-point]').forEach(function (el) { if (ouvert) el.setAttribute('data-ouvert', ''); });
  document.querySelectorAll('[data-jour="' + n.jour + '"]').forEach(function (el) { el.setAttribute('data-aujourdhui', ''); });

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduit) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.monte').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.monte').forEach(function (el) { el.classList.add('vu'); });
  }

  document.querySelectorAll('[data-factice]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.getElementById(b.getAttribute('aria-controls'));
      if (r) { r.setAttribute('data-visible', ''); r.focus(); }
    });
  });

  var resa = document.querySelector('[data-resa]');
  if (!resa) return;

  // Jours : les six prochains jours d'ouverture, avec leur date (jours fériés fixes écartés).
  var FERIES = ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'];
  var jours = resa.querySelector('[data-jours]');
  var d = new Date(), html = '', k = 0;
  var fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
  while (k < 6) {
    d.setDate(d.getDate() + 1);
    var md = (d.getMonth() + 1) + '-' + d.getDate();
    if (d.getDay() === 0 || FERIES.indexOf(md) > -1) continue;
    var nom = NOMS[d.getDay()], date = fmt.format(d);
    var valeur = nom.charAt(0).toUpperCase() + nom.slice(1) + ' ' + date;
    html += '<label><input type="radio" name="jour" value="' + valeur + '"><span>' + nom.charAt(0).toUpperCase() + nom.slice(1) + '<small>' + date + '</small></span></label>';
    k++;
  }
  jours.innerHTML = html;

  var durees = resa.querySelector('[data-durees-liste]');
  function majDurees(m) {
    var liste = m.getAttribute('data-durees').split(',');
    durees.innerHTML = liste.map(function (x, i) {
      var p = x.split(':');
      return '<label><input type="radio" name="duree" value="' + p[0] + '" data-prix="' + p[1] + '"' + (liste.length === 1 ? ' checked' : '') + '><span>' + p[0] + '<small>' + p[1] + ' €</small></span></label>';
    }).join('');
  }
  function val(nom) { var c = resa.querySelector('input[name="' + nom + '"]:checked'); return c; }
  function recap() {
    ['salon', 'massage', 'duree', 'jour', 'heure'].forEach(function (nom) {
      var c = val(nom), dd = resa.querySelector('[data-r="' + nom + '"]');
      var t = c ? c.value : 'À choisir';
      if (c && nom === 'salon') t = c.value === '7e' ? '7e, rue de Bonald' : '6e, rue Professeur Weill';
      if (c && nom === 'heure') t = c.value.replace(':', ' h ').replace(' h 00', ' h');
      dd.textContent = t;
    });
    var du = val('duree');
    resa.querySelector('[data-r="prix"]').textContent = du && du.getAttribute('data-prix') ? du.getAttribute('data-prix') + ' €, à confirmer' : 'Selon le massage';
  }
  resa.addEventListener('change', function (e) {
    if (e.target.name === 'massage') majDurees(e.target);
    recap();
  });
  // Préselection du salon depuis la page des salons (?salon=7 ou ?salon=6)
  var m = /[?&]salon=(6|7)/.exec(location.search);
  if (m) { var s = resa.querySelector('input[name="salon"][value="' + m[1] + 'e"]'); if (s) s.checked = true; }
  durees.innerHTML = '<p class="note" style="margin:0">Choisissez d’abord un massage.</p>';
  recap();
})();
