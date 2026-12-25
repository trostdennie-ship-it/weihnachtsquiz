/* Ablauf auf einem Handy. Es gibt keinen Server und kein Haupthandy: Alle halten dieselben Zettel und zeigen denselben Schritt. */
(function () {
  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  /* Der Modus steckt im Rundenlink: #max-… oder ohne Zusatz Standard. So spielen alle in einer Runde dieselben Fragen */
  var teile = /^#(max-)?([a-z2-9]{20})$/.exec(location.hash) || [], M = R.MODI[teile[1] ? "max" : "standard"], F = FRAGEN.slice(0, M.fragen), ENDE = 2 * F.length + 1, runde = teile[2], fach = "wq-" + runde, zettel = {}, gesehen = {}, ich = null, netz = null, uhr = null, gezeigt = null, gemalt = "", schliesst = 0, leitungen = 0, start = Date.now(), tonAn = true, toene = {};
  addEventListener("hashchange", function () { location.reload(); });
  function lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function merke(k, w) { try { localStorage.setItem(k, JSON.stringify(w)); } catch (e) {} }
  function alle() { return Object.keys(zettel).map(function (k) { return zettel[k]; }); }
  function da(z) { return z === ich || Date.now() - gesehen[z.id] < 25000; }
  function sende() { ich.v++; zettel[ich.id] = ich; merke(fach, { ich: ich, uhr: uhr }); netz.zettel(ich); zeigen(); }
  function vor(von) { if (R.schritt(alle()) === von && von < ENDE) { ich.s = von + 1; sende(); } }

  /* Töne: erst nach einer Berührung erlaubt, deshalb beim ersten Knopfdruck freischalten */
  ["da", "frage", "loesung", "daneben", "finale", "tick", "zu"].forEach(function (n) { var a = new Audio("ton/" + n + ".mp3"); a.preload = "none"; toene[n] = a; });
  function ton(n) { if (!tonAn || document.hidden) return; var a = toene[n]; try { a.muted = false; a.currentTime = 0; var p = a.play(); if (p) p.catch(function () {}); } catch (e) {} }
  addEventListener("click", function frei() { removeEventListener("click", frei, true); for (var n in toene) (function (a) { a.muted = true; var p = a.play(); if (p) p.then(function () { if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false; } }, function () {}); })(toene[n]); wach(); }, true);
  $("#ton").onclick = function () { tonAn = !tonAn; this.setAttribute("aria-pressed", tonAn); };
  /* Bildschirm anlassen, sonst schläft das Handy beim Überlegen ein */
  function wach() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").catch(function () {}); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { wach(); if (ich) zeigen(); } });

  /* Die Bühnenfarbe sagt, was los ist: nacht = Frage, gruen/gold/eis = eigenes Ergebnis, rot = Anmeldung und Finale. Die Handyleiste zieht mit */
  function buehne(f) { if (document.body.dataset.buehne !== f) document.body.dataset.buehne = f; $("meta[name=theme-color]").content = getComputedStyle(document.body).getPropertyValue("--bg").trim(); }
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { buehne(document.body.dataset.buehne); });
  function nur(id) { ["start", "anmelden", "treff", "frage", "loesung", "finale"].forEach(function (s) { $("#" + s).hidden = s !== id; }); if (id !== "loesung") buehne({ anmelden: "rot", frage: "nacht", finale: "rot" }[id] || "hell"); $("#leiste").hidden = !ich; }
  function bild(name) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#s-" + name); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", name); s.append(u); return s; }
  /* Jede Person ist ein Lämpchen. Die Farbe folgt aus Einstieg und Kennung: auf allen Handys gleich, und wer später kommt, verschiebt keine */
  function birne(id) { var b = bild("birne"); b.classList.add("f" + alle().sort(function (x, y) { return x.ab - y.ab || (x.id < y.id ? -1 : 1); }).findIndex(function (z) { return z.id === id; }) % 4); return b; }
  var leuchtet = {};
  function kette(ziel, Z, namen, brennt, worte) {
    ziel.replaceChildren.apply(ziel, Z.map(function (z) {
      var an = brennt(z), l = el("li", an ? "" : "weg"), k = ziel.id + z.id + an + gezeigt; if (!leuchtet[k]) { leuchtet[k] = 1; l.classList.add("neu"); }
      l.append(birne(z.id)); if (namen) l.append(el("b", z.n.length > 10 ? "lang" : "", z.n), el("small", "", worte(z, an))); return l;
    }));
  }
  function zeile(cls, id, wer, was, plus, klein) { var l = el("li", cls + (id === ich.id ? " ich" : "")); var w = el("span", "wer", wer); if (was != null) w.append(el("span", "was", was)); l.append(birne(id), w); if (plus != null) { var p = el("span", "plus zahl", plus); if (klein) w.append(el("small", "", klein)); l.append(p); } if (/gut|nah/.test(cls)) l.append(bild(cls === "gut" ? "haken" : "stern")); return l; }
  function punkte(p) { return p.toLocaleString("de-DE") + (p === 1 ? " Punkt" : " Punkte"); }
  function rangliste(ziel, r) { ziel.replaceChildren.apply(ziel, r.map(function (x) { return zeile((x.platz === 1 ? "gut platz1" : ""), x.id, x.platz + ". " + x.n, null, x.p.toLocaleString("de-DE")); })); }
  function sichtbar(Z) { return Z.filter(function (z) { return z === ich || da(z) || Object.keys(z.a).length; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }); }

  /* Nach jedem Wechsel 0,4 s keine Tipps annehmen: der zweite Tipp eines Doppeltipps träfe sonst den Knopf, der neu unter dem Finger liegt */
  var ruhig = 0;
  function ruhe() { document.body.classList.add("ruhe"); clearTimeout(ruhig); ruhig = setTimeout(function () { document.body.classList.remove("ruhe"); }, 400); }
  function fokus(s) { $(s).focus({ preventScroll: true }); } /* Vorlesen und Tastatur gehen mit, wenn sich die Ansicht ändert */
  function zeigen() {
    if (!ich) return; var Z = sichtbar(alle()), s = R.schritt(alle()), i = Math.floor((s - 1) / 2), neu = s !== gezeigt;
    if (neu && gezeigt !== null) nachreichen(gezeigt); /* angefangene Antwort geht nicht verloren, wenn die Zeit abläuft */
    gezeigt = s; if (neu) { ruhe(); schliesst = 0; scrollTo(0, 0); }
    setze($("#ich"), ich.n); var bis = s === 0 ? 0 : s >= ENDE ? F.length : s % 2 ? i : i + 1, r = R.rang(F, Z, bis), mein = r.filter(function (x) { return x.id === ich.id; })[0]; $("#konto").hidden = !s; setze($("#punkte"), s ? punkte(mein.p) : "");
    if (s === 0) treff(Z); else if (s >= ENDE) finale(r, neu); else if (s % 2) frage(i, Z, neu); else loesung(i, Z, r, neu);
    if (neu) fokus(s === 0 ? "#treff h1" : s >= ENDE ? "#sieger" : s % 2 ? "#fragetext" : "#ergebnis");
  }
  function treff(Z) {
    nur("treff"); var n = Z.map(function (z) { return z.id + z.n + da(z); }).join(); if (n === gemalt) return; gemalt = n;
    kette($("#leute"), Z, true, da, function (z, an) { return z === ich ? "Du" : an ? "dabei" : "Verbindung weg"; });
  }
  function frage(i, Z, neu) {
    var f = F[i], a = ich.a[i];
    if (neu) {
      gemalt = ""; gewaehlt = null; if (!uhr || uhr.i !== i) { uhr = { i: i, t: Date.now() }; merke(fach, { ich: ich, uhr: uhr }); }
      $("#nr").textContent = "Frage " + (i + 1) + " von " + F.length; $("#zeit").classList.toggle("mal", R.mal(F, i) > 1); if (R.mal(F, i) > 1) $("#nr").append(el("b", "doppelt", "doppelte Punkte")); $("#fragetext").textContent = f.frage; $("#einheit").textContent = f.einheit || ""; $("#meldung").textContent = ""; var e = $("#antwort"); e.value = ""; e.inputMode = f.typ === "schaetzen" ? "decimal" : "text"; e.placeholder = f.jahr ? "Jahr" : f.typ === "schaetzen" ? "Schätzung" : "Deine Antwort"; ton("frage");
    }
    nur("frage"); $("#antwortform").hidden = !!a; $("#abgegeben").hidden = !a;
    jokerAnzeige(i, a);
    if (a) { setze($("#meine"), R.antwort(f, a.t) + (f.typ === "schaetzen" && f.einheit ? " " + f.einheit : "")); var fehlt = Z.filter(function (z) { return da(z) && z.ab <= i && !z.a[i]; }).map(function (z) { return z.n; }); var mitZ = Z.filter(function (z) { return z.a[i] || da(z) && z.ab <= i; }), wb = i + mitZ.map(function (z) { return z.id + !!z.a[i]; }).join(); if (wb !== gemalt) { gemalt = wb; kette($("#wartekette"), mitZ, true, function (z) { return !!z.a[i]; }, function (z, an) { return an ? "fertig" : "überlegt"; }); } setze($("#warten"), fehlt.length ? "Warten auf " + fehlt.join(", ") + "." : "Alle haben geantwortet."); }
    if (a && !Z.some(function (z) { return da(z) && z.ab <= i && !z.a[i]; }) && !schliesst) { schliesst = Date.now(); setTimeout(function () { schliesst = 0; var s = 2 * i + 1; if (!sichtbar(alle()).some(function (z) { return da(z) && z.ab <= i && !z.a[i]; })) vor(s); }, 1100); }
  }
  function abgeben(i, t, ms) { ich.a[i] = { t: t.trim().slice(0, 60), ms: ms }; }
  function nachreichen(s) { var i = (s - 1) / 2; if (s % 2 && s < ENDE && !ich.a[i] && ich.ab <= i && R.gueltig(F[i], $("#antwort").value)) { abgeben(i, $("#antwort").value, null); setTimeout(sende, 0); } }
  function loesung(i, Z, r, neu) {
    nur("loesung"); var f = F[i], w = R.werten(F, i, Z), a = ich.a[i], schluss = i === F.length - 1;
    if (neu) { gemalt = ""; ton(w.p[ich.id] ? "loesung" : "daneben"); $("#lnr").textContent = R.mal(F, i) > 1 ? "Frage " + (i + 1) + ", doppelte Punkte" : "Antworten auf Frage " + (i + 1); $("#lfrage").textContent = f.frage; $("#ltext").textContent = R.loesung(f); $("#linfo").textContent = f.info; $("#weiter").textContent = schluss ? "Zum Endstand" : "Nächste Frage"; sperre(); }
    var bild = JSON.stringify([Z.map(function (z) { return [z.id, z.n, z.a[i], z.d, z.j]; }), r]); if (bild === gemalt) return; gemalt = bild;
    var mal = R.mal(F, i), m = (w.p[ich.id] || 0) / mal; buehne(m >= 100 ? "gruen" : m ? "gold" : "eis"); $("#ergebnistext").textContent = m >= 100 ? (f.typ === "raten" ? "Richtig!" : "Genau getroffen!") : m >= 50 ? "Am nächsten dran!" : m ? "Am zweitnächsten dran" : a ? "Leider daneben" : "Keine Antwort"; $("#ergebnispunkte").textContent = m ? "+" + m * mal : ""; $("#platz").textContent = abstand(r);
    $("#tipps").replaceChildren.apply($("#tipps"), Z.slice().sort(function (x, y) { return (y === ich) - (x === ich); }).map(function (z) { var p = w.p[z.id], x = z.a[i]; return zeile(!p ? "" : p / mal >= 100 ? "gut" : "nah", z.id, z.n, x ? R.antwort(f, x.t) : "keine Antwort", p ? "+" + p : "0", [w.schnell === z.id ? "am schnellsten" : "", z.j[i] ? "mit Joker" : ""].filter(Boolean).join(", ")); }));
    $("#doch").hidden = !(f.typ === "raten" && a && (!w.p[ich.id] || ich.d.indexOf(i) >= 0)); $("#doch").textContent = ich.d.indexOf(i) >= 0 ? "Doch nicht zählen" : "Meine Antwort zählt doch"; rangliste($("#stand"), r);
  }
  /* Ein Tipp schaltet alle Handys weiter. Kurz sperren, damit jeder die Lösung sieht */
  function sperre() { var s = gezeigt; $("#weiter").disabled = true; setTimeout(function () { if (s === gezeigt) $("#weiter").disabled = false; }, 3000); }
  function abstand(r) {
    var x = r.filter(function (y) { return y.id === ich.id; })[0], o = r.filter(function (y) { return y.platz === 1; }), vorn = r.filter(function (y) { return y.p > x.p; }).pop();
    if (r.length < 2 || !r[0].p) return ""; if (vorn) return "Platz " + x.platz + ", " + punkte(vorn.p - x.p) + " hinter " + vorn.n; return o.length > 1 ? "Geteilter Platz 1" : "Platz 1, " + punkte(x.p - r[1].p) + " Vorsprung";
  }
  function finale(r, neu) {
    nur("finale"); if (neu) { gemalt = ""; ton("finale"); konfetti(); } var b = JSON.stringify(r); if (b === gemalt) return; gemalt = b;
    var o = r.filter(function (x) { return x.platz === 1; }); $("#sieger").textContent = o.length > 2 ? o.length + " auf Platz 1" : o.map(function (x) { return x.n; }).join(" und "); $("#sieger").className = o.length > 1 || o[0].n.length > 9 ? "lang" : ""; $("#siegtext").textContent = (o.length > 1 ? "Geteilter Sieg, je " : "gewinnt mit ") + punkte(o[0].p) + (o.length < 2 && o[0].p !== 1 ? "n" : ""); rangliste($("#endstand"), r); kette($("#siegkette"), sichtbar(alle()), false, function () { return true; });
  }
  /* Einmal Konfetti aus dem Namen heraus, danach Ruhe */
  function konfetti() {
    if (!document.body.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var k = el("div", "konfetti"); k.setAttribute("aria-hidden", "true"); $("#finale .buehne").append(k);
    for (var i = 0; i < 44; i++) { var t = el("i", "f" + i % 5), w = Math.PI * (1.05 + Math.random() * .9), d = 120 + Math.random() * 190; k.append(t);
      t.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: "translate(" + Math.cos(w) * d + "px," + Math.sin(w) * d * .7 + "px) rotate(" + d * 2 + "deg)", opacity: 1, offset: .45, easing: "cubic-bezier(.4,0,1,1)" }, { transform: "translate(" + Math.cos(w) * d * 1.25 + "px," + (260 + d * .5) + "px) rotate(" + d * 5 + "deg)", opacity: 0 }], { duration: 900 + Math.random() * 300, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" }); }
    setTimeout(function () { k.remove(); }, 1300);
  }

  /* Joker: erst wählen, dann bestätigen. Ein Fehltipp kostet nichts */
  var gewaehlt = null;
  function setze(e, t) { if (e.textContent !== t) e.textContent = t; } /* läuft viermal je Sekunde: nur anfassen, was sich ändert, sonst geht ein Antippen verloren */
  function jokerAnzeige(i, a) {
    var f = F[i], j = ich.j[i], summe = 0, letzte = F.length - i;
    document.querySelectorAll("#jokerwahl button").forEach(function (b) { var k = b.dataset.joker, n = R.uebrig(M, ich, k); summe += n; b.disabled = !n; b.setAttribute("aria-pressed", gewaehlt === k); setze(b.lastElementChild, R.JOKER[k].name + (M.joker > 1 ? " (" + n + ")" : "")); });
    $("#joker").hidden = !!j || !!a; setze($("#jokertitel"), !summe ? "Alle Joker verbraucht" : summe + 2 >= letzte ? (summe === 1 ? "Noch 1 Joker" : "Noch " + summe + " Joker") + (letzte === 1 ? ", letzte Frage" : " für " + letzte + " Fragen") : "Joker, höchstens einer pro Frage");
    $("#jokerfrage").hidden = !gewaehlt || !!j; $("#jokerwahl").hidden = !!gewaehlt; if (gewaehlt) setze($("#jokertext"), R.JOKER[gewaehlt][f.typ]);
    $("#tipp").hidden = !j; setze($("#tipp"), j ? R.hilfe(f, j) : ""); $("#halb").hidden = !j || j.k !== "halb";
    if (j && j.k === "halb") R.paar(f).forEach(function (t, k) { var b = $("#halb").children[k]; setze(b, t); b.setAttribute("aria-pressed", $("#antwort").value === t); });
  }
  document.querySelectorAll("#jokerwahl button").forEach(function (b) { b.onclick = function () { gewaehlt = b.dataset.joker; $("#jokerfrage").style.setProperty("--von", b.offsetLeft - b.parentNode.offsetLeft + b.offsetWidth / 2 + "px"); ruhe(); $("#meldung").textContent = ""; zeigen(); $("#jokerfrage").scrollIntoView({ block: "nearest" }); fokus("#jokertext"); }; });
  $("#jokernein").onclick = function () { ruhe(); var k = gewaehlt; gewaehlt = null; $("#meldung").textContent = ""; zeigen(); fokus("[data-joker=" + k + "]"); };
  $("#jokerja").onclick = function () {
    var i = (gezeigt - 1) / 2, k = gewaehlt, t = $("#antwort").value; if (!k || gezeigt % 2 === 0 || ich.a[i] || ich.j[i] || !R.uebrig(M, ich, k)) return;
    if (k === "stups" && F[i].typ === "schaetzen" && !R.gueltig(F[i], t)) { $("#meldung").textContent = "Trag zuerst Deine Schätzung ein."; $("#antwort").focus(); return; }
    ich.j[i] = k === "stups" && F[i].typ === "schaetzen" ? { k: k, t: t.trim().slice(0, 60) } : { k: k }; ruhe(); gewaehlt = null; $("#meldung").textContent = ""; sende(); fokus("#tipp");
  };
  document.querySelectorAll("#halb button").forEach(function (b) { b.onclick = function () { $("#antwort").value = b.textContent; $("#meldung").textContent = ""; zeigen(); }; });

  var tickte = -1;
  setInterval(function () {
    if (!ich) return; var s = R.schritt(alle()); if (s === 0 || s % 2 && s < ENDE) zeigen();
    if (s % 2 && s < ENDE && uhr) {
      var ms = Math.max(0, R.ZEIT * 1000 - (Date.now() - uhr.t)), sek = Math.ceil(ms / 1000); setze($("#rest"), sek > 59 ? "01:00" : "00:" + ("0" + sek).slice(-2)); $("#zeit").style.setProperty("--weg", 100 - ms / (R.ZEIT * 10));  $("#zeit").classList.toggle("knapp", sek <= 10);
      if (sek <= 5 && sek > 0 && sek !== tickte && !ich.a[uhr.i]) ton("tick"); tickte = sek;
      if (!ms) { ton("zu"); vor(s); }
    }
    var weg = !leitungen && Date.now() - start > 9000; $("#netz").hidden = !weg; if (weg) setze($("#netz"), "Keine Verbindung zu den anderen Handys. Ich versuche es weiter.");
  }, 250);

  $("#neu").onclick = function () { location.hash = ($("#max").checked ? "max-" : "") + zufall(20); };
  $("#nochmal").onclick = function () { location.hash = ""; };
  $("#namensform").onsubmit = function (e) {
    e.preventDefault(); var n = $("#name").value.replace(/\s+/g, " ").trim(); if (!/[^\W\d_]|[À-ɏ]/.test(n)) { $("#namensfehler").textContent = "Da fehlt noch Dein Name."; return; }
    if (alle().some(function (z) { return da(z) && z.n.toLowerCase() === n.toLowerCase(); })) { $("#namensfehler").textContent = n + " gibt es schon. Bitte einen anderen Namen wählen."; return; }
    var s = R.schritt(alle()); ich = { id: zufall(16), n: n, v: 0, s: 0, ab: Math.floor(s / 2), a: {}, j: {}, d: [] }; $("#name").blur(); ton("da"); sende();
  };
  $("#los").onclick = function () { vor(0); };
  $("#weiter").onclick = function () { if (gezeigt && gezeigt % 2 === 0) vor(gezeigt); };
  $("#doch").onclick = function () { ruhe(); var i = gezeigt / 2 - 1, k = ich.d.indexOf(i); if (k < 0) ich.d.push(i); else ich.d.splice(k, 1); sende(); };
  $("#antwortform").onsubmit = function (e) {
    e.preventDefault(); var i = (gezeigt - 1) / 2, t = $("#antwort").value; if (ich.a[i]) return;
    if (!R.gueltig(F[i], t)) { $("#meldung").textContent = t.trim() ? "Hier brauche ich eine Zahl." : "Da fehlt noch Deine Antwort."; $("#antwort").focus(); return; }
    abgeben(i, t, Date.now() - uhr.t); $("#antwort").blur(); ton("da"); sende(); fokus("#meine");
  };
  $("#teilen").onclick = function () {
    var b = this, u = location.href; if (navigator.share) return navigator.share({ title: "Dennie Family Weihnachtsquiz", text: "Spiel mit beim Weihnachtsquiz:", url: u }).catch(function () {});
    navigator.clipboard.writeText(u).then(function () { b.textContent = "Link kopiert"; setTimeout(function () { b.textContent = "Link verschicken"; }, 1800); }, function () { b.textContent = u; });
  };

  $("#modus").textContent = M.name + ": " + F.length + " Fragen"; $("#jokerzahl").textContent = M.joker > 1 ? "je zweimal" : "je einmal";
  if (!runde) return nur("start");
  var q = qrcode(0, "M"); q.addData(location.href); q.make(); $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $("#qr").setAttribute("role", "img"); $("#qr").setAttribute("aria-label", "QR-Code zum Mitspielen");
  $("#whatsapp").href = "https://wa.me/?text=" + encodeURIComponent("Spiel mit beim Weihnachtsquiz! Tipp auf den Link und gib Deinen Vornamen ein, dann bist Du in unserer Runde:\n" + location.href);
  var alt = lies(fach); if (alt && (ich = R.pruefen(alt.ich, F.length))) { zettel[ich.id] = ich; uhr = alt.uhr; }
  netz = new Netz(runde, function (o) {
    var z = R.pruefen(o, F.length); if (!z || ich && z.id === ich.id) return; if (!zettel[z.id] && alle().length >= 12) return; gesehen[z.id] = Date.now();
    if (!zettel[z.id] || z.v > zettel[z.id].v) { var neu = !zettel[z.id]; zettel[z.id] = z; if (neu && ich && !R.schritt(alle())) ton("da"); } zeigen();
  }, function (n) { leitungen = n; });
  if (ich) { netz.zettel(ich); zeigen(); } else nur("anmelden");
})();
