/*
 * Configuración del sorteo.
 * Todo lo que cambia de un sorteo a otro se edita acá, no en el HTML.
 */
window.CESKA = {
  // URL de la aplicación web de Apps Script (termina en /exec).
  apiUrl: "https://script.google.com/macros/s/AKfycbyCa3waKtcpBV06Qk8YfE9Q5EM3JlKbmpUjV2O0vTq8KvwoAAP2NpBF0_dxNez1mg8M/exec",

  whatsapp: "5491165117490",
  instagram: "automotoresceska",

  // Cierre de inscripciones y fecha del sorteo (hora de Argentina, -03:00).
  cierre: "2027-01-30T23:59:59-03:00",
  sorteo: "2027-01-31T21:00:00-03:00",

  // La barra de "chances vendidas" se llena contra esta meta.
  metaChances: 1000,

  // Opciones de compra. "mercadoPago" es el link de pago fijo de cada opción.
  // Si cambiás un precio, cambialo también en CONFIG.PACKS del Apps Script.
  // "oculto: true" la saca de la web sin borrarla.
  packs: [
    { chances: 1,   precio: 10000,  mercadoPago: "https://mpago.la/1QhLKqG" },
    { chances: 2,   precio: 15000,  mercadoPago: "https://mpago.la/1YuzGc1" },
    { chances: 4,   precio: 25000,  mercadoPago: "https://mpago.la/2bE6P3u" },
    { chances: 6,   precio: 35000,  mercadoPago: "https://mpago.la/2GHoGsc" },
    { chances: 10,  precio: 45000,  mercadoPago: "https://mpago.la/1e6CMqu" },
    { chances: 15,  precio: 70000,  mercadoPago: "https://mpago.la/175mtD3" },
    { chances: 20,  precio: 90000,  mercadoPago: "https://mpago.la/1JBG2CA" },
    { chances: 30,  precio: 120000, mercadoPago: "https://mpago.la/1Qn68xL" },
    { chances: 50,  precio: 150000, mercadoPago: "https://mpago.la/2ucdNUo" },
    { chances: 200, precio: 300000, mercadoPago: "", oculto: true }
  ]
};
