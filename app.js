/* The Office — logique de l'application.
   Les données (textes, réponses, indices) sont dans data.js. */
(function () {
  "use strict";

  var G = window.GAME;
  var T = G.textes;
  var CLE_SAUVEGARDE = "theoffice-partie-v1";
  var MIN = 60 * 1000;

  /* ================= Utilitaires ================= */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "texte") n.textContent = attrs[k];
      else if (k === "classe") n.className = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (e) { if (e) n.appendChild(typeof e === "string" ? document.createTextNode(e) : e); });
    return n;
  }
  function hash(type, valeur) { return window.hashReponse(G.sel, type, valeur); }
  function memeCarte(a, b) {
    var x = String(a).replace(/\D/g, ""), y = String(b).replace(/\D/g, "");
    return x !== "" && y !== "" && parseInt(x, 10) === parseInt(y, 10);
  }
  function format(ms) {
    var neg = ms < 0;
    var s = Math.floor(Math.abs(ms) / 1000);
    var m = Math.floor(s / 60), sec = s % 60;
    var txt = String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
    return (neg ? "−" : "") + txt;
  }
  function vibrer(motif) { try { if (navigator.vibrate) navigator.vibrate(motif); } catch (e) { /* rien */ } }

  /* ================= État & sauvegarde ================= */
  var etat = null;

  function nouvelEtat() {
    return {
      version: 1,
      debut: Date.now(),
      pauseDepuis: null,
      pauseTotale: 0,
      penalites: [],          // [{ t: horodatage, source: "68" | "manuelle" | ... }]
      resolu: {},             // { "12": true, "68": true, "rapport": true, ... }
      numerosTrouves: [],     // hash des numéros de téléphone trouvés
      indices: {},            // { idEnigme: niveau révélé 0..4 }
      journal: [],            // [{ carte, texte }]
      etape68: 0,             // 0 = boutons, 1 = référence
      fin: null
    };
  }
  function sauver() {
    try { localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(etat)); } catch (e) { /* navigation privée */ }
  }
  function charger() {
    try {
      var s = JSON.parse(localStorage.getItem(CLE_SAUVEGARDE));
      if (s && s.version === 1) return s;
    } catch (e) { /* rien */ }
    return null;
  }

  function maintenant() { return etat.fin || Date.now(); }
  function tempsEcoule() {
    var n = maintenant();
    var enPause = etat.pauseDepuis ? n - etat.pauseDepuis : 0;
    return Math.max(0, n - etat.debut - etat.pauseTotale - enPause);
  }
  function tempsPenalites() { return etat.penalites.length * G.penaliteMinutes * MIN; }
  function tempsRestant() { return G.dureeMinutes * MIN - tempsEcoule() - tempsPenalites(); }

  function ajouterJournal(carte, texte) {
    var deja = etat.journal.some(function (j) { return j.carte === carte && j.texte === texte; });
    if (!deja) etat.journal.push({ carte: carte, texte: texte });
  }

  /* ================= Chronomètre ================= */
  var minuterie = null;
  function majChrono() {
    if (!etat) return;
    var r = tempsRestant();
    var c = $("chrono");
    c.textContent = format(r);
    c.classList.toggle("negatif", r < 0);
    if (!$("pause").hidden) $("pause-chrono").textContent = format(r);
  }
  function demarrerMinuterie() {
    if (minuterie) clearInterval(minuterie);
    majChrono();
    minuterie = setInterval(majChrono, 250);
  }

  function penaliser(source) {
    etat.penalites.push({ t: Date.now(), source: source });
    sauver();
    majChrono();
    vibrer([80, 60, 80]);
    var c = $("chrono");
    c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash");
    var p = $("chrono-penalite");
    p.textContent = "−" + G.penaliteMinutes + ":00";
    p.classList.remove("montre"); void p.offsetWidth; p.classList.add("montre");
  }

  /* ================= Écran allumé (si Safari le permet) ================= */
  var verrouEcran = null;
  function garderEcranAllume() {
    try {
      if ("wakeLock" in navigator && !verrouEcran && document.visibilityState === "visible") {
        navigator.wakeLock.request("screen").then(function (v) {
          verrouEcran = v;
          v.addEventListener("release", function () { verrouEcran = null; });
        }).catch(function () { /* refusé : pas grave */ });
      }
    } catch (e) { /* rien */ }
  }

  /* ================= Fenêtres ================= */
  function confirmer(texte, oui, non) {
    return new Promise(function (resoudre) {
      $("modal-texte").textContent = texte;
      $("modal-oui").textContent = oui || "Oui";
      $("modal-non").textContent = non || "Annuler";
      $("modal").hidden = false;
      function fin(v) {
        $("modal").hidden = true;
        $("modal-oui").onclick = $("modal-non").onclick = null;
        resoudre(v);
      }
      $("modal-oui").onclick = function () { fin(true); };
      $("modal-non").onclick = function () { fin(false); };
      $("modal-oui").focus();
    });
  }

  // type : "succes" | "erreur" | "neutre" ; systeme : police « machine »
  function alerte(o) {
    return new Promise(function (resoudre) {
      var b = $("alerte-boite");
      b.className = "boite alerte " + (o.type || "neutre") + (o.systeme ? " systeme" : "");
      $("alerte-icone").textContent = o.type === "erreur" ? "⚠" : (o.type === "succes" ? "★" : "");
      $("alerte-texte").textContent = o.texte;
      $("alerte-sous").textContent = o.sous || "";
      $("alerte").hidden = false;
      $("alerte-ok").focus();
      $("alerte-ok").onclick = function () {
        $("alerte").hidden = true;
        $("alerte-ok").onclick = null;
        resoudre();
      };
    });
  }

  function erreurAvecPenalite(texte, source, systeme) {
    penaliser(source);
    return alerte({ type: "erreur", texte: texte, sous: "Pénalité : −" + G.penaliteMinutes + " min", systeme: systeme });
  }

  /* ================= Navigation ================= */
  function montrerEcran(id) {
    ["ecran-accueil", "ecran-jeu", "ecran-fin"].forEach(function (e) { $(e).hidden = e !== id; });
    window.scrollTo(0, 0);
  }
  function vue(contenu) {
    var v = $("vue");
    v.innerHTML = "";
    contenu.forEach(function (c) { if (c) v.appendChild(c); });
    window.scrollTo(0, 0);
  }
  function boutonRetour() {
    return el("button", { classe: "btn-retour", texte: "← Retour", onclick: vuePrincipale });
  }
  function boutonIndices(ids) {
    return el("button", {
      classe: "btn btn-contour", texte: "💡 Indices",
      onclick: function () { ids.length === 1 ? vueIndices(ids[0]) : vueChoixEnigmes(ids); }
    });
  }

  /* ================= Accueil ================= */
  function afficherAccueil() {
    $("titre-jeu").textContent = G.titre;
    $("sous-titre-jeu").textContent = G.sousTitre;
    $("btn-nouvelle").textContent = T.nouvellePartie;
    var r = $("btn-reprendre");
    r.textContent = T.reprendre;
    r.hidden = !etat;
    $("btn-nouvelle").className = etat ? "btn btn-contour" : "btn btn-or";
    montrerEcran("ecran-accueil");
  }

  function nouvellePartie() {
    var go = etat ? confirmer(T.confirmerNouvelle, "Recommencer") : Promise.resolve(true);
    go.then(function (ok) {
      if (!ok) return;
      etat = nouvelEtat();
      sauver();
      entrerJeu();
    });
  }

  function reprendrePartie() {
    if (!etat) return;
    if (etat.fin) { afficherFin(); return; }
    entrerJeu();
  }

  function entrerJeu() {
    montrerEcran("ecran-jeu");
    demarrerMinuterie();
    garderEcranAllume();
    vuePrincipale();
    if (etat.pauseDepuis) montrerPause();
  }

  /* ================= Pause ================= */
  function montrerPause() {
    $("pause-texte").textContent = T.enPause;
    $("pause").hidden = false;
    majChrono();
  }
  function mettreEnPause() {
    if (!etat || etat.fin) return;
    confirmer(T.confirmerPause, "Pause").then(function (ok) {
      if (!ok) return;
      etat.pauseDepuis = Date.now();
      sauver();
      montrerPause();
    });
  }
  function reprendreApresPause() {
    if (etat.pauseDepuis) {
      etat.pauseTotale += Date.now() - etat.pauseDepuis;
      etat.pauseDepuis = null;
      sauver();
    }
    $("pause").hidden = true;
    majChrono();
  }

  /* ================= Vue principale ================= */
  function vuePrincipale() {
    var champ = el("input", {
      id: "champ-carte", classe: "champ", type: "text", inputmode: "numeric",
      pattern: "[0-9]*", autocomplete: "off", maxlength: "4", "aria-label": T.saisieCarte
    });
    var msg = el("p", { classe: "message", "aria-live": "polite" });
    function ouvrir() {
      var v = champ.value.trim();
      if (!v) return;
      if (!ouvrirCarte(v)) {
        msg.textContent = T.carteInconnue;
        champ.select();
      }
    }
    champ.addEventListener("keydown", function (e) { if (e.key === "Enter") ouvrir(); });
    champ.addEventListener("input", function () {
      champ.value = champ.value.replace(/\D/g, "");
      msg.textContent = "";
    });

    var form = el("div", { classe: "carte-bloc saisie-carte" }, [
      el("label", { "for": "champ-carte", texte: T.saisieCarte }),
      champ,
      el("button", { classe: "btn btn-or", texte: T.ouvrir, onclick: ouvrir }),
      msg
    ]);

    var liste;
    if (etat.journal.length) {
      liste = el("ul", { classe: "journal" }, etat.journal.slice().reverse().map(function (j) {
        return el("li", null, [
          el("span", { classe: "j-carte", texte: "Carte " + j.carte }),
          el("span", { classe: "j-texte", texte: j.texte })
        ]);
      }));
    } else {
      liste = el("p", { classe: "vide", texte: "—" });
    }

    vue([form, el("h3", { texte: T.journal }), liste]);
  }

  function ouvrirCarte(numero) {
    var cles = Object.keys(G.machines);
    for (var i = 0; i < cles.length; i++) {
      if (memeCarte(cles[i], numero)) { ouvrirMachine(cles[i]); return true; }
    }
    if (memeCarte(G.rapport.carte, numero)) { vueRapport(); return true; }
    var ids = G.enigmes.filter(function (e) {
      return e.cartes.some(function (c) { return memeCarte(c, numero); });
    }).map(function (e) { return e.id; });
    if (ids.length === 1) { vueIndices(ids[0]); return true; }
    if (ids.length > 1) { vueChoixEnigmes(ids); return true; }
    return false;
  }

  function ouvrirMachine(cle) {
    var m = G.machines[cle];
    if (m.type === "gelee") vueGelee(cle, m);
    else if (m.type === "telephone") vueTelephone(cle, m);
    else if (m.type === "schrute") vueSchrute(cle, m);
  }

  /* ================= Machine : gelée ================= */
  function vueGelee(cle, m) {
    var resolu = !!etat.resolu[cle];
    var rotation = resolu ? m.angleRevelation : 0;
    var img = el("img", { src: m.image, alt: "", draggable: "false" });
    var modif = el("div", { classe: "gelee-modif", texte: m.modificateur });
    var rotor = el("div", { classe: "gelee-rotor" }, [img, modif]);
    var disque = el("div", { classe: "gelee-disque", role: "img", "aria-label": m.consigne }, [rotor]);
    var consigne = el("p", { classe: "gelee-consigne", texte: resolu ? "" : "↻  " + m.consigne });
    var resultat = el("p", { classe: "gelee-resultat", texte: resolu ? m.modificateur : "" });

    function distance(a, b) {
      var d = Math.abs((((a - b) % 360) + 360) % 360);
      return Math.min(d, 360 - d);
    }
    function dessiner() {
      rotor.style.transform = "rotate(" + rotation + "deg)";
      var d = distance(rotation, m.angleRevelation);
      modif.style.opacity = resolu ? 1 : Math.max(0, Math.min(1, (45 - d) / 30));
    }
    function reveler() {
      resolu = true;
      rotation = m.angleRevelation;
      etat.resolu[cle] = true;
      ajouterJournal(cle, m.modificateur);
      sauver();
      vibrer(60);
      consigne.textContent = "";
      resultat.textContent = m.modificateur;
      disque.style.transition = "none";
      rotor.style.transition = "transform .3s";
      dessiner();
    }

    var actif = false, angleDepart = 0, rotationDepart = 0;
    function angleDe(e) {
      var r = disque.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    }
    disque.addEventListener("pointerdown", function (e) {
      if (resolu) return;
      actif = true;
      rotor.style.transition = "none";
      angleDepart = angleDe(e);
      rotationDepart = rotation;
      try { disque.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
      e.preventDefault();
    });
    disque.addEventListener("pointermove", function (e) {
      if (!actif || resolu) return;
      var delta = angleDe(e) - angleDepart;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      rotation = rotationDepart + delta;
      // on accumule pour permettre plusieurs tours
      rotationDepart = rotation; angleDepart = angleDe(e);
      dessiner();
      if (distance(rotation, m.angleRevelation) < 12) { actif = false; reveler(); }
    });
    function stop() {
      if (actif && !resolu && distance(rotation, m.angleRevelation) < 30) reveler();
      actif = false;
    }
    disque.addEventListener("pointerup", stop);
    disque.addEventListener("pointercancel", stop);

    dessiner();
    vue([
      boutonRetour(),
      el("h2", { texte: m.titre }),
      el("div", { classe: "gelee-zone" }, [disque, consigne, resultat]),
      el("div", { classe: "bas-vue" }, [boutonIndices(m.indices)])
    ]);
  }

  /* ================= Machine : téléphone ================= */
  function vueTelephone(cle, m) {
    var numero = "";
    var ecran = el("div", { classe: "tel-ecran", "aria-live": "polite" });
    function formater(n) { return n.length > 3 && n.length <= 7 ? n.slice(0, 3) + "-" + n.slice(3) : n; }
    function maj() {
      ecran.textContent = numero ? formater(numero) : "___-____";
      ecran.classList.toggle("vide-ecran", !numero);
    }
    function taper(ch) { if (numero.length < 14) { numero += ch; maj(); vibrer(10); } }
    function effacer() { numero = numero.slice(0, -1); maj(); }
    function appeler() {
      if (!numero) return;
      var h = hash("telephone", numero);
      var trouve = null;
      m.numeros.forEach(function (n) { if (n.hash === h) trouve = n; });
      var compose = formater(numero);
      numero = ""; maj();
      if (trouve && trouve.penalite) {
        erreurAvecPenalite(trouve.resultat, cle, true);
      } else if (trouve && trouve.neutre) {
        alerte({ type: "neutre", texte: trouve.resultat, sous: compose, systeme: true });
      } else if (trouve) {
        if (etat.numerosTrouves.indexOf(h) < 0) etat.numerosTrouves.push(h);
        etat.resolu[cle] = true;
        ajouterJournal(cle, trouve.resultat);
        sauver();
        vibrer(60);
        alerte({ type: "succes", texte: trouve.resultat, sous: compose });
      } else {
        erreurAvecPenalite(m.erreur, cle);
      }
    }

    var touches = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(function (t) {
      return el("button", { classe: "tel-touche", texte: t, "aria-label": t, onclick: function () { taper(t); } });
    });
    var clavier = el("div", { classe: "tel-clavier" }, touches);
    var actions = el("div", { classe: "tel-actions" }, [
      el("button", { classe: "btn tel-effacer", texte: "⌫", "aria-label": "Effacer", onclick: effacer }),
      el("button", { classe: "btn tel-appel", texte: "📞 Appeler", onclick: appeler })
    ]);

    // clavier d'ordinateur
    function clavierPhysique(e) {
      if (!$("modal").hidden || !$("alerte").hidden) return;
      if (/^[0-9*#]$/.test(e.key)) taper(e.key);
      else if (e.key === "Backspace") effacer();
      else if (e.key === "Enter") appeler();
    }
    document.addEventListener("keydown", clavierPhysique);
    var retour = boutonRetour();
    retour.addEventListener("click", function () { document.removeEventListener("keydown", clavierPhysique); });
    var indices = boutonIndices(m.indices);
    indices.addEventListener("click", function () { document.removeEventListener("keydown", clavierPhysique); });

    maj();
    vue([
      retour,
      el("h2", { texte: m.titre }),
      el("div", { classe: "tel" }, [ecran, clavier, actions]),
      el("div", { classe: "bas-vue" }, [indices])
    ]);
  }

  /* ================= Machine : Schrute Security Systems ================= */
  function vueSchrute(cle, m) {
    var sequence = [];
    var voyants = el("div", { classe: "sss-voyants", "aria-hidden": "true" });
    var corps = el("div");

    function majVoyants() {
      voyants.innerHTML = "";
      for (var i = 0; i < m.longueurSequence; i++) {
        var cls = "sss-led";
        if (etat.resolu[cle] || etat.etape68 === 1) cls += " ok";
        else if (i < sequence.length) cls += " on";
        voyants.appendChild(el("span", { classe: cls }));
      }
    }

    function etapeBoutons() {
      corps.innerHTML = "";
      var grille = el("div", { classe: "sss-boutons" }, m.boutons.map(function (b) {
        var btn = el("button", { classe: "sss-bouton", texte: b.label, "aria-label": b.label });
        btn.style.background = b.couleur;
        btn.style.color = b.texte;
        btn.addEventListener("click", function () { appuyer(b.id); });
        return btn;
      }));
      corps.appendChild(grille);
    }

    function appuyer(id) {
      if (sequence.length >= m.longueurSequence) return;
      sequence.push(id);
      vibrer(15);
      majVoyants();
      if (sequence.length === m.longueurSequence) {
        var ok = hash("sequence", sequence) === m.hashSequence;
        sequence = [];
        if (ok) {
          etat.etape68 = 1;
          sauver();
          vibrer(60);
          majVoyants();
          etapeReference();
        } else {
          setTimeout(function () {
            erreurAvecPenalite(m.erreur, cle, true).then(majVoyants);
          }, 200);
        }
      }
    }

    function etapeReference() {
      corps.innerHTML = "";
      var champ = el("input", {
        id: "champ-ref", classe: "champ", type: "text", autocomplete: "off", autocapitalize: "characters",
        spellcheck: "false", placeholder: m.exempleReference, maxlength: "12"
      });
      function valider() {
        if (!champ.value.trim()) return;
        if (hash("reference", champ.value) === m.hashReference) {
          etat.resolu[cle] = true;
          etat.etape68 = 2;
          ajouterJournal(cle, m.resultat);
          sauver();
          vibrer(60);
          alerte({ type: "succes", texte: m.resultat }).then(function () { etapeFinie(); });
        } else {
          champ.value = "";
          erreurAvecPenalite(m.erreur, cle, true);
        }
      }
      champ.addEventListener("keydown", function (e) { if (e.key === "Enter") valider(); });
      corps.appendChild(el("div", { classe: "sss-ref" }, [
        el("label", { "for": "champ-ref", texte: m.libelleReference }),
        champ,
        el("button", { classe: "btn btn-or", texte: "Valider", onclick: valider }),
        el("button", {
          classe: "btn btn-contour btn-petit", texte: "↺ Recommencer depuis les boutons",
          onclick: function () { etat.etape68 = 0; sauver(); majVoyants(); etapeBoutons(); }
        })
      ]));
    }

    function etapeFinie() {
      corps.innerHTML = "";
      majVoyants();
      corps.appendChild(el("p", { classe: "alerte-texte", texte: m.resultat, style: "text-align:center;color:#34E06B;font-family:'Courier New',monospace" }));
    }

    var panneau = el("div", { classe: "sss" }, [
      el("div", { classe: "sss-entete", texte: m.entete }),
      el("div", { classe: "sss-bandeau", texte: m.bandeau }),
      voyants,
      corps
    ]);

    majVoyants();
    if (etat.resolu[cle]) etapeFinie();
    else if (etat.etape68 === 1) etapeReference();
    else etapeBoutons();

    vue([
      boutonRetour(),
      el("h2", { texte: m.titre }),
      panneau,
      el("div", { classe: "bas-vue" }, [boutonIndices(m.indices)])
    ]);
  }

  /* ================= Rapport final ================= */
  function vueRapport() {
    var R = G.rapport;
    var selects = [];
    var questions = R.questions.map(function (q, i) {
      var opts = typeof q.options === "string" ? R.listes[q.options] : q.options;
      var s = el("select", { id: "q-" + q.id }, [el("option", { value: "", texte: "— Choisir —" })].concat(
        opts.map(function (o) { return el("option", { value: o.id, texte: o.label }); })
      ));
      selects.push(s);
      return el("div", { classe: "question" }, [el("label", { "for": "q-" + q.id, texte: (i + 1) + ". " + q.label }), s]);
    });
    var msg = el("p", { classe: "message", "aria-live": "polite" });

    function envoyer() {
      var reponses = selects.map(function (s) { return s.value; });
      if (reponses.some(function (r) { return !r; })) { msg.textContent = T.rapportIncomplet; return; }
      msg.textContent = "";
      confirmer(T.confirmerRapport, "Envoyer").then(function (ok) {
        if (!ok) return;
        if (hash("rapport", reponses) === R.hash) {
          etat.resolu.rapport = true;
          ajouterJournal(R.carte, R.resultat);
          etat.fin = Date.now();
          if (etat.pauseDepuis) { etat.pauseTotale += etat.fin - etat.pauseDepuis; etat.pauseDepuis = null; }
          sauver();
          majChrono();
          vibrer([60, 40, 60, 40, 120]);
          alerte({ type: "succes", texte: R.resultat }).then(afficherFin);
        } else {
          erreurAvecPenalite(R.erreur, "rapport");
        }
      });
    }

    if (etat.resolu.rapport) { afficherFin(); return; }

    vue([
      boutonRetour(),
      el("h2", { texte: R.titre }),
      el("div", { classe: "carte-bloc" }, questions.concat([
        el("button", { classe: "btn btn-or", texte: "Envoyer le rapport", onclick: envoyer }),
        msg
      ])),
      el("div", { classe: "bas-vue" }, [boutonIndices(R.indices)])
    ]);
  }

  /* ================= Indices ================= */
  function enigme(id) { return G.enigmes.filter(function (e) { return e.id === id; })[0]; }

  function vueChoixEnigmes(ids) {
    vue([
      boutonRetour(),
      el("h2", { texte: "💡 Indices" }),
      el("div", { classe: "liste-enigmes" }, ids.map(function (id) {
        var e = enigme(id);
        return el("button", { classe: "btn btn-contour", texte: e.titre, onclick: function () { vueIndices(id); } });
      }))
    ]);
  }

  // Rend les adresses http(s) cliquables (ouvertes dans un nouvel onglet).
  function texteAvecLiens(texte) {
    var p = el("p", { classe: "indice-texte" });
    String(texte).split(/(https?:\/\/\S+)/).forEach(function (morceau) {
      if (/^https?:\/\//.test(morceau)) {
        p.appendChild(el("a", { href: morceau, target: "_blank", rel: "noopener", texte: "▶ Voir le film" }));
      } else if (morceau) {
        p.appendChild(document.createTextNode(morceau));
      }
    });
    return p;
  }

  function vueIndices(id) {
    var e = enigme(id);
    if (!e) { vuePrincipale(); return; }
    var niveau = etat.indices[id] || 0;
    var blocs = [];
    for (var i = 0; i < niveau && i < 4; i++) {
      var sol = i === 3;
      blocs.push(el("div", { classe: "indice" + (sol ? " solution" : "") }, [
        el("div", { classe: "indice-titre", texte: sol ? "Solution" : "Indice " + (i + 1) }),
        texteAvecLiens(sol ? e.solution : e.indices[i])
      ]));
    }
    var suivant = null;
    if (niveau < 4) {
      var estSol = niveau === 3;
      var libelle = estSol ? "Voir la solution" : "Voir l'indice " + (niveau + 1);
      var question = estSol ? T.confirmerSolution : T.confirmerIndice.replace("{n}", niveau + 1);
      suivant = el("button", {
        classe: "btn " + (estSol ? "btn-danger" : "btn-or"), texte: libelle,
        onclick: function () {
          confirmer(question, "Afficher").then(function (ok) {
            if (!ok) return;
            etat.indices[id] = niveau + 1;
            sauver();
            vueIndices(id);
          });
        }
      });
    }
    vue([boutonRetour(), el("h2", { texte: "💡 " + e.titre })].concat(blocs).concat([suivant]));
  }

  /* ================= Fin ================= */
  function afficherFin() {
    var ecoule = tempsEcoule();
    var pen = tempsPenalites();
    var total = ecoule + pen;
    var restant = G.dureeMinutes * MIN - total;
    var nbIndices = 0, nbSolutions = 0;
    Object.keys(etat.indices).forEach(function (k) {
      var n = etat.indices[k];
      nbIndices += Math.min(n, 3);
      if (n >= 4) nbSolutions++;
    });
    function ligne(t, v, rouge) {
      return el("div", null, [el("dt", { texte: t }), el("dd", { texte: v, classe: rouge ? "rouge" : "" })]);
    }
    var dl = $("fin-stats");
    dl.innerHTML = "";
    [
      ligne("Temps total (pénalités incluses)", format(total)),
      ligne(restant >= 0 ? "Temps restant" : "Dépassement", format(Math.abs(restant)), restant < 0),
      ligne("Temps de jeu réel", format(ecoule)),
      ligne("Pénalités", etat.penalites.length + " (−" + (etat.penalites.length * G.penaliteMinutes) + " min)"),
      ligne("Indices utilisés", String(nbIndices)),
      ligne("Solutions consultées", String(nbSolutions))
    ].forEach(function (l) { dl.appendChild(l); });
    $("fin-titre").textContent = T.finTitre;
    montrerEcran("ecran-fin");
  }

  /* ================= Démarrage ================= */
  function init() {
    document.title = G.titre;
    etat = charger();

    $("btn-nouvelle").addEventListener("click", nouvellePartie);
    $("btn-reprendre").addEventListener("click", reprendrePartie);
    $("btn-fin-accueil").addEventListener("click", afficherAccueil);
    $("btn-pause").textContent = "⏸ " + T.pause;
    $("btn-pause").addEventListener("click", mettreEnPause);
    $("btn-penalite").textContent = "⚠ " + T.penaliteManuelle;
    $("btn-penalite").addEventListener("click", function () {
      if (!etat || etat.fin) return;
      confirmer(T.confirmerPenalite, "Pénalité").then(function (ok) { if (ok) penaliser("manuelle"); });
    });
    $("btn-reprise").addEventListener("click", reprendreApresPause);
    $("btn-pause-accueil").addEventListener("click", function () {
      $("pause").hidden = true;
      afficherAccueil();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && etat && !$("ecran-jeu").hidden) {
        majChrono();
        garderEcranAllume();
      }
    });

    afficherAccueil();

    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("sw.js").catch(function () { /* hors ligne indisponible */ });
    }
  }

  init();
})();
