/* Verbindung der Handys: verschlüsselte Zettel über mehrere öffentliche MQTT-Dienste gleichzeitig.
   Der Schlüssel steckt nur im Rundenlink hinter „#“. Diesen Teil schickt der Browser an keinen Server. */
function Netz(geheim, empfang, zustand) {
  var DIENSTE = ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://test.mosquitto.org:8081/"], enc = new TextEncoder(), dec = new TextDecoder(), leitungen = [], schluessel, thema, letzte = null;
  function text(s) { var b = enc.encode(s), r = new Uint8Array(b.length + 2); r[0] = b.length >> 8; r[1] = b.length & 255; r.set(b, 2); return r; }
  function paket(kopf, teile) {
    var n = teile.reduce(function (s, t) { return s + t.length; }, 0), l = [kopf], x = n; do { var b = x % 128; x = (x - b) / 128; l.push(x ? b | 128 : b); } while (x);
    var r = new Uint8Array(l.length + n), o = l.length; r.set(l); teile.forEach(function (t) { r.set(t, o); o += t.length; }); return r;
  }
  function melden() { zustand(leitungen.filter(function (l) { return l.bereit; }).length); }
  function Leitung(url) {
    var L = this, w, puls, frist, warte = 1000; L.bereit = false;
    L.raus = function (b) { if (L.bereit && w.readyState === 1) w.send(paket(0x30, [text(thema), b])); };
    L.neu = function () { if (!L.bereit || !w || w.readyState !== 1) { warte = 1000; auf(); } };
    function auf() {
      clearTimeout(frist); clearInterval(puls); if (w) { w.onclose = w.onmessage = w.onopen = null; try { w.close(); } catch (e) {} } L.bereit = false;
      var gehoert = Date.now(); function weg() { clearTimeout(frist); clearInterval(puls); if (L.bereit) { L.bereit = false; melden(); } frist = setTimeout(auf, warte); warte = Math.min(15000, warte * 1.7); }
      try { w = new WebSocket(url, ["mqtt"]); } catch (e) { return weg(); }
      w.binaryType = "arraybuffer"; w.onclose = weg; frist = setTimeout(auf, 20000);
      w.onopen = function () { w.send(paket(0x10, [text("MQTT"), new Uint8Array([4, 2, 0, 40]), text("wq" + zufall(16))])); };
      w.onmessage = function (e) {
        gehoert = Date.now(); var b = new Uint8Array(e.data), o = 0;
        while (o < b.length) { /* ein Rahmen kann mehrere Pakete enthalten */
          var k = b[o++], n = 0, f = 1, x; do { x = b[o++]; n += (x & 127) * f; f *= 128; } while (x & 128); var p = b.subarray(o, o + n); o += n;
          if (k === 0x20) { if (p[1]) return w.close(); w.send(paket(0x82, [new Uint8Array([0, 1]), text(thema), new Uint8Array([0])])); }
          else if (k === 0x90) { clearTimeout(frist); L.bereit = true; warte = 1000; melden(); if (letzte) senden(letzte); senden({ hallo: 1 }); }
          else if (k >> 4 === 3) lesen(p.slice(2 + (p[0] << 8 | p[1])));
        }
      };
      puls = setInterval(function () { if (Date.now() - gehoert > 45000) return auf(); if (w.readyState === 1) w.send(new Uint8Array([0xc0, 0])); }, 15000);
    }
    auf();
  }
  async function lesen(b) {
    try { var o = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12) }, schluessel, b.subarray(12)))); } catch (e) { return; }
    if (o.hallo) { if (letzte) senden(letzte); } else empfang(o);
  }
  async function senden(o) {
    if (!schluessel) return; var iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, schluessel, enc.encode(JSON.stringify(o)))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12);
    leitungen.forEach(function (l) { l.raus(b); });
  }
  this.zettel = function (z) { letzte = z; senden(z); };
  (async function () {
    var h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("thema:" + geheim))); thema = "wq/" + Array.from(h.subarray(0, 16), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    schluessel = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("schluessel:" + geheim)), "AES-GCM", false, ["encrypt", "decrypt"]);
    leitungen = DIENSTE.map(function (u) { return new Leitung(u); });
    setInterval(function () { if (letzte) senden(letzte); }, 6000); /* gleicht verlorene Nachrichten aus und zeigt, wer noch da ist */
    document.addEventListener("visibilitychange", function () { if (!document.hidden) leitungen.forEach(function (l) { l.neu(); }); });
    addEventListener("online", function () { leitungen.forEach(function (l) { l.neu(); }); });
  })();
}
function zufall(n) { var a = "abcdefghijkmnpqrstuvwxyz23456789"; return Array.from(crypto.getRandomValues(new Uint8Array(n)), function (x) { return a[x % 32]; }).join(""); }
