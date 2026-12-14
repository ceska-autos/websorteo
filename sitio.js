(function () {
  "use strict";

  var C = window.CESKA || {};

  function dinero(n) {
    return "$" + Number(n).toLocaleString("es-AR");
  }

  /* Selector de chances */
  var lista = document.querySelector("[data-packs]");
  var comprar = document.querySelector("[data-comprar]");
  var resumen = document.querySelector("[data-resumen]");

  if (C.packs) C.packs = C.packs.filter(function (p) { return !p.oculto; });

  if (lista && C.packs) {
    lista.innerHTML = C.packs.map(function (p) {
      return (
        '<button class="pack" type="button" role="radio" aria-checked="false" data-chances="' + p.chances + '">' +
          '<span class="pack__radio" aria-hidden="true"></span>' +
          '<span class="pack__texto"><b>' + p.chances + (p.chances === 1 ? " chance" : " chances") + "</b>para el sorteo" +
            (p.destacado ? '<span class="pack__etiqueta">Más elegido</span>' : "") +
          "</span>" +
          '<span class="pack__precio">' + dinero(p.precio) + "</span>" +
        "</button>"
      );
    }).join("");

    var botones = Array.prototype.slice.call(lista.querySelectorAll(".pack"));

    var elegir = function (chances, registrar) {
      var pack = C.packs.filter(function (p) { return p.chances === Number(chances); })[0];
      if (!pack) return;

      botones.forEach(function (b) {
        var activo = Number(b.dataset.chances) === pack.chances;
        b.setAttribute("aria-checked", String(activo));
        b.tabIndex = activo ? 0 : -1;
      });

      if (comprar) comprar.href = "comprar.html?pack=" + pack.chances;
      if (resumen) {
        resumen.textContent = "Obtenés " + pack.chances + (pack.chances === 1 ? " número" : " números") + " para el sorteo";
      }

      if (registrar && typeof fbq === "function") {
        fbq("track", "AddToCart", { content_name: pack.chances + " chances", value: pack.precio, currency: "ARS" });
      }
    };

    lista.addEventListener("click", function (e) {
      var b = e.target.closest(".pack");
      if (b) elegir(b.dataset.chances, true);
    });

    // Flechas del teclado, como un grupo de radios
    lista.addEventListener("keydown", function (e) {
      var i = botones.indexOf(document.activeElement);
      if (i < 0) return;
      var paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!paso) return;
      e.preventDefault();
      var siguiente = botones[(i + paso + botones.length) % botones.length];
      siguiente.focus();
      elegir(siguiente.dataset.chances, true);
    });

    var inicial = C.packs.filter(function (p) { return p.destacado; })[0] || C.packs[0];
    elegir(inicial.chances, false);
  }

  /* Cuenta regresiva hasta el cierre de inscripciones */
  var cuenta = document.querySelector("[data-cuenta]");
  var cierre = C.cierre ? new Date(C.cierre).getTime() : NaN;

  function dosCifras(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function cerrarVentas() {
    cuenta.querySelector("[data-cuenta-titulo]").textContent = "Inscripciones cerradas. ¡Nos vemos en el vivo!";
    cuenta.querySelector("[data-cuenta-numeros]").hidden = true;
    if (comprar) {
      comprar.removeAttribute("href");
      comprar.setAttribute("aria-disabled", "true");
      comprar.classList.add("btn--apagado");
    }
  }

  if (cuenta && !isNaN(cierre)) {
    var tic = function () {
      var resta = Math.floor((cierre - Date.now()) / 1000);
      if (resta <= 0) {
        cerrarVentas();
        clearInterval(reloj);
        return;
      }
      cuenta.querySelector("[data-d]").textContent = Math.floor(resta / 86400);
      cuenta.querySelector("[data-h]").textContent = dosCifras(Math.floor(resta % 86400 / 3600));
      cuenta.querySelector("[data-m]").textContent = dosCifras(Math.floor(resta % 3600 / 60));
      cuenta.querySelector("[data-s]").textContent = dosCifras(resta % 60);
    };
    var reloj = setInterval(tic, 1000);
    tic();
  }

  /* Barra de chances vendidas */
  var progreso = document.querySelector("[data-progreso]");
  if (progreso && C.apiUrl && C.metaChances) {
    fetch(C.apiUrl + "?accion=progreso")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) return;
        var vendidos = Number(d.vendidos) || 0;
        var pct = Math.min(100, Math.floor(vendidos * 100 / C.metaChances));
        progreso.querySelector("[role=progressbar]").setAttribute("aria-valuenow", pct);
        progreso.hidden = false;
        requestAnimationFrame(function () {
          progreso.querySelector("[data-progreso-relleno]").style.width = Math.max(pct, 2) + "%";
        });
      })
      .catch(function () {});
  }

  // Meta: evento ContactoWhatsApp en cualquier botón o link de WhatsApp.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a && typeof fbq === "function") fbq("trackCustom", "ContactoWhatsApp");
  });

  /* Año del pie */
  document.querySelectorAll("[data-anio]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
