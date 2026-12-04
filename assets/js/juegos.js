/* Pagina "Nuestros juegos": dibuja las tarjetas desde /juegos.json */
(function () {
  var cont = document.getElementById("lista-juegos");
  if (!cont) return;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* playPendiente: ya tiene ficha pero todavia no se puede bajar (Play en revision): boton deshabilitado hasta que salga */
  function sello(j) { if (j.playPendiente) return ["Muy pronto", " pronto"]; return j.estado === "proximamente" ? ["Próximamente", " pronto"] : j.estado === "play" ? ["En Google Play", ""] : ["Jugá ya", ""]; }
  /* "Me interesa": contador anonimo (sin mail). Se recuerda en este navegador para no mostrar el boton de nuevo. */
  function yaInteresa(id) { try { return localStorage.getItem("interes_" + id) === "1"; } catch (e) { return false; } }
  function boton(j) {
    var play = "https://play.google.com/store/apps/details?id=" + encodeURIComponent(j.play || "");
    if (j.estado === "play" && j.playPendiente) return '<span class="btn sec" aria-disabled="true">Muy pronto en Google Play</span>';
    if (j.estado === "play") return '<a class="btn" data-m="play" href="' + play + '" target="_blank" rel="noopener">' + esc(j.botonTexto || "Conseguilo en Google Play") + "</a>";
    if (j.estado === "web") return '<a class="btn" data-m="jugar" href="' + esc(j.url || "/p2/") + '">' + esc(j.botonTexto || "Jugar") + "</a>";
    /* preinscripcion de Google Play activa: Google le avisa cuando sale (nosotros no guardamos nada) */
    if (j.preregistro && j.play) return '<a class="btn" data-m="avisar" href="' + play + '" target="_blank" rel="noopener">Avisame cuando salga</a>';
    if (yaInteresa(j.id)) return '<span class="btn sec" aria-disabled="true">¡Gracias! Lo anotamos</span>';
    return '<button type="button" class="btn" data-interes="1">Me interesa</button>';
  }
  function medio(j) {
    var s = sello(j), h = "";
    if (j.imagen) h += '<img src="' + esc(j.imagen) + '" alt="' + esc(j.imagenAlt || j.nombre) + '" loading="lazy" decoding="async" width="960" height="469">';
    else {
      var p = j.placeholder || {};
      h += '<div class="placeholder" role="img" aria-label="' + esc(j.nombre) + ': ' + esc(p.titulo || "Muy pronto") + '"><div><i aria-hidden="true">' + esc(p.icono || "✨") + "</i><b>" + esc(p.titulo || "Muy pronto") + "</b><span>" + esc(p.texto || "") + "</span></div></div>";
    }
    h += '<span class="sello' + s[1] + '">' + s[0] + "</span>";
    if (j.video) h += '<button type="button" class="ver-video" data-id="' + esc(j.id) + '" aria-label="Ver el video de ' + esc(j.nombre) + '"><span aria-hidden="true">▶</span> Ver video</button>';
    return h;
  }
  function tarjeta(j) {
    var li = document.createElement("article");
    li.className = "juego"; li.id = j.id;
    li.innerHTML =
      '<div class="medio">' + medio(j) + "</div>" +
      '<div class="cuerpo"><div class="cab-juego">' + (j.icono ? '<img src="' + esc(j.icono) + '" alt="" width="52" height="52" loading="lazy">' : "") +
      "<div><h2>" + esc(j.nombre) + '</h2><p class="sub">' + esc(j.sub || "") + "</p></div></div>" +
      "<p>" + esc(j.descripcion) + "</p>" +
      (j.etiquetas && j.etiquetas.length ? '<ul class="etiquetas" aria-label="Etiquetas">' + j.etiquetas.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="acciones">' + boton(j) + "</div></div>";
    return li;
  }
  fetch("/juegos.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    cont.textContent = "";
    var lista = d.juegos || [];
    lista.forEach(function (j) { cont.appendChild(tarjeta(j)); });
    cont.setAttribute("aria-busy", "false");
    var medir = window.medir || function () {};
    cont.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a[data-m]");
      if (a) { var art = a.closest(".juego"); if (art) medir(art.id, a.getAttribute("data-m"), "juegos"); }
      var bi = ev.target.closest && ev.target.closest("button[data-interes]");
      if (bi) {
        var ai = bi.closest(".juego"); if (!ai) return;
        medir(ai.id, "avisar", "juegos");
        try { localStorage.setItem("interes_" + ai.id, "1"); } catch (e) {}
        var ok = document.createElement("span");
        ok.className = "btn sec"; ok.setAttribute("aria-disabled", "true"); ok.setAttribute("role", "status");
        ok.textContent = "¡Gracias! Lo anotamos";
        bi.replaceWith(ok);
      }
    });
    cont.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".ver-video");
      if (!b) return;
      var j = lista.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
      if (!j || !j.video) return;
      var m = b.closest(".medio");
      m.textContent = "";
      if (j.video.vertical) m.classList.add("video-vertical");
      var v = document.createElement("video");
      v.controls = true; v.preload = "none"; v.playsInline = true; v.muted = false;
      v.setAttribute("playsinline", ""); v.poster = j.video.poster || ""; v.src = j.video.src;
      v.setAttribute("aria-label", "Video de " + j.nombre);
      m.appendChild(v);
      medir(j.id, "video", "juegos");
      var fin = false;
      v.addEventListener("timeupdate", function () {
        if (!fin && v.duration > 0 && v.currentTime / v.duration >= 0.85) { fin = true; medir(j.id, "video_fin", "juegos"); }
      });
      v.play().catch(function () {});
      v.focus();
    });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch(function () {
    cont.innerHTML = '<p class="msg err">No pudimos cargar la lista de juegos. Probá de nuevo en un rato.</p>';
  });
})();
