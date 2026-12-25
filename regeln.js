/* Spielregeln ohne Netz und ohne Anzeige: Aus denselben Zetteln rechnet jedes Handy denselben Stand aus.
   Ein Zettel gehört einer Person: {id, n: Name, v: Fassung, s: Schritt, ab: erste Frage, a: {Frage: {t, ms}}, j: {Frage: {k: Jokerart, t: getestete Schätzung}}, d: [Fragen „zählt doch“]}
   Schritte: 0 Treffpunkt, 2i+1 Frage i beantworten, 2i+2 Lösung i, danach Finale. Es gilt der höchste Schritt aller Zettel. */
var R = (function () {
  var ZEIT = 60, MODI = { standard: { name: "Standard", fragen: 15, joker: 1 }, max: { name: "Max", fragen: 35, joker: 2 } }; /* joker: so oft gibt es jede Art */
  var JOKER = { hinweis: { name: "Hinweis", raten: "Du bekommst einen Hinweis zur Lösung.", schaetzen: "Du erfährst, in welchem Bereich die Lösung liegt." },
    halb: { name: "Halbe-halbe", raten: "Du bekommst zwei Antworten, eine davon stimmt.", schaetzen: "Du bekommst zwei Zahlen, eine davon stimmt." },
    stups: { name: "Anstupser", raten: "Du erfährst den Anfangsbuchstaben und die Länge der Lösung.", schaetzen: "Du erfährst, ob die Lösung höher oder tiefer liegt als Deine Zahl, und darfst sie noch ändern." } };
  function norm(s) { return String(s || "").toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); }
  /* 1.000 / 1 000 / 1,5 / 64.6 / 1,2 Mio. */
  function zahl(s) {
    s = norm(s).trim(); var m = /-?\d[\d.,'\s]*/.exec(s); if (!m) return null;
    var z = m[0].replace(/[\s']/g, "").replace(/[.,]+$/, ""), rest = s.slice(m.index + m[0].length), k = z.split(",").length - 1, p = z.split(".").length - 1;
    if (k) z = k > 1 ? z.replace(/,/g, "") : z.replace(/\./g, "").replace(",", "."); else if (p > 1 || /^-?[1-9]\d{0,2}\.\d{3}$/.test(z)) z = z.replace(/\./g, "");
    var w = parseFloat(z); if (!isFinite(w)) return null;
    return /^\s*(mio|mill)/.test(rest) ? w * 1e6 : /^\s*(tsd|tausend)/.test(rest) ? w * 1e3 : w;
  }
  /* „150 Millionen“ bei einer Frage, die ohnehin nach Millionen fragt, meint 150 */
  function schaetzwert(f, t) { var w = zahl(t); return w !== null && f.einheit === "Millionen" && Math.abs(w) >= 1e5 ? w / 1e6 : w; }
  function zeige(w, jahr) { return jahr ? String(Math.round(w)) : w.toLocaleString("de-DE", { maximumFractionDigits: 2 }); }
  function loesung(f) { return f.typ === "raten" ? f.loesung : (zeige(f.wert, f.jahr) + " " + (f.einheit || "")).trim(); }
  function antwort(f, t) { var w = f.typ === "schaetzen" ? schaetzwert(f, t) : null; return w === null ? t : zeige(w, f.jahr); }
  function gueltig(f, t) { return !!String(t || "").trim() && (f.typ === "raten" || schaetzwert(f, t) !== null); }
  function richtig(f, i, z) { var t = norm(z.a[i] && z.a[i].t); return f.ok.some(function (o) { return t.indexOf(o) >= 0; }) || (z.d || []).indexOf(i) >= 0; }
  /* Die letzten beiden Fragen zählen doppelt */
  function mal(F, i) { return i >= F.length - 2 ? 2 : 1; }
  /* Richtig oder genau getroffen 100, am nächsten dran 50. Ab drei Antworten bekommt der zweitnächste Tipp 25, wenn der nächste allein vorn liegt.
     Wer von allen mit Punkten am schnellsten war, bekommt 10 extra */
  function werten(F, i, Z) {
    var f = F[i], mit = Z.filter(function (z) { return z.a[i] && gueltig(f, z.a[i].t); }), p = {}, erste = null;
    if (f.typ === "raten") mit.forEach(function (z) { if (richtig(f, i, z)) p[z.id] = 100; });
    else {
      var ab = mit.map(function (z) { return Math.abs(schaetzwert(f, z.a[i].t) - f.wert); }), nah = Math.min.apply(null, ab), rest = ab.filter(function (x) { return x !== nah; }), zweit = mit.length > 2 && rest.length === ab.length - 1 ? Math.min.apply(null, rest) : null;
      mit.forEach(function (z, k) { if (ab[k] === nah) p[z.id] = nah < 1e-9 ? 100 : 50; else if (ab[k] === zweit) p[z.id] = 25; });
    }
    mit.forEach(function (z) { var ms = z.a[i].ms; if (p[z.id] && ms != null && (!erste || ms < erste.a[i].ms || ms === erste.a[i].ms && z.id < erste.id)) erste = z; });
    var schnell = erste && mit.length > 1 ? erste.id : null; if (schnell) p[schnell] += 10;
    for (var id in p) p[id] *= mal(F, i);
    return { p: p, schnell: schnell };
  }
  /* Was ein Joker zeigt. Bei Halbe-halbe darf der Platz nichts verraten: Zahlen stehen sortiert, Antworten je nach Länge der Frage */
  function paar(f) {
    if (f.typ === "raten") return f.frage.length % 2 ? [f.loesung, f.falsch] : [f.falsch, f.loesung];
    return [f.wert, f.falsch].sort(function (a, b) { return a - b; }).map(function (w) { return zeige(w, f.jahr); });
  }
  function hilfe(f, j) {
    if (j.k === "hinweis") return f.tipp;
    if (j.k === "halb") return "Eine davon stimmt. Tipp sie an:";
    if (f.typ === "raten") return f.stups[0] === "*" ? f.stups.slice(1) : "Gesucht ist „" + f.stups[0] + "…“ mit " + f.stups.split(" ").map(function (w) { return w.length; }).join(" und ") + " Buchstaben.";
    var w = schaetzwert(f, j.t), t = antwort(f, j.t); return w === null ? "" : Math.abs(w - f.wert) < 1e-9 ? t + " ist ein Volltreffer!" : "Die Lösung liegt " + (f.wert > w ? "höher" : "tiefer") + " als " + t + ".";
  }
  function uebrig(M, z, k) { var n = 0; for (var i in z.j) if (z.j[i].k === k) n++; return Math.max(0, M.joker - n); }
  function schritt(Z) { return Z.reduce(function (m, z) { return Math.max(m, z.s || 0); }, 0); }
  function rang(F, Z, bis) {
    var su = {}; Z.forEach(function (z) { su[z.id] = 0; });
    for (var i = 0; i < bis; i++) { var p = werten(F, i, Z).p; for (var id in p) su[id] += p[id]; }
    return Z.map(function (z) { return { id: z.id, n: z.n, p: su[z.id], platz: 1 + Z.filter(function (y) { return su[y.id] > su[z.id]; }).length }; })
      .sort(function (a, b) { return b.p - a.p || a.n.localeCompare(b.n, "de") || (a.id < b.id ? -1 : 1); });
  }
  /* Zettel aus dem Netz: nur annehmen, was die erwartete Form hat */
  function pruefen(z, anzahl) {
    if (!z || typeof z.id !== "string" || !/^[a-z0-9]{8,24}$/.test(z.id) || typeof z.n !== "string" || !z.n.trim() || !(z.v > 0) || !(z.s >= 0 && z.s <= 2 * anzahl + 1)) return null;
    var a = {}, i, x; for (i = 0; i < anzahl; i++) { x = z.a && z.a[i]; if (x && typeof x.t === "string") a[i] = { t: x.t.slice(0, 60), ms: typeof x.ms === "number" && x.ms >= 0 ? x.ms : null }; }
    function liste(l) { return Array.isArray(l) ? l.filter(function (q) { return q >= 0 && q < anzahl && q % 1 === 0; }) : []; }
    var j = {}; if (z.j && typeof z.j === "object") for (i = 0; i < anzahl; i++) { x = z.j[i]; if (x && JOKER.hasOwnProperty(x.k)) { j[i] = { k: x.k }; if (typeof x.t === "string") j[i].t = x.t.slice(0, 60); } }
    return { id: z.id, n: z.n.trim().slice(0, 14), v: +z.v, s: Math.floor(z.s), ab: +z.ab || 0, a: a, j: j, d: liste(z.d) };
  }
  return { MODI: MODI, JOKER: JOKER, mal: mal, paar: paar, hilfe: hilfe, uebrig: uebrig, ZEIT: ZEIT, zahl: zahl, schaetzwert: schaetzwert, loesung: loesung, antwort: antwort, gueltig: gueltig, richtig: richtig, werten: werten, schritt: schritt, rang: rang, pruefen: pruefen };
})();
if (typeof module !== "undefined") module.exports = R;
