/* Contadores anonimos del sitio: avisa "alguien hizo X en el juego Y" al relay. Sin cookies, sin IDs, sin datos personales.
   Uso: window.medir("spinhop", "play", "juegos"). Si falla, no pasa nada. */
(function () {
  var U = (window.SITIO || {}).metricasUrl;
  window.medir = function (j, t, o) {
    if (!U || !j || !t) return;
    try {
      var b = JSON.stringify({ j: String(j), t: String(t), o: String(o || "juegos") });
      if (navigator.sendBeacon && navigator.sendBeacon(U, new Blob([b], { type: "text/plain" }))) return;
      fetch(U, { method: "POST", body: b, keepalive: true, mode: "no-cors", headers: { "content-type": "text/plain" } }).catch(function () {});
    } catch (e) {}
  };
})();
