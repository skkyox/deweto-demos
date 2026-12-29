// Maquette : rien n'est envoyé. Le panier vit dans l'onglet (sessionStorage).
(function () {
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  // Horaires OpenStreetMap (à confirmer) : mardi à vendredi 9 h-12 h et 14 h-19 h. Autres jours inconnus.
  // Jours fériés fixes : pas de retrait ces jours-là.
  var FERIES = ['1-0', '1-4', '8-4', '14-6', '15-7', '1-10', '11-10', '25-11'];
  var PLAGES = { 2: [[9, 12], [14, 19]], 3: [[9, 12], [14, 19]], 4: [[9, 12], [14, 19]], 5: [[9, 12], [14, 19]] };

  function maintenant() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { jour: j, h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
  }

  // État du jour
  var n = maintenant();
  var plages = PLAGES[n.jour];
  var texte, ouvert = false;
  if (!plages) {
    texte = 'Le ' + JOURS[n.jour] + ', horaires à confirmer';
  } else if (n.h >= 9 && n.h < 12) { ouvert = true; texte = 'Ouvert jusqu’à 12 h'; }
  else if (n.h >= 14 && n.h < 19) { ouvert = true; texte = 'Ouvert jusqu’à 19 h'; }
  else if (n.h < 9) { texte = 'Ouvre à 9 h'; }
  else if (n.h < 14) { texte = 'Réouverture à 14 h'; }
  else { texte = 'Fermé pour aujourd’hui'; }
  document.querySelectorAll('[data-etat]').forEach(function (el) { el.textContent = texte; });
  document.querySelectorAll('[data-point]').forEach(function (el) { if (ouvert) el.setAttribute('data-ouvert', ''); });
  document.querySelectorAll('[data-jour="' + n.jour + '"]').forEach(function (el) { el.setAttribute('data-aujourdhui', ''); });

  // Apparition douce
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.monte').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.monte').forEach(function (el) { el.classList.add('vu'); });
  }

  // Panier
  var CLE = 'potoroses-panier';
  var panier = {};
  try { panier = JSON.parse(sessionStorage.getItem(CLE)) || {}; } catch (e) { panier = {}; }
  function total() { var t = 0; for (var k in panier) t += panier[k]; return t; }
  function majCompte() {
    var t = total();
    document.querySelectorAll('[data-compte]').forEach(function (el) {
      el.textContent = t;
      if (t) el.removeAttribute('data-vide'); else el.setAttribute('data-vide', '');
    });
  }
  majCompte();

  var page = document.querySelector('[data-commande]');
  if (!page) return;

  var noms = {};
  page.querySelectorAll('[data-produit]').forEach(function (el) {
    var id = el.getAttribute('data-produit');
    noms[id] = el.getAttribute('data-nom');
    var out = el.querySelector('output');
    out.textContent = panier[id] || 0;
    el.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = (panier[id] || 0) + (b.hasAttribute('data-plus') ? 1 : -1);
        if (v < 0) v = 0; if (v > 9) v = 9;
        if (v) panier[id] = v; else delete panier[id];
        out.textContent = v;
        sessionStorage.setItem(CLE, JSON.stringify(panier));
        majCompte(); recap();
      });
    });
  });

  // Jours de retrait : les 8 prochains mardis à vendredis
  var jours = page.querySelector('[data-jours]');
  var d = new Date(); var faits = 0; var garde = 0;
  while (faits < 8 && garde < 30) {
    garde++;
    var wd = d.getDay();
    var aujourdhui = d.toDateString() === new Date().toDateString();
    if (PLAGES[wd] && FERIES.indexOf(d.getDate() + '-' + d.getMonth()) < 0 && !(aujourdhui && n.h >= 18)) {
      var lab = document.createElement('label'); lab.className = 'puce';
      var val = (aujourdhui ? 'Aujourd’hui' : JOURS[wd].charAt(0).toUpperCase() + JOURS[wd].slice(1)) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
      lab.innerHTML = '<input type="radio" name="jour"><span>' + (aujourdhui ? 'Aujourd’hui' : JOURS[wd].charAt(0).toUpperCase() + JOURS[wd].slice(1)) + '<small>' + d.getDate() + ' ' + MOIS[d.getMonth()] + '</small></span>';
      lab.querySelector('input').value = val;
      jours.appendChild(lab); faits++;
    }
    d.setDate(d.getDate() + 1);
  }

  page.addEventListener('change', recap);
  page.addEventListener('input', recap);

  function choisi(nom) { var c = page.querySelector('input[name="' + nom + '"]:checked'); return c ? c.value : ''; }

  function recap() {
    var ul = page.querySelector('[data-liste]');
    var vide = page.querySelector('[data-vide-recap]');
    ul.innerHTML = '';
    for (var k in panier) {
      var li = document.createElement('li');
      li.innerHTML = '<span></span><span>× ' + panier[k] + '</span>';
      li.firstChild.textContent = noms[k] || k;
      ul.appendChild(li);
    }
    vide.hidden = total() > 0;
    page.querySelector('[data-r-jour]').textContent = choisi('jour') || 'À choisir';
    page.querySelector('[data-r-heure]').textContent = choisi('heure') || 'À choisir';
    page.querySelector('[data-r-couleur]').textContent = choisi('couleur') || 'Au choix de la fleuriste';
  }
  recap();

  var bouton = page.querySelector('[data-envoyer]');
  bouton.addEventListener('click', function () {
    var manque = [];
    if (!total()) manque.push('un article');
    if (!choisi('jour')) manque.push('le jour');
    if (!choisi('heure')) manque.push('l’heure');
    if (!page.querySelector('#nom').value.trim()) manque.push('votre nom');
    if (!page.querySelector('#tel').value.trim()) manque.push('votre téléphone');
    var err = page.querySelector('[data-erreur]');
    var ok = page.querySelector('[data-confirme]');
    if (manque.length) {
      err.textContent = 'Il manque ' + manque.join(', ') + '.';
      err.setAttribute('data-visible', ''); ok.removeAttribute('data-visible');
      return;
    }
    err.removeAttribute('data-visible');
    ok.setAttribute('data-visible', '');
  });
})();
