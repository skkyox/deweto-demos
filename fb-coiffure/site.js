// Horaires relevés sur OpenStreetMap (à confirmer) : mardi à samedi, 10 h à 19 h. 0 = dimanche.
(function () {
  var H = {0: null, 1: null, 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1140]};
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  function hm(m) { var h = Math.floor(m / 60), r = m % 60; return h + " h" + (r ? " " + (r < 10 ? "0" : "") + r : ""); }

  var p = {};
  try {
    new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false})
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
  } catch (e) {}
  var map = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6};
  var j = p.weekday in map ? map[p.weekday] : new Date().getDay();
  var m = p.hour ? (+p.hour % 24) * 60 + (+p.minute) : new Date().getHours() * 60 + new Date().getMinutes();

  var texte, ouvert = false, h = H[j];
  if (h && m >= h[0] && m < h[1]) { ouvert = true; texte = "Ouvert jusqu'à " + hm(h[1]); }
  else if (h && m < h[0]) { texte = "Ouvre à " + hm(h[0]) + " aujourd'hui"; }
  else {
    for (var k = 1; k <= 7; k++) {
      var d = (j + k) % 7;
      if (H[d]) { texte = "Fermé, ouvre " + (k === 1 ? "demain" : JOURS[d]) + " à " + hm(H[d][0]); break; }
    }
  }
  document.querySelectorAll("[data-etat]").forEach(function (el) { el.textContent = texte; el.classList.toggle("ouvert", ouvert); });
  document.querySelectorAll(".horaires tr[data-j='" + j + "']").forEach(function (tr) { tr.classList.add("auj"); });

  // Triptyque : un panneau s'ouvre à la fois
  var pans = document.querySelectorAll(".panneau");
  pans.forEach(function (b) {
    b.addEventListener("click", function () {
      pans.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
  });

  // Formulaire factice : rien n'est envoyé
  document.querySelectorAll("form[data-factice]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var o = f.querySelector("[data-retour]");
      if (o) { o.hidden = false; o.focus(); }
    });
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } });
    }, {rootMargin: "0px 0px -8% 0px"});
    document.querySelectorAll(".monte").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".monte").forEach(function (el) { el.classList.add("vu"); });
  }
})();
