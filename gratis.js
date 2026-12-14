(function () {
  "use strict";

  var C = window.CESKA || {};
  var form = document.getElementById("formGratis");
  var boton = document.getElementById("btnEnviar");
  var errorGeneral = document.getElementById("errorGeneral");
  var panelEnvio = document.getElementById("panelEnvio");
  var enviadoOk = document.getElementById("enviadoOk");
  var enviando = false;

  function soloDigitos(v) {
    return String(v || "").replace(/\D/g, "");
  }

  function edad(fecha) {
    var n = new Date(fecha + "T12:00:00");
    if (isNaN(n.getTime())) return -1;
    var hoy = new Date();
    var anios = hoy.getFullYear() - n.getFullYear();
    var m = hoy.getMonth() - n.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) anios--;
    return anios;
  }

  function respuesta(v) {
    return v.trim().length >= 2 || "Respondé esta pregunta.";
  }

  var reglas = {
    nombre: function (v) {
      v = v.trim();
      return (v.length >= 5 && v.split(/\s+/).length >= 2) || "Escribí tu nombre y apellido.";
    },
    dni: function (v) {
      return /^\d{7,8}$/.test(soloDigitos(v)) || "El DNI tiene 7 u 8 números.";
    },
    nacimiento: function (v) {
      if (!v) return "Ingresá tu fecha de nacimiento.";
      var e = edad(v);
      if (e < 0 || e > 110) return "Revisá la fecha.";
      return e >= 18 || "Tenés que ser mayor de 18 años para participar.";
    },
    localidad: function (v) {
      return v.trim().length >= 2 || "Escribí tu localidad.";
    },
    whatsapp: function (v) {
      var d = soloDigitos(v);
      return (d.length >= 10 && d.length <= 13) || "Ingresá el número con código de área, sin 0 ni 15.";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Revisá el email: ahí te llega la confirmación.";
    },
    r1: respuesta,
    r2: respuesta,
    r3: respuesta,
    r4: respuesta,
    r5: respuesta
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
    input.addEventListener(input.type === "date" ? "change" : "input", function () {
      if (input.closest(".campo").classList.contains("tiene-error")) validarCampo(nombre);
    });
  });

  // Meta: evento ContactoWhatsApp en cualquier botón o link de WhatsApp.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a && typeof fbq === "function") fbq("trackCustom", "ContactoWhatsApp");
  });

  function mostrarError(mensaje) {
    errorGeneral.textContent = mensaje;
    errorGeneral.hidden = false;
  }

  function cerrado() {
    return C.cierre && Date.now() > new Date(C.cierre).getTime();
  }

  if (cerrado()) {
    panelEnvio.innerHTML = '<div class="cerrado"><b>El formulario ya cerró.</b><br>Estuvo disponible hasta el 30/01/2027 a las 23:59 hs.</div>';
    form.hidden = true;
    return;
  }

  function enviar(datos) {
    if (C.demo) {
      return new Promise(function (ok) { setTimeout(function () { ok({ ok: true }); }, 900); });
    }
    if (!C.apiUrl) {
      return Promise.reject(new Error("La planilla todavía no está conectada. Falta completar apiUrl en js/config.js."));
    }
    return fetch(C.apiUrl, { method: "POST", body: new URLSearchParams(datos) })
      .then(function (r) { return r.json(); })
      .catch(function () {
        throw new Error("No pudimos enviar tu formulario. Revisá tu conexión y probá de nuevo.");
      })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || "No pudimos enviar tu formulario.");
        return res;
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (enviando) return;
    errorGeneral.hidden = true;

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
      accion: "gratis",
      nombre: form.elements.nombre.value.trim().replace(/\s+/g, " "),
      dni: soloDigitos(form.elements.dni.value),
      nacimiento: form.elements.nacimiento.value,
      localidad: form.elements.localidad.value.trim(),
      whatsapp: soloDigitos(form.elements.whatsapp.value),
      email: form.elements.email.value.trim().toLowerCase(),
      r1: form.elements.r1.value.trim(),
      r2: form.elements.r2.value.trim(),
      r3: form.elements.r3.value.trim(),
      r4: form.elements.r4.value.trim(),
      r5: form.elements.r5.value.trim(),
      website: form.elements.website.value
    };

    enviando = true;
    boton.disabled = true;
    boton.textContent = "Enviando…";

    enviar(datos)
      .then(function () {
        form.hidden = true;
        panelEnvio.hidden = true;
        enviadoOk.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch(function (err) {
        enviando = false;
        boton.disabled = false;
        boton.textContent = "Enviar mi formulario";
        mostrarError(err.message);
      });
  });
})();
