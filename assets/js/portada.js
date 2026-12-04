/* Portada: el juego se embebe en un marco de celular SOLO en pantallas grandes. En celular se abre /p2/ a pantalla completa. */
(function () {
  var pantalla = document.getElementById("cel-pantalla");
  if (!pantalla) return;
  var mq = window.matchMedia("(min-width: 900px)");
  var ifr = null;
  var src = pantalla.getAttribute("data-src") || "/p2/";
  function enfocar() { try { ifr.focus(); if (ifr.contentWindow) ifr.contentWindow.focus(); } catch (e) {} }
  function crear() {
    if (ifr || !mq.matches) return;
    ifr = document.createElement("iframe");
    ifr.title = "Truco: el juego";
    ifr.src = src;
    ifr.allow = "fullscreen; autoplay; clipboard-write; web-share";
    ifr.setAttribute("allowfullscreen", "");
    ifr.setAttribute("tabindex", "0");
    ifr.addEventListener("load", function () {
      var c = pantalla.querySelector(".cargando"); if (c) c.remove();
      enfocar();
      /* contador: la primera vez que la persona toca el juego (mismo origen: se escucha dentro del iframe) */
      try {
        var w = ifr.contentWindow, toque = function () { w.removeEventListener("pointerdown", toque, true); w.removeEventListener("keydown", toque, true); if (window.medir) window.medir("truco-web", "jugar", "inicio"); };
        w.addEventListener("pointerdown", toque, true); w.addEventListener("keydown", toque, true);
      } catch (e) {}
    });
    pantalla.appendChild(ifr);
  }
  function iniciar() { if (mq.matches) crear(); }
  /* celular: tocar "Jugar ahora" (abre /p2/) */
  var jugar = document.getElementById("jugar");
  if (jugar) jugar.addEventListener("click", function () { if (window.medir) window.medir("truco-web", "jugar", "inicio"); });
  if (document.readyState === "complete") iniciar(); else window.addEventListener("load", iniciar);
  if (mq.addEventListener) mq.addEventListener("change", iniciar);
  /* clic en el marco (fuera del iframe) devuelve el foco al juego */
  var marco = document.getElementById("cel-marco");
  if (marco) marco.addEventListener("pointerdown", function () { if (ifr) setTimeout(enfocar, 0); });
  var fs = document.getElementById("btn-fs");
  if (fs) fs.addEventListener("click", function () {
    var el = ifr || pantalla;
    var f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (f) { try { var p = f.call(el); if (p && p.catch) p.catch(function () { window.open(src, "_blank", "noopener"); }); } catch (e) { window.open(src, "_blank", "noopener"); } }
    else window.open(src, "_blank", "noopener");
  });
})();
