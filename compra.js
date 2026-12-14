(function () {
  "use strict";

  var C = window.CESKA || {};
  var form = document.getElementById("formCompra");
  var opciones = form.querySelector("[data-opciones]");
  var pedidoDetalle = document.getElementById("pedidoDetalle");
  var pedidoPrecio = document.getElementById("pedidoPrecio");
  var totalPagar = document.getElementById("totalPagar");
  var boton = document.getElementById("btnPagar");
  var errorGeneral = document.getElementById("errorGeneral");
  var capa = document.getElementById("procesando");
  var estadoCargando = document.getElementById("estadoCargando");
  var estadoListo = document.getElementById("estadoListo");
  var enviando = false;

  if (C.packs) C.packs = C.packs.filter(function (p) { return !p.oculto; });

  function dinero(n) {
    return "$" + Number(n).toLocaleString("es-AR");
  }

  function buscarPack(chances) {
    return (C.packs || []).filter(function (p) { return p.chances === Number(chances); })[0];
  }

  function leerCookie(nombre) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + nombre + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  function fbcDesdeUrl() {
    var fbclid = new URLSearchParams(location.search).get("fbclid");
    return fbclid ? "fb.1." + Date.now() + "." + fbclid : "";
  }

  function soloDigitos(v) {
    return String(v || "").replace(/\D/g, "");
  }

  /* Opciones de pack */
  opciones.innerHTML = (C.packs || []).map(function (p) {
    return (
      '<label class="opcion">' +
        '<input type="radio" name="pack" value="' + p.chances + '">' +
        "<span><b>" + p.chances + (p.chances === 1 ? " chance" : " chances") + "</b>" + dinero(p.precio) + "</span>" +
      "</label>"
    );
  }).join("");

  function packElegido() {
    var marcado = form.querySelector('input[name="pack"]:checked');
    return marcado ? buscarPack(marcado.value) : null;
  }

  function actualizarResumen() {
    var p = packElegido();
    pedidoDetalle.textContent = p ? p.chances + (p.chances === 1 ? " chance" : " chances") + " para el sorteo" : "Elegí una opción";
    pedidoPrecio.textContent = p ? dinero(p.precio) : "—";
    totalPagar.textContent = p ? dinero(p.precio) : "—";
  }

  opciones.addEventListener("change", function () {
    var p = packElegido();
    actualizarResumen();
    ocultarError();
    if (p && typeof fbq === "function") {
      fbq("track", "AddToCart", { content_name: p.chances + " chances", value: p.precio, currency: "ARS" });
    }
  });

  var pedido = new URLSearchParams(location.search).get("pack");
  var inicial = buscarPack(pedido) || (C.packs || []).filter(function (p) { return p.destacado; })[0] || (C.packs || [])[0];
  if (inicial) {
    form.querySelector('input[name="pack"][value="' + inicial.chances + '"]').checked = true;
    actualizarResumen();
  }

  /* Validación */
  var reglas = {
    nombre: function (v) {
      v = v.trim();
      return (v.length >= 5 && v.split(/\s+/).length >= 2) || "Escribí tu nombre y apellido.";
    },
    dni: function (v) {
      return /^\d{7,8}$/.test(soloDigitos(v)) || "El DNI tiene 7 u 8 números.";
    },
    whatsapp: function (v) {
      var d = soloDigitos(v);
      return (d.length >= 10 && d.length <= 13) || "Ingresá el número con código de área, sin 0 ni 15.";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Revisá el email: ahí te mandamos tus números.";
    },
    provincia: function (v) {
      return !!v || "Elegí tu provincia.";
    },
    localidad: function (v) {
      return v.trim().length >= 2 || "Escribí tu localidad.";
    }
  };

  function validarCampo(nombre) {
    var input = form.elements[nombre];
    var resultado = reglas[nombre](input.value);
    var ok = resultado === true;
    var campo = input.closest(".campo");
    campo.classList.toggle("tiene-error", !ok);
    campo.querySelector(".campo__error").textContent = ok ? "" : resultado;
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  Object.keys(reglas).forEach(function (nombre) {
    var input = form.elements[nombre];
    input.addEventListener("blur", function () {
      if (input.value) validarCampo(nombre);
    });
    input.addEventListener(input.tagName === "SELECT" ? "change" : "input", function () {
      if (input.closest(".campo").classList.contains("tiene-error")) validarCampo(nombre);
    });
  });

  /* Errores generales */
  function mostrarError(mensaje, conWhatsapp) {
    errorGeneral.textContent = mensaje;
    if (conWhatsapp && C.whatsapp) {
      var link = document.createElement("a");
      link.href = "https://wa.me/" + C.whatsapp;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "escribinos por WhatsApp";
      errorGeneral.appendChild(document.createTextNode(" Si sigue sin funcionar, "));
      errorGeneral.appendChild(link);
      errorGeneral.appendChild(document.createTextNode("."));
    }
    errorGeneral.hidden = false;
  }

  function ocultarError() {
    errorGeneral.hidden = true;
    errorGeneral.textContent = "";
  }

  function bloquear(activo) {
    enviando = activo;
    boton.disabled = activo;
    capa.hidden = !activo;
    estadoCargando.hidden = false;
    estadoListo.hidden = true;
  }

  function mostrarNumeros(res, pack, email) {
    document.getElementById("resPedido").textContent = res.pedido;
    document.getElementById("resEmail").textContent = email;
    document.getElementById("resNumeros").innerHTML = (res.numeros || []).map(function (n) {
      return "<span>" + String(n).replace(/\D/g, "") + "</span>";
    }).join("");

    var comprobante = document.getElementById("resComprobante");
    if (comprobante && C.whatsapp) {
      comprobante.href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(
        "Hola! Te envío el comprobante de transferencia del pedido " + res.pedido +
        " (" + pack.chances + (pack.chances === 1 ? " chance" : " chances") + ", " + dinero(pack.precio) + ")."
      );
    }

    var pagar = document.getElementById("resPagar");
    pagar.href = pack.mercadoPago || "https://wa.me/" + C.whatsapp;
    pagar.textContent = "Pagar " + dinero(pack.precio);

    estadoCargando.hidden = true;
    estadoListo.hidden = false;
    pagar.focus();
  }

  /* Envío a la planilla */
  function registrarPedido(datos) {
    if (!C.apiUrl) {
      return Promise.reject(new Error("La planilla todavía no está conectada. Falta completar apiUrl en js/config.js."));
    }

    var controlador = "AbortController" in window ? new AbortController() : null;
    var corte = setTimeout(function () { if (controlador) controlador.abort(); }, 20000);

    return fetch(C.apiUrl, {
      method: "POST",
      body: new URLSearchParams(datos),
      signal: controlador ? controlador.signal : undefined
    })
      .then(function (r) { return r.json(); })
      .catch(function () {
        throw new Error("No pudimos reservar tus números. Revisá tu conexión y probá de nuevo.");
      })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || "No pudimos registrar tu pedido.");
        return res;
      })
      .finally(function () { clearTimeout(corte); });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (enviando) return;
    ocultarError();

    if (C.cierre && Date.now() > new Date(C.cierre).getTime()) {
      mostrarError("Las inscripciones ya cerraron. ¡Nos vemos en el vivo del sorteo!");
      return;
    }

    var pack = packElegido();
    if (!pack) {
      mostrarError("Elegí una opción de chances.");
      opciones.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    var invalidos = Object.keys(reglas).filter(function (n) { return !validarCampo(n); });
    if (invalidos.length) {
      form.elements[invalidos[0]].focus();
      mostrarError("Revisá los datos marcados en rojo.");
      return;
    }

    if (!form.elements.acepto.checked) {
      mostrarError("Para seguir tenés que confirmar que sos mayor de 18 y aceptar las bases y condiciones.");
      return;
    }

    var datos = {
      nombre: form.elements.nombre.value.trim().replace(/\s+/g, " "),
      dni: soloDigitos(form.elements.dni.value),
      email: form.elements.email.value.trim().toLowerCase(),
      whatsapp: soloDigitos(form.elements.whatsapp.value),
      provincia: form.elements.provincia.value,
      localidad: form.elements.localidad.value.trim(),
      chances: pack.chances,
      website: form.elements.website.value,
      // Para que Meta vincule la compra con el anuncio (API de conversiones).
      fbp: leerCookie("_fbp"),
      fbc: leerCookie("_fbc") || fbcDesdeUrl(),
      ua: navigator.userAgent
    };

    bloquear(true);

    // El mismo event_id va por navegador y por servidor (API de conversiones): Meta cuenta uno solo.
    datos.ic = "ic_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
    if (typeof fbq === "function") {
      fbq("track", "InitiateCheckout",
        { content_name: pack.chances + " chances", value: pack.precio, currency: "ARS" },
        { eventID: datos.ic });
    }

    registrarPedido(datos)
      .then(function (res) {
        mostrarNumeros(res, pack, datos.email);
      })
      .catch(function (err) {
        bloquear(false);
        mostrarError(err.message, true);
      });
  });

  // Meta: evento ContactoWhatsApp en cualquier botón o link de WhatsApp.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a && typeof fbq === "function") fbq("trackCustom", "ContactoWhatsApp");
  });

  // Copiar CBU y alias
  document.querySelectorAll("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var original = b.textContent;
      var listo = function () {
        b.textContent = "¡Copiado!";
        setTimeout(function () { b.textContent = original; }, 1600);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(b.dataset.copiar).then(listo).catch(function () {});
      }
    });
  });

  // Si vuelve desde Mercado Pago con "atrás", sigue viendo sus números y el botón de pago.
  // Solo se destraba si quedó a mitad de la carga.
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && estadoListo.hidden) bloquear(false);
  });
})();
