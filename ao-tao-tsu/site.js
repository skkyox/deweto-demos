// Maquette : aucune donnée ne quitte la page.
(function () {
  // Horaires (OpenStreetMap et Rankeat, à confirmer) : lundi au vendredi 10 h-15 h, dernière commande sur place 14 h.
  var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', hour12: false }).formatToParts(new Date());
  var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
  var j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
  var h = parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60;
  var feries = ['1-1', '1-5', '8-5', '14-7', '15-8', '1-11', '11-11', '25-12'];
  var t, ouvert = false;
  var semaine = j >= 1 && j <= 5;
  if (semaine && feries.indexOf(o.day + '-' + o.month) > -1) t = 'Jour férié : ouverture à confirmer';
  else if (!semaine || (j === 5 && h >= 15)) t = 'Fermé le week-end, rouvre lundi à 10 h';
  else if (h < 10) t = 'Ouvre aujourd’hui à 10 h';
  else if (h < 14) { ouvert = true; t = 'Ouvert jusqu’à 15 h'; }
  else if (h < 15) { ouvert = true; t = 'Ouvert jusqu’à 15 h, commandes sur place jusqu’à 14 h'; }
  else t = 'Fermé, rouvre demain à 10 h';
  document.querySelectorAll('[data-etat]').forEach(function (el) { el.textContent = t; });
  if (ouvert) document.querySelectorAll('[data-point]').forEach(function (el) { el.setAttribute('data-ouvert', ''); });
  document.querySelectorAll('[data-jour="' + j + '"]').forEach(function (el) { el.setAttribute('data-aujourdhui', ''); });

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = document.querySelectorAll('.monte');
  if ('IntersectionObserver' in window && !reduit) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    el.forEach(function (x) { io.observe(x); });
  } else el.forEach(function (x) { x.classList.add('vu'); });
})();
