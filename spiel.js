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
  ["da", "frage", "loesung", "daneben", "finale", "tick", "zu"].forEach(function (n) { var a = new Audio("ton/" + n + ".mp3"); a.preload = "auto"; toene[n] = a; });
  function ton(n) { if (!tonAn || document.hidden) return; var a = toene[n]; try { a.muted = false; a.currentTime = 0; var p = a.play(); if (p) p.catch(function () {}); } catch (e) {} }
  addEventListener("click", function frei() { removeEventListener("click", frei, true); for (var n in toene) (function (a) { a.muted = true; var p = a.play(); if (p) p.then(function () { if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false; } }, function () {}); })(toene[n]); wach(); }, true);
  $("#ton").onclick = function () { tonAn = !tonAn; this.setAttribute("aria-pressed", tonAn); this.textContent = tonAn ? "Ton an" : "Ton aus"; };
  /* Bildschirm anlassen, sonst schläft das Handy beim Überlegen ein */
  function wach() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").catch(function () {}); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { wach(); if (ich) zeigen(); } });

  function nur(id) { ["start", "anmelden", "treff", "frage", "loesung", "finale"].forEach(function (s) { $("#" + s).hidden = s !== id; }); document.body.classList.toggle("dunkel", id === "frage" || id === "loesung"); $("#leiste").hidden = !ich; }
  function zeile(cls, wer, was, plus, klein) { var l = el("li", cls); l.append(el("span", "wer", wer)); if (was != null) l.append(el("span", "was", was)); if (plus != null) { var p = el("span", "plus zahl", plus); if (klein) p.append(el("small", "", klein)); l.append(p); } return l; }
  function punkte(p) { return p.toLocaleString("de-DE") + (p === 1 ? " Punkt" : " Punkte"); }
  function rangliste(ziel, r) { ziel.replaceChildren.apply(ziel, r.map(function (x) { return zeile((x.platz === 1 ? "gut" : ""), x.platz + ". " + x.n, null, punkte(x.p)); })); }
  function sichtbar(Z) { return Z.filter(function (z) { return z === ich || da(z) || Object.keys(z.a).length; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }); }

  function zeigen() {
    if (!ich) return; var Z = sichtbar(alle()), s = R.schritt(alle()), i = Math.floor((s - 1) / 2), neu = s !== gezeigt;
    if (neu && gezeigt !== null) nachreichen(gezeigt); /* angefangene Antwort geht nicht verloren, wenn die Zeit abläuft */
    gezeigt = s; if (neu) { schliesst = 0; scrollTo(0, 0); }
    $("#ich").textContent = ich.n; var bis = s === 0 ? 0 : s >= ENDE ? F.length : s % 2 ? i : i + 1, r = R.rang(F, Z, bis), mein = r.filter(function (x) { return x.id === ich.id; })[0]; $("#konto").textContent = s ? punkte(mein.p) : "";
    if (s === 0) return treff(Z); if (s >= ENDE) return finale(r, neu); if (s % 2) return frage(i, Z, neu); loesung(i, Z, r, neu);
  }
  function treff(Z) {
    nur("treff"); var n = Z.map(function (z) { return z.id + z.n + da(z); }).join(); if (n === gemalt) return; gemalt = n;
    $("#leute").replaceChildren.apply($("#leute"), Z.map(function (z) { return zeile(da(z) ? "gut" : "weg", z.n, null, z === ich ? "Du" : da(z) ? "dabei" : "Verbindung weg"); }));
  }
  function frage(i, Z, neu) {
    var f = F[i], a = ich.a[i];
    if (neu) {
      gemalt = ""; gewaehlt = null; if (!uhr || uhr.i !== i) { uhr = { i: i, t: Date.now() }; merke(fach, { ich: ich, uhr: uhr }); }
      $("#nr").textContent = "Frage " + (i + 1) + " von " + F.length + (R.mal(F, i) > 1 ? ", doppelte Punkte" : ""); $("#fragetext").textContent = f.frage; $("#einheit").textContent = f.einheit || ""; $("#meldung").textContent = ""; var e = $("#antwort"); e.value = ""; e.inputMode = f.typ === "schaetzen" ? "decimal" : "text"; e.placeholder = f.jahr ? "Jahr" : f.typ === "schaetzen" ? "Deine Schätzung" : "Deine Antwort"; ton("frage");
    }
    nur("frage"); $("#antwortform").hidden = !!a; $("#abgegeben").hidden = !a;
    jokerAnzeige(i, a);
    if (a) { $("#meine").textContent = R.antwort(f, a.t) + (f.typ === "schaetzen" && f.einheit ? " " + f.einheit : ""); var fehlt = Z.filter(function (z) { return da(z) && z.ab <= i && !z.a[i]; }).map(function (z) { return z.n; }); $("#warten").textContent = fehlt.length ? "Warten auf " + fehlt.join(", ") + "." : "Alle haben geantwortet."; }
    if (a && !Z.some(function (z) { return da(z) && z.ab <= i && !z.a[i]; }) && !schliesst) { schliesst = Date.now(); setTimeout(function () { schliesst = 0; var s = 2 * i + 1; if (!sichtbar(alle()).some(function (z) { return da(z) && z.ab <= i && !z.a[i]; })) vor(s); }, 1100); }
  }
  function abgeben(i, t, ms) { ich.a[i] = { t: t.trim().slice(0, 60), ms: ms }; }
  function nachreichen(s) { var i = (s - 1) / 2; if (s % 2 && s < ENDE && !ich.a[i] && ich.ab <= i && R.gueltig(F[i], $("#antwort").value)) { abgeben(i, $("#antwort").value, null); setTimeout(sende, 0); } }
  function loesung(i, Z, r, neu) {
    nur("loesung"); var f = F[i], w = R.werten(F, i, Z), a = ich.a[i], schluss = i === F.length - 1;
    if (neu) { gemalt = ""; ton(w.p[ich.id] ? "loesung" : "daneben"); $("#lnr").textContent = "Lösung zu Frage " + (i + 1); $("#lfrage").textContent = f.frage; $("#ltext").textContent = R.loesung(f); $("#linfo").textContent = f.info; $("#weiter").textContent = schluss ? "Zum Endstand" : "Nächste Frage"; }
    var bild = JSON.stringify([Z.map(function (z) { return [z.id, z.n, z.a[i], z.d, z.j]; }), r]); if (bild === gemalt) return; gemalt = bild;
    $("#tipps").replaceChildren.apply($("#tipps"), Z.map(function (z) { var p = w.p[z.id], x = z.a[i]; return zeile(p ? "gut" : "", z.n, x ? R.antwort(f, x.t) : "keine Antwort", p ? "+" + p : "0", [w.schnell === z.id ? "am schnellsten" : "", z.j[i] ? "mit Joker" : ""].filter(Boolean).join(", ")); }));
    $("#doch").hidden = !(f.typ === "raten" && a && (!w.p[ich.id] || ich.d.indexOf(i) >= 0)); $("#doch").textContent = ich.d.indexOf(i) >= 0 ? "Doch nicht zählen" : "Meine Antwort zählt doch"; rangliste($("#stand"), r);
  }
  function finale(r, neu) {
    nur("finale"); if (neu) { gemalt = ""; ton("finale"); } var b = JSON.stringify(r); if (b === gemalt) return; gemalt = b;
    var o = r.filter(function (x) { return x.platz === 1; }); $("#sieger").textContent = o.map(function (x) { return x.n; }).join(" und "); $("#siegtext").textContent = (o.length > 1 ? "teilen sich den Sieg, je " : "gewinnt! ") + punkte(o[0].p); rangliste($("#endstand"), r);
  }

  /* Joker: erst wählen, dann bestätigen. Ein Fehltipp kostet nichts */
  var gewaehlt = null;
  function jokerAnzeige(i, a) {
    var f = F[i], j = ich.j[i], summe = 0, letzte = F.length - i;
    document.querySelectorAll("#jokerwahl button").forEach(function (b) { var k = b.dataset.joker, n = R.uebrig(M, ich, k); summe += n; b.disabled = !n; b.setAttribute("aria-pressed", gewaehlt === k); b.textContent = R.JOKER[k].name + (M.joker > 1 ? " (" + n + ")" : ""); });
    $("#joker").hidden = !!j || !!a; $("#jokertitel").textContent = !summe ? "Alle Joker verbraucht" : summe + 2 >= letzte ? (summe === 1 ? "Noch 1 Joker" : "Noch " + summe + " Joker") + (letzte === 1 ? ", letzte Frage!" : " für " + letzte + " Fragen") : "Joker, höchstens einer pro Frage";
    $("#jokerfrage").hidden = !gewaehlt || !!j; if (gewaehlt) $("#jokertext").textContent = R.JOKER[gewaehlt][f.typ];
    $("#tipp").hidden = !j; $("#tipp").textContent = j ? R.hilfe(f, j) : ""; $("#halb").hidden = !j || j.k !== "halb";
    if (j && j.k === "halb") R.paar(f).forEach(function (t, k) { $("#halb").children[k].textContent = t; });
  }
  document.querySelectorAll("#jokerwahl button").forEach(function (b) { b.onclick = function () { gewaehlt = gewaehlt === b.dataset.joker ? null : b.dataset.joker; $("#meldung").textContent = ""; zeigen(); }; });
  $("#jokernein").onclick = function () { gewaehlt = null; $("#meldung").textContent = ""; zeigen(); };
  $("#jokerja").onclick = function () {
    var i = (gezeigt - 1) / 2, k = gewaehlt, t = $("#antwort").value; if (!k || gezeigt % 2 === 0 || ich.a[i] || ich.j[i] || !R.uebrig(M, ich, k)) return;
    if (k === "stups" && F[i].typ === "schaetzen" && !R.gueltig(F[i], t)) { $("#meldung").textContent = "Trag zuerst Deine Schätzung ein."; $("#antwort").focus(); return; }
    ich.j[i] = k === "stups" && F[i].typ === "schaetzen" ? { k: k, t: t.trim().slice(0, 60) } : { k: k }; gewaehlt = null; $("#meldung").textContent = ""; sende();
  };
  document.querySelectorAll("#halb button").forEach(function (b) { b.onclick = function () { $("#antwort").value = b.textContent; $("#meldung").textContent = ""; }; });

  var tickte = -1;
  setInterval(function () {
    if (!ich) return; var s = R.schritt(alle()); if (s === 0 || s % 2 && s < ENDE) zeigen();
    if (s % 2 && s < ENDE && uhr) {
      var ms = Math.max(0, R.ZEIT * 1000 - (Date.now() - uhr.t)), sek = Math.ceil(ms / 1000); $("#rest").textContent = sek + " s"; $("#zeit i").style.transform = "scaleX(" + ms / (R.ZEIT * 1000) + ")"; $("#zeit").classList.toggle("knapp", sek <= 10);
      if (sek <= 5 && sek > 0 && sek !== tickte && !ich.a[uhr.i]) ton("tick"); tickte = sek;
      if (!ms) { ton("zu"); vor(s); }
    }
    var weg = !leitungen && Date.now() - start > 9000; $("#netz").hidden = !weg; if (weg) $("#netz").textContent = "Keine Verbindung zu den anderen Handys. Ich versuche es weiter.";
  }, 250);

  $("#neu").onclick = function () { location.hash = ($("#max").checked ? "max-" : "") + zufall(20); };
  $("#namensform").onsubmit = function (e) {
    e.preventDefault(); var n = $("#name").value.replace(/\s+/g, " ").trim(); if (!/[^\W\d_]|[À-ɏ]/.test(n)) { $("#namensfehler").textContent = "Da fehlt noch Dein Name."; return; }
    if (alle().some(function (z) { return da(z) && z.n.toLowerCase() === n.toLowerCase(); })) { $("#namensfehler").textContent = n + " gibt es schon. Bitte einen anderen Namen wählen."; return; }
    var s = R.schritt(alle()); ich = { id: zufall(16), n: n, v: 0, s: 0, ab: Math.floor(s / 2), a: {}, j: {}, d: [] }; $("#name").blur(); ton("da"); sende();
  };
  $("#los").onclick = function () { vor(0); };
  $("#weiter").onclick = function () { if (gezeigt && gezeigt % 2 === 0) vor(gezeigt); };
  $("#doch").onclick = function () { var i = gezeigt / 2 - 1, k = ich.d.indexOf(i); if (k < 0) ich.d.push(i); else ich.d.splice(k, 1); sende(); };
  $("#antwortform").onsubmit = function (e) {
    e.preventDefault(); var i = (gezeigt - 1) / 2, t = $("#antwort").value; if (ich.a[i]) return;
    if (!R.gueltig(F[i], t)) { $("#meldung").textContent = t.trim() ? "Hier brauche ich eine Zahl." : "Da fehlt noch Deine Antwort."; $("#antwort").focus(); return; }
    abgeben(i, t, Date.now() - uhr.t); $("#antwort").blur(); ton("da"); sende();
  };
  $("#teilen").onclick = function () {
    var b = this, u = location.href; if (navigator.share) return navigator.share({ title: "Das Weihnachtsquiz", text: "Spiel mit beim Weihnachtsquiz:", url: u }).catch(function () {});
    navigator.clipboard.writeText(u).then(function () { b.textContent = "Link kopiert"; setTimeout(function () { b.textContent = "Link verschicken"; }, 1800); }, function () { b.textContent = u; });
  };

  $("#modus").textContent = M.name + ": " + F.length + " Fragen"; $("#jokerzahl").textContent = M.joker > 1 ? "je zweimal" : "je einmal";
  if (!runde) return nur("start");
  var q = qrcode(0, "M"); q.addData(location.href); q.make(); $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $("#qr").setAttribute("role", "img"); $("#qr").setAttribute("aria-label", "QR-Code zum Mitspielen");
  var alt = lies(fach); if (alt && (ich = R.pruefen(alt.ich, F.length))) { zettel[ich.id] = ich; uhr = alt.uhr; }
  netz = new Netz(runde, function (o) {
    var z = R.pruefen(o, F.length); if (!z || ich && z.id === ich.id) return; if (!zettel[z.id] && alle().length >= 12) return; gesehen[z.id] = Date.now();
    if (!zettel[z.id] || z.v > zettel[z.id].v) { var neu = !zettel[z.id]; zettel[z.id] = z; if (neu && ich && !R.schritt(alle())) ton("da"); } zeigen();
  }, function (n) { leitungen = n; });
  if (ich) { netz.zettel(ich); zeigen(); } else nur("anmelden");
})();
