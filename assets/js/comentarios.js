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
  function mostrar(el, t) { ok.hidden = true; err.hidden = true; el.textContent = t; el.hidden = false; el.focus(); }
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
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 15000);
    fetch(C.comentariosUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) {
        if (r.ok) { f.reset(); cuenta(); mostrar(ok, "¡Gracias! Tu mensaje llegó. Lo leemos todos."); return; }
        if (r.status === 429) { mostrar(err, "Mandaste varios mensajes seguidos. Esperá un rato y probá de nuevo."); return; }
        mostrar(err, "No pudimos enviar el mensaje (código " + r.status + "). Probá de nuevo en un rato.");
      })
      .catch(function () { mostrar(err, "No hubo conexión con el servidor. Revisá tu internet y probá de nuevo; tu texto sigue acá."); })
      .then(function () { clearTimeout(to); btn.disabled = false; btn.textContent = antes; });
  });
})();
