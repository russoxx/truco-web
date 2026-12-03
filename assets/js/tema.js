/* Tema claro/oscuro: se aplica antes de pintar para evitar el parpadeo. */
(function () {
  try { var t = localStorage.getItem("tema"); if (t === "claro" || t === "oscuro") document.documentElement.setAttribute("data-tema", t); } catch (e) {}
})();
