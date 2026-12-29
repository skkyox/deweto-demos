// Maquette : rien n'est envoyé, aucune donnée ne quitte la page.
(function () {
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  // Horaires OpenStreetMap (à confirmer) : lundi à samedi 9 h 30-19 h.
  function maintenant() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { jour: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
  }
  var n = maintenant(), texte, ouvert = false;
  if (n.jour === 0) texte = 'Fermé le dimanche';
  else if (n.h < 9.5) texte = 'Ouvre à 9 h 30';
  else if (n.h < 19) { ouvert = true; texte = 'Ouvert jusqu’à 19 h'; }
  else texte = n.jour === 6 ? 'Fermé, à lundi 9 h 30' : 'Fermé, à demain 9 h 30';
  document.querySelectorAll('[data-etat]').forEach(function (el) { el.textContent = texte; });
  document.querySelectorAll('[data-point]').forEach(function (el) { if (ouvert) el.setAttribute('data-ouvert', ''); });
  document.querySelectorAll('[data-jour="' + n.jour + '"]').forEach(function (el) { el.setAttribute('data-aujourdhui', ''); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.monte').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.monte').forEach(function (el) { el.classList.add('vu'); });
  }

  // Bouton « Envoyer » de la page contact
  document.querySelectorAll('[data-factice]').forEach(function (b) {
    b.addEventListener('click', function () { b.nextElementSibling.setAttribute('data-visible', ''); });
  });

  var page = document.querySelector('[data-reservation]');
  if (!page) return;
  var liste = page.querySelector('[data-livres]');
  var modele = liste.querySelector('.livre').cloneNode(true);
  var compteur = 1;

  page.querySelector('[data-ajouter]').addEventListener('click', function () {
    if (liste.children.length >= 5) return;
    compteur++;
    var l = modele.cloneNode(true);
    l.querySelectorAll('input').forEach(function (i) {
      i.value = '';
      var id = i.id.replace(/-\d+$/, '') + '-' + compteur;
      var lab = l.querySelector('label[for="' + i.id + '"]');
      i.id = id; if (lab) lab.setAttribute('for', id);
    });
    var r = document.createElement('button');
    r.type = 'button'; r.className = 'retirer'; r.textContent = 'Retirer';
    r.addEventListener('click', function () { l.remove(); fiche(); });
    l.appendChild(r);
    liste.appendChild(l);
    l.querySelector('input').focus();
    fiche();
  });

  page.addEventListener('input', fiche);
  page.addEventListener('change', fiche);

  function choisi(nom) { var c = page.querySelector('input[name="' + nom + '"]:checked'); return c ? c.value : ''; }

  function livres() {
    var out = [];
    liste.querySelectorAll('.livre').forEach(function (l) {
      var t = l.querySelector('[id^="titre"]').value.trim();
      var a = l.querySelector('[id^="auteur"]').value.trim();
      if (t || a) out.push({ t: t || 'Titre à préciser', a: a });
    });
    return out;
  }

  function fiche() {
    var ol = page.querySelector('[data-fiche-liste]');
    var vide = page.querySelector('[data-fiche-vide]');
    var ls = livres();
    ol.innerHTML = '';
    ls.forEach(function (x) {
      var li = document.createElement('li');
      var b = document.createElement('b'); b.textContent = x.t; li.appendChild(b);
      if (x.a) { var s = document.createElement('span'); s.textContent = x.a; li.appendChild(s); }
      ol.appendChild(li);
    });
    vide.hidden = ls.length > 0;
    page.querySelector('[data-f-prev]').textContent = choisi('prevenir') || 'À choisir';
  }
  fiche();

  page.querySelector('[data-envoyer]').addEventListener('click', function () {
    var manque = [];
    if (!livres().length) manque.push('un titre');
    if (!page.querySelector('#nom').value.trim()) manque.push('votre nom');
    if (!page.querySelector('#joindre').value.trim()) manque.push('un téléphone ou un mail');
    var err = page.querySelector('[data-erreur]'), ok = page.querySelector('[data-confirme]');
    if (manque.length) {
      err.textContent = 'Il manque ' + manque.join(', ') + '.';
      err.setAttribute('data-visible', ''); ok.removeAttribute('data-visible'); return;
    }
    err.removeAttribute('data-visible'); ok.setAttribute('data-visible', '');
  });
})();
