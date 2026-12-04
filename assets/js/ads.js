/* Espacios de anuncios. Sin publisher id: anuncios de la casa (nuestros juegos) y NINGUN script de Google. */
(function () {
  var C = window.SITIO || {};
  var pub = String(C.adsensePublisherId || "").trim();
  if (pub && pub.indexOf("ca-") !== 0) pub = "ca-" + pub;
  var bloques = C.adsenseBloques || {};
  var slots = [].slice.call(document.querySelectorAll(".ad-slot"));
  if (!slots.length && !pub) return;

  function url(j) {
    if (j.estado === "play" && !j.playPendiente) return "https://play.google.com/store/apps/details?id=" + encodeURIComponent(j.play);
    if (j.estado === "web") return j.url || "/p2/";
    return "/juegos/#" + j.id;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function btnTxt(j) { return j.playPendiente ? "Conocelo" : j.estado === "play" ? "Ver en Google Play" : j.estado === "web" ? "Jugar" : "Conocelo"; }
  function estTxt(j) { return j.estado === "proximamente" || j.playPendiente ? "Muy pronto" : j.estado === "play" ? "En Google Play" : "Jugá ya"; }

  function casaCard(j) {
    var a = document.createElement("a");
    a.className = "casa";
    a.href = url(j);
    if (j.estado === "play" && !j.playPendiente) { a.target = "_blank"; a.rel = "noopener"; }
    a.hidden = true;
    a.setAttribute("aria-label", j.nombre + ": " + j.corta);
    a.addEventListener("click", function () { if (window.medir) window.medir(j.id, j.estado === "play" && !j.playPendiente ? "play" : j.estado === "web" ? "jugar" : "conocer", "anuncio"); });
    a.innerHTML =
      (j.imagen ? '<img class="c-foto" src="' + esc(j.imagen) + '" alt="" loading="lazy" decoding="async" width="960" height="469">' : '<span class="c-foto" style="background:#1b5a40"></span>') +
      '<div class="c-cuerpo">' +
      (j.icono ? '<img class="c-icono" src="' + esc(j.icono) + '" alt="" loading="lazy" width="48" height="48">' : "") +
      '<div><span class="c-est">' + esc(estTxt(j)) + '</span><p class="c-nombre">' + esc(j.nombre) + '</p><p class="c-txt">' + esc(j.corta) + "</p></div>" +
      '<span class="c-btn">' + esc(btnTxt(j)) + "</span></div>";
    return a;
  }

  function llenarCasa(slot, juegos, offset) {
    slot.textContent = "";
    var cards = juegos.map(casaCard);
    cards.forEach(function (c) { slot.appendChild(c); });
    var i = offset % cards.length;
    cards[i].hidden = false;
    var pausado = false, hover = false;
    var etq = slot.parentNode.querySelector(".ad-etq");
    var btn = null;
    if (etq && cards.length > 1) {
      btn = document.createElement("button");
      btn.type = "button"; btn.className = "ad-pausa"; btn.textContent = "Pausar";
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", function () { pausado = !pausado; btn.textContent = pausado ? "Seguir" : "Pausar"; btn.setAttribute("aria-pressed", pausado ? "true" : "false"); });
      etq.appendChild(btn);
    }
    slot.addEventListener("mouseenter", function () { hover = true; });
    slot.addEventListener("mouseleave", function () { hover = false; });
    var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (cards.length > 1 && !reducir) {
      setInterval(function () {
        if (pausado || hover || document.hidden || slot.contains(document.activeElement) || slot.offsetParent === null) return;
        cards[i].hidden = true;
        i = (i + 1) % cards.length;
        cards[i].hidden = false;
        cards[i].classList.remove("casa-fade"); void cards[i].offsetWidth; cards[i].classList.add("casa-fade");
      }, 9000);
    }
  }

  function etiquetas(esAdsense) {
    slots.forEach(function (s) {
      var e = s.parentNode.querySelector(".ad-etq");
      if (e && e.firstChild) e.firstChild.nodeValue = esAdsense(s) ? "Publicidad" : "De la casa";
    });
  }

  function cargarAdsense(npa) {
    window.adsbygoogle = window.adsbygoogle || [];
    if (npa) window.adsbygoogle.requestNonPersonalizedAds = 1;
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(pub);
    document.head.appendChild(s);
    slots.forEach(function (slot) {
      var id = bloques[slot.getAttribute("data-slot")];
      if (!id || slot.offsetParent === null) return;      // sin bloque configurado o espacio oculto: queda la casa
      var sz = slot.getAttribute("data-size").split("x");
      slot.textContent = "";
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.cssText = "display:inline-block;width:" + sz[0] + "px;height:" + sz[1] + "px";
      ins.setAttribute("data-ad-client", pub);
      ins.setAttribute("data-ad-slot", id);
      slot.appendChild(ins);
      slot.setAttribute("data-adsense", "1");
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
    etiquetas(function (s) { return s.getAttribute("data-adsense") === "1"; });
  }

  /* aviso de cookies: solo con publisher id */
  function consentimiento() {
    var guardado = null;
    try { guardado = localStorage.getItem("cookies_ads"); } catch (e) {}
    if (guardado === "todas" || guardado === "basicas") { cargarAdsense(guardado === "basicas"); return; }
    mostrarAviso();
  }
  function mostrarAviso() {
    var d = document.getElementById("cookies");
    if (!d) {
      d = document.createElement("div");
      d.id = "cookies"; d.className = "cookies"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookies y anuncios");
      d.innerHTML = '<p>Los anuncios de este sitio los pone Google AdSense y usan cookies. Podés aceptar anuncios personalizados o elegir los básicos, sin personalizar. <a href="/privacidad/#anuncios">Más info</a>.</p><div><button type="button" class="btn chico" data-c="todas">Aceptar</button><button type="button" class="btn chico sec" data-c="basicas">Solo básicos</button></div>';
      document.body.appendChild(d);
      d.addEventListener("click", function (ev) {
        var c = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-c");
        if (!c) return;
        try { localStorage.setItem("cookies_ads", c); } catch (e) {}
        d.hidden = true;
        if (!document.querySelector('script[src*="adsbygoogle"]')) cargarAdsense(c === "basicas");
      });
    }
    d.hidden = false;
  }
  window.abrirCookies = mostrarAviso;

  fetch("/juegos.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (data) {
    var juegos = (data.juegos || []).filter(function (j) { return j.casa; });
    if (!juegos.length) return;
    slots.forEach(function (s, n) { llenarCasa(s, juegos, n); });
    etiquetas(function () { return false; });
    if (pub) {
      document.querySelectorAll("[data-solo-ads]").forEach(function (e) { e.hidden = false; });
      consentimiento();
    }
  }).catch(function () {
    if (pub) consentimiento();
  });
})();
