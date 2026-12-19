// Maquette Deweto. Rien n'est envoyé : le panier reste dans cet onglet (sessionStorage).
// Horaires relevés sur Sluurpy le 17/12/2026, à confirmer. 0 = dimanche, minutes depuis minuit.
(function () {
  var H = {
    0: null,
    1: [[690, 840], [1140, 1380]], 2: [[690, 840], [1140, 1380]], 3: [[690, 840], [1140, 1380]],
    4: [[690, 840], [1140, 1380]], 5: [[690, 840], [1140, 1380]],
    6: [[720, 900], [1140, 1380]]
  };
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  function hm(m) { var h = Math.floor(m / 60) % 24, r = m % 60; return h + " h" + (r ? " " + (r < 10 ? "0" : "") + r : ""); }
  function euros(c) { return (c / 100).toFixed(2).replace(".", ",") + " €"; }

  // Heure de Paris
  var p = {};
  try {
    new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false})
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
  } catch (e) {}
  var map = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6};
  var j = p.weekday in map ? map[p.weekday] : new Date().getDay();
  var m = p.hour ? (+p.hour % 24) * 60 + (+p.minute) : new Date().getHours() * 60 + new Date().getMinutes();

  // Ouvert ou fermé
  var texte = "", ouvert = false, auj = H[j] || [];
  for (var i = 0; i < auj.length; i++) {
    if (m >= auj[i][0] && m < auj[i][1]) { ouvert = true; texte = "Ouvert jusqu'à " + hm(auj[i][1]); break; }
    if (m < auj[i][0]) { texte = "Fermé, ouvre à " + hm(auj[i][0]); break; }
  }
  if (!texte) {
    for (var k = 1; k <= 7; k++) {
      var d = (j + k) % 7;
      if (H[d]) { texte = "Fermé, ouvre " + (k === 1 ? "demain" : JOURS[d]) + " à " + hm(H[d][0][0]); break; }
    }
  }
  document.querySelectorAll("[data-etat]").forEach(function (el) { el.textContent = texte; el.classList.toggle("ouvert", ouvert); });
  document.querySelectorAll(".horaires tr[data-j='" + j + "']").forEach(function (tr) { tr.classList.add("auj"); });

  // Hauteur de l'en-tête pour les éléments collants
  var tete = document.querySelector(".tete");
  function majTete() { if (tete) document.documentElement.style.setProperty("--h-tete", tete.offsetHeight + "px"); }
  majTete(); window.addEventListener("resize", majTete);

  // Apparition au défilement
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } });
    }, {rootMargin: "0px 0px -8% 0px"});
    document.querySelectorAll(".monte").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".monte").forEach(function (el) { el.classList.add("vu"); });
  }

  // Panier factice
  var CLE = "sda-panier-maquette";
  var panier = [];
  try { panier = JSON.parse(sessionStorage.getItem(CLE)) || []; } catch (e) {}
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) {} }
  function trouver(id) { for (var i = 0; i < panier.length; i++) if (panier[i].id === id) return panier[i]; return null; }
  function nb() { return panier.reduce(function (s, x) { return s + x.q; }, 0); }
  function total() { return panier.reduce(function (s, x) { return s + x.q * x.p; }, 0); }

  var plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var moins = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';

  function rendre(pop) {
    var n = nb();
    document.querySelectorAll("[data-compte]").forEach(function (el) {
      el.textContent = n;
      el.toggleAttribute("data-vide", n === 0);
      if (pop) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
    });
    document.querySelectorAll("[data-total]").forEach(function (el) { el.textContent = euros(total()); });
    document.querySelectorAll(".ajout[data-id]").forEach(function (b) {
      var x = trouver(b.dataset.id);
      b.classList.toggle("pris", !!x);
      b.setAttribute("aria-label", "Ajouter " + b.dataset.nom + (x ? " (" + x.q + " dans le ticket)" : ""));
    });
    var liste = document.querySelector("[data-liste]");
    if (!liste) return;
    var vide = document.querySelector("[data-vide-msg]");
    var suite = document.querySelector("[data-suite]");
    liste.innerHTML = "";
    panier.forEach(function (x) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="nomp"></span><span class="pp"></span>' +
        '<span class="qte"><button type="button" data-m aria-label="Retirer un">' + moins + '</button><span class="mono" data-q></span><button type="button" data-p aria-label="Ajouter un">' + plus + '</button></span>';
      li.querySelector(".nomp").textContent = x.n;
      li.querySelector(".pp").textContent = euros(x.q * x.p);
      li.querySelector("[data-q]").textContent = "× " + x.q;
      li.querySelector("[data-m]").addEventListener("click", function () { x.q--; if (x.q <= 0) panier.splice(panier.indexOf(x), 1); garder(); rendre(); });
      li.querySelector("[data-p]").addEventListener("click", function () { x.q++; garder(); rendre(); });
      liste.appendChild(li);
    });
    if (vide) vide.hidden = panier.length > 0;
    if (suite) suite.hidden = panier.length === 0;
  }

  document.querySelectorAll(".ajout[data-id]").forEach(function (b) {
    b.addEventListener("click", function () {
      var x = trouver(b.dataset.id);
      if (x) x.q++; else panier.push({id: b.dataset.id, n: b.dataset.nom, p: +b.dataset.prix, q: 1});
      garder(); rendre(true);
      var r = document.querySelector("[data-retour]"); if (r) r.hidden = true;
    });
  });

  // Créneaux de retrait, d'après les horaires (à confirmer)
  var sel = document.querySelector("[data-creneaux]");
  if (sel) {
    var opts = [], debut = m + 20;
    for (var k2 = 0; k2 < 7 && opts.length < 1; k2++) {
      var dj = (j + k2) % 7, plages = H[dj];
      if (!plages) continue;
      var label = k2 === 0 ? "Aujourd'hui" : (k2 === 1 ? "Demain" : JOURS[dj].charAt(0).toUpperCase() + JOURS[dj].slice(1));
      plages.forEach(function (pl) {
        for (var t = pl[0] + 15; t <= pl[1] - 15; t += 15) {
          if (k2 === 0 && t < debut) continue;
          opts.push(label + ", " + hm(t));
        }
      });
    }
    opts.slice(0, 24).forEach(function (o, i) {
      var op = document.createElement("option"); op.textContent = o;
      sel.appendChild(op);
    });
  }

  var valider = document.querySelector("[data-valider]");
  if (valider) valider.addEventListener("click", function () {
    var r = document.querySelector("[data-retour]"); if (r) r.hidden = false;
  });

  rendre(false);
})();
