/* Formulario de comentarios -> relay */
(function () {
  var f = document.getElementById("form-comentarios");
  if (!f) return;
  var C = window.SITIO || {};
  var texto = document.getElementById("texto"), cont = document.getElementById("contador");
  var ok = document.getElementById("msg-ok"), err = document.getElementById("msg-err"), btn = document.getElementById("enviar");
  var MAX = 1000;
  function cuenta() { cont.textContent = texto.value.length + " / " + MAX; }
  texto.addEventListener("input", cuenta); cuenta();
  function mostrar(el, t) { ok.hidden = true; err.hidden = true; el.textContent = t; el.hidden = false; try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} el.focus({ preventScroll: true }); }
  // Mismos textos que el juego (game/scripts/app/feedback.gd): paridad.
  var MSG_RATE = "Ya mandaste uno hace poco, probá en unos minutos.";
  var MSG_DIA = "Hoy recibimos muchos mensajes, bo. Probá de nuevo mañana.";
  var MSG_TIMEOUT = "Tardó demasiado en responder, bo. Revisá la conexión y probá de nuevo; tu texto sigue acá.";
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    ok.hidden = true; err.hidden = true;
    if (f.elements["web"] && f.elements["web"].value) { mostrar(ok, "¡Gracias! Recibimos tu mensaje."); return; }   // honeypot: los bots creen que salio bien
    var tipo = (f.elements["tipo"].value || "").trim();
    var t = texto.value.trim();
    var mail = f.elements["mail"].value.trim();
    if (!tipo) { mostrar(err, "Elegí de qué se trata: error, idea u otro."); return; }
    if (t.length < 3) { mostrar(err, "Contanos un poquito más: el mensaje está vacío."); texto.focus(); return; }
    if (t.length > MAX) { mostrar(err, "El mensaje es muy largo: hasta " + MAX + " caracteres."); return; }
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { mostrar(err, "Ese mail no parece estar bien escrito. Si no querés dejarlo, borralo; es opcional."); f.elements["mail"].focus(); return; }
    var body = { tipo: tipo, texto: t, plataforma: "web-sitio", pagina: location.pathname, ua: navigator.userAgent.slice(0, 300) };
    if (mail) body.mail = mail;
    btn.disabled = true; var antes = btn.textContent; btn.textContent = "Enviando…";
    mostrar(ok, "Enviando…");
    var ctl = new AbortController(), vencio = false; var to = setTimeout(function () { vencio = true; ctl.abort(); }, 15000);
    fetch(C.comentariosUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) {
        if (r.ok) { f.reset(); cuenta(); mostrar(ok, "Ta enviado. Gracias por contarnos, bo. Lo leemos todo."); return; }
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 429) { mostrar(err, j && j.error === "limite_diario" ? MSG_DIA : MSG_RATE); return; }
          mostrar(err, "No pudimos mandarlo (código " + r.status + "). Probá de nuevo más tarde; tu texto sigue acá.");
        });
      })
      .catch(function () { mostrar(err, vencio ? MSG_TIMEOUT : "No hay conexión, bo. Fijate el wifi o los datos y probá de nuevo; tu texto sigue acá."); })
      .then(function () { clearTimeout(to); btn.disabled = false; btn.textContent = antes; });
  });
})();
