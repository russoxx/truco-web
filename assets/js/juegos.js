/* Pagina "Nuestros juegos": dibuja las tarjetas desde /juegos.json */
(function () {
  var cont = document.getElementById("lista-juegos");
  if (!cont) return;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sello(j) { return j.estado === "proximamente" ? ["Próximamente", " pronto"] : j.estado === "play" ? ["En Google Play", ""] : ["Jugá ya", ""]; }
  function boton(j) {
    if (j.estado === "play") return '<a class="btn" href="https://play.google.com/store/apps/details?id=' + encodeURIComponent(j.play) + '" target="_blank" rel="noopener">' + esc(j.botonTexto || "Conseguilo en Google Play") + "</a>";
    if (j.estado === "web") return '<a class="btn" href="' + esc(j.url || "/p2/") + '">' + esc(j.botonTexto || "Jugar") + "</a>";
    return '<span class="btn sec" aria-disabled="true">Próximamente</span>';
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
      v.play().catch(function () {});
      v.focus();
    });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch(function () {
    cont.innerHTML = '<p class="msg err">No pudimos cargar la lista de juegos. Probá de nuevo en un rato.</p>';
  });
})();
