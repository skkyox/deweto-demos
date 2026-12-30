// Maquette : rien n'est envoyé, aucune donnée ne quitte la page.
(function () {
  // Horaires OpenStreetMap (à confirmer) : lundi 14-18 h ; mardi à vendredi 10-12 h et 14-18 h ; week-end non indiqué.
  var PLAGES = { 1: [[14, 18]], 2: [[10, 12], [14, 18]], 3: [[10, 12], [14, 18]], 4: [[10, 12], [14, 18]], 5: [[10, 12], [14, 18]] };
  var NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function maintenant() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { jour: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
  }
  function hh(h) { return h + ' h'; }
  var n = maintenant(), texte = '', ouvert = false, plages = PLAGES[n.jour] || [];
  for (var i = 0; i < plages.length; i++) {
    if (n.h >= plages[i][0] && n.h < plages[i][1]) { ouvert = true; texte = 'Ouvert jusqu’à ' + hh(plages[i][1]); break; }
    if (n.h < plages[i][0]) { texte = 'Fermé, ouvre à ' + hh(plages[i][0]); break; }
  }
  if (!texte) {
    for (var d = 1; d <= 7; d++) {
      var j = (n.jour + d) % 7;
      if (PLAGES[j]) { texte = 'Fermé, ouvre ' + (d === 1 ? 'demain' : NOMS[j]) + ' à ' + hh(PLAGES[j][0][0]); break; }
    }
  }
  document.querySelectorAll('[data-etat]').forEach(function (el) { el.textContent = 'Aujourd’hui : ' + texte.charAt(0).toLowerCase() + texte.slice(1); });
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

  // Boutons factices : affichent un message, n'envoient rien.
  document.querySelectorAll('[data-factice]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.getElementById(b.getAttribute('aria-controls'));
      if (r) { r.setAttribute('data-visible', ''); r.focus(); }
    });
  });
})();
