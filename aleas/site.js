/* aléas, maquette Deweto. Rien n'est envoyé, rien n'est enregistré. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var tous = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Horaires OpenStreetMap (26/10/2026) : mardi à samedi, 11 h à 19 h. À confirmer par la boutique.
  var p = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', hourCycle: 'h23', day: 'numeric', month: 'numeric' })
    .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
  var j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = +p.hour;
  var ferie = ['1/1', '1/5', '8/5', '14/7', '15/8', '1/11', '11/11', '25/12'].indexOf(p.day + '/' + p.month) > -1;
  var texte = ferie ? 'Jour férié, écrivez avant de venir'
    : j > 1 && h >= 11 && h < 19 ? "Ouvert aujourd'hui jusqu'à 19 h"
    : j > 1 && h < 11 ? "Ouvert aujourd'hui de 11 h à 19 h"
    : j > 1 && j < 6 ? 'Fermé ce soir, ouvert demain à 11 h'
    : j === 1 ? "Fermé aujourd'hui, ouvert demain à 11 h" : 'Fermé, ouvert mardi à 11 h';
  tous('[data-auj]').forEach(function (e) { e.textContent = texte; });
  tous('[data-j]').forEach(function (e) { if (+e.dataset.j === j) e.className = 'auj'; });

  // L'armoire
  var arm = $('#armoire');
  if (arm) {
    var cases = tous('.case', arm), eti = $('#etiquette'), bouton = $('#hasard');
    var fermees = function () { return cases.filter(function (c) { return !c.classList.contains('ouverte'); }); };
    var montrer = function (c) {
      cases.forEach(function (x) { x.classList.toggle('choisie', x === c); });
      c.classList.add('ouverte');
      c.setAttribute('aria-label', 'Voir ' + c.dataset.d);
      $('b', eti).textContent = c.dataset.u;
      $('span', eti).textContent = c.dataset.p;
      $('a', eti).href = 'trouvailles.html#' + c.dataset.a;
      bouton.textContent = fermees().length ? 'Ouvrir une porte au hasard' : 'Refermer les portes';
    };
    arm.addEventListener('click', function (e) {
      var c = e.target.closest('.case');
      if (c) montrer(c);
    });
    bouton.addEventListener('click', function () {
      var f = fermees();
      if (f.length) return montrer(f[Math.floor(Math.random() * f.length)]);
      cases.forEach(function (c, i) {
        c.classList.remove('ouverte', 'choisie');
        c.setAttribute('aria-label', 'Ouvrir la porte ' + (i + 1));
      });
      $('b', eti).textContent = 'Tout est refermé';
      $('span', eti).textContent = "On ne sait jamais vraiment ce que l'on va trouver.";
      bouton.textContent = 'Ouvrir une porte au hasard';
    });
  }

  // Les étiquettes cadeaux
  var tirer = $('#tirer');
  if (tirer) {
    var ids = tous('#idees .tag'), ici = 0;
    tirer.addEventListener('click', function () {
      var n; do { n = Math.floor(Math.random() * ids.length); } while (n === ici);
      ici = n;
      var d = document.createElement('div');
      d.className = ids[n].className + ' tire';
      d.innerHTML = ids[n].innerHTML;
      $('#tirage').replaceChildren(d);
    });
  }

  // Les rayons : l'onglet suit la lecture
  var ong = tous('.onglets a');
  if (ong.length && 'IntersectionObserver' in window) {
    var barre = $('.onglets div');
    var obs = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        if (!x.isIntersecting) return;
        ong.forEach(function (a) {
          var oui = a.hash === '#' + x.target.id;
          if (oui) { a.setAttribute('aria-current', 'true'); barre.scrollTo({ left: a.offsetLeft - 24, behavior: 'auto' }); }
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-20% 0px -75% 0px' });
    tous('.rayon').forEach(function (s) { obs.observe(s); });
  }

  // Formulaire factice
  var form = $('#form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var faux = tous('input,textarea', form).filter(function (c) {
      var ok = c.value.trim() && c.checkValidity();
      if (ok) c.removeAttribute('aria-invalid'); else c.setAttribute('aria-invalid', 'true');
      return !ok;
    });
    $('#retour').textContent = faux.length ? 'Il manque ' + (faux[0].name === 'nom' ? 'votre nom.' : faux[0].name === 'mail' ? 'une adresse e-mail valide.' : 'votre message.')
      : "C'est une maquette : votre message n'a pas été envoyé.";
    if (faux.length) faux[0].focus();
  });
})();
