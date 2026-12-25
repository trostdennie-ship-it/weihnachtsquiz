/* Spielregeln ohne Netz und ohne Anzeige: Aus denselben Zetteln rechnet jedes Handy denselben Stand aus.
   Ein Zettel gehört einer Person: {id, n: Name, v: Fassung, s: Schritt, ab: erste Frage, a: {Frage: {t, ms}}, j: [Fragen mit Joker], d: [Fragen „zählt doch“]}
   Schritte: 0 Treffpunkt, 2i+1 Frage i beantworten, 2i+2 Lösung i, danach Finale. Es gilt der höchste Schritt aller Zettel. */
var R = (function () {
  var ZEIT = 60, MODI = { standard: { name: "Standard", fragen: 15, joker: 3 }, max: { name: "Max", fragen: 35, joker: 7 } };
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
  /* Richtig oder genau getroffen 100, am nächsten dran 50. Wer am schnellsten war und punktet, bekommt das Anderthalbfache */
  function werten(F, i, Z) {
    var f = F[i], mit = Z.filter(function (z) { return z.a[i] && gueltig(f, z.a[i].t); }), p = {}, erste = null;
    mit.forEach(function (z) { var ms = z.a[i].ms; if (ms != null && (!erste || ms < erste.a[i].ms || ms === erste.a[i].ms && z.id < erste.id)) erste = z; });
    if (f.typ === "raten") mit.forEach(function (z) { if (richtig(f, i, z)) p[z.id] = 100; });
    else { var ab = mit.map(function (z) { return Math.abs(schaetzwert(f, z.a[i].t) - f.wert); }), nah = Math.min.apply(null, ab); mit.forEach(function (z, k) { if (ab[k] === nah) p[z.id] = nah < 1e-9 ? 100 : 50; }); }
    var schnell = erste && p[erste.id] && mit.length > 1 ? erste.id : null; if (schnell) p[schnell] *= 1.5;
    return { p: p, schnell: schnell };
  }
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
    return { id: z.id, n: z.n.trim().slice(0, 14), v: +z.v, s: Math.floor(z.s), ab: +z.ab || 0, a: a, j: liste(z.j), d: liste(z.d) };
  }
  return { MODI: MODI, ZEIT: ZEIT, zahl: zahl, schaetzwert: schaetzwert, loesung: loesung, antwort: antwort, gueltig: gueltig, richtig: richtig, werten: werten, schritt: schritt, rang: rang, pruefen: pruefen };
})();
if (typeof module !== "undefined") module.exports = R;
