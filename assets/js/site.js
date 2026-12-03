/* Comportamiento comun: boton de tema. */
(function () {
  var b = document.getElementById("tema");
  if (!b) return;
  function actual() {
    var t = document.documentElement.getAttribute("data-tema");
    if (t) return t;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro";
  }
  function pintar() {
    var o = actual() === "oscuro";
    b.setAttribute("aria-pressed", o ? "true" : "false");
    b.textContent = o ? "☀" : "☾";
    b.setAttribute("aria-label", o ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    b.title = b.getAttribute("aria-label");
  }
  b.addEventListener("click", function () {
    var n = actual() === "oscuro" ? "claro" : "oscuro";
    document.documentElement.setAttribute("data-tema", n);
    try { localStorage.setItem("tema", n); } catch (e) {}
    pintar();
  });
  pintar();
})();
