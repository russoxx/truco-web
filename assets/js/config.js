/* Config del sitio: UN solo lugar. */
window.SITIO = {
  /* AdSense: pegá acá tu publisher id (ej. "ca-pub-1234567890123456").
     VACIO = no se carga ningun script de Google y los espacios muestran anuncios de la casa.
     Con id: se muestra el aviso de cookies y se genera ads.txt al publicar (tools/publicar_online.sh). */
  adsensePublisherId: "ca-pub-9582527644532900",
  /* IDs de bloque (data-ad-slot) por posicion. Un bloque sin ID sigue mostrando anuncios de la casa. */
  adsenseBloques: {
    "lateral-izq-160": "",
    "lateral-izq-300": "",
    "lateral-der-160": "",
    "lateral-der-300": "",
    "contenido-728": "",
    "contenido-300": ""
  },
  /* Comentarios: endpoint del relay */
  comentariosUrl: "https://truco-relay.pixel-office.workers.dev/api/comentario",
  /* Contadores anonimos (video, Play, Avisame, Jugar). Vacio = no se mide nada. */
  metricasUrl: "https://truco-relay.pixel-office.workers.dev/api/evento"
};
