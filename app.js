(function () {
  "use strict";

  var DIAS_SEMANA = [
    "domingo",
    "segunda-feira",
    "terça-feira",
    "quarta-feira",
    "quinta-feira",
    "sexta-feira",
    "sábado"
  ];

  var DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

  var rawConfig = window.AGENDA_CONFIG || {};
  var config = {
    nome: String(rawConfig.nome || "Atendimento"),
    subtitulo: String(rawConfig.subtitulo || ""),
    endereco: String(rawConfig.endereco || ""),
    horarioAtendimento: String(rawConfig.horarioAtendimento || ""),
    whatsapp: String(rawConfig.whatsapp || "").replace(/\D/g, ""),
    diasAbertos: Array.isArray(rawConfig.diasAbertos)
      ? rawConfig.diasAbertos.filter(function (d) {
          return Number.isInteger(d) && d >= 0 && d <= 6;
        })
      : [1, 2, 3, 4, 5],
    horarios: Array.isArray(rawConfig.horarios) ? rawConfig.horarios.map(String) : [],
    servicos: Array.isArray(rawConfig.servicos) ? rawConfig.servicos : [],
    avisoRodape: String(rawConfig.avisoRodape || "")
  };

  var state = {
    serviceId: config.servicos.length > 0 ? String(config.servicos[0].id || 0) : "",
    dateValue: "",
    time: "",
    name: "",
    phone: "",
    notes: ""
  };

  var els = {
    form: document.getElementById("booking-form"),
    navBrand: document.getElementById("nav-brand"),
    businessName: document.getElementById("business-name"),
    businessSubtitle: document.getElementById("business-subtitle"),
    businessAddress: document.getElementById("business-address"),
    businessHours: document.getElementById("business-hours"),
    serviceList: document.getElementById("service-list"),
    serviceError: document.getElementById("service-error"),
    dateInput: document.getElementById("date-input"),
    openDaysHint: document.getElementById("open-days-hint"),
    dateWarning: document.getElementById("date-warning"),
    timeList: document.getElementById("time-list"),
    timeClosedNote: document.getElementById("time-closed-note"),
    timeError: document.getElementById("time-error"),
    clientName: document.getElementById("client-name"),
    clientPhone: document.getElementById("client-phone"),
    clientNotes: document.getElementById("client-notes"),
    nameError: document.getElementById("name-error"),
    summaryService: document.getElementById("summary-service"),
    summaryDurationRow: document.getElementById("summary-duration-row"),
    summaryDuration: document.getElementById("summary-duration"),
    summaryDate: document.getElementById("summary-date"),
    summaryTime: document.getElementById("summary-time"),
    summaryPriceRow: document.getElementById("summary-price-row"),
    summaryPrice: document.getElementById("summary-price"),
    messagePreview: document.getElementById("message-preview"),
    formErrors: document.getElementById("form-errors"),
    btnCopy: document.getElementById("btn-copy"),
    actionFeedback: document.getElementById("action-feedback"),
    directLinkWrap: document.getElementById("direct-link-wrap"),
    directWaLink: document.getElementById("direct-wa-link"),
    footerNotice: document.getElementById("footer-notice"),
    footerBrand: document.getElementById("footer-brand")
  };

  var feedbackTimer = null;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function toDateInputValue(date) {
    return (
      date.getFullYear() +
      "-" +
      pad2(date.getMonth() + 1) +
      "-" +
      pad2(date.getDate())
    );
  }

  function parseLocalDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return null;
    }
    var parts = value.split("-");
    var year = Number(parts[0]);
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    var date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function getTodayLocal() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function isOpenDay(date) {
    return config.diasAbertos.indexOf(date.getDay()) !== -1;
  }

  function findNextOpenDate(startDate) {
    var candidate = new Date(startDate.getTime());
    for (var i = 0; i < 14; i += 1) {
      if (isOpenDay(candidate)) {
        return candidate;
      }
      candidate.setDate(candidate.getDate() + 1);
    }
    return startDate;
  }

  function formatDisplayDate(date) {
    return (
      DIAS_SEMANA[date.getDay()] +
      ", " +
      pad2(date.getDate()) +
      "/" +
      pad2(date.getMonth() + 1) +
      "/" +
      date.getFullYear()
    );
  }

  function formatOpenDaysText() {
    if (config.diasAbertos.length === 0) {
      return "Nenhum dia de atendimento configurado.";
    }
    var sorted = config.diasAbertos.slice().sort(function (a, b) {
      return a - b;
    });
    var names = sorted.map(function (d) {
      return DIAS_CURTOS[d];
    });
    return "Dias disponíveis: " + names.join(", ") + ".";
  }

  function getSelectedService() {
    for (var i = 0; i < config.servicos.length; i += 1) {
      var item = config.servicos[i];
      var id = String(item.id || i);
      if (id === state.serviceId) {
        return item;
      }
    }
    return null;
  }

  function formatServiceMeta(service) {
    var parts = [];
    if (service.duracao) {
      parts.push(String(service.duracao));
    }
    if (service.preco) {
      parts.push(String(service.preco));
    }
    return parts.join(" — ");
  }

  function getDateStatus() {
    var date = parseLocalDate(state.dateValue);
    if (!date) {
      return {
        valid: false,
        date: null,
        message: "Informe uma data válida."
      };
    }
    var today = getTodayLocal();
    if (date.getTime() < today.getTime()) {
      return {
        valid: false,
        date: date,
        message: "A data selecionada já passou. Escolha hoje ou uma data futura."
      };
    }
    if (!isOpenDay(date)) {
      return {
        valid: false,
        date: date,
        message:
          "Não há atendimento em " +
          DIAS_SEMANA[date.getDay()] +
          ". Escolha outro dia conforme a agenda."
      };
    }
    return {
      valid: true,
      date: date,
      message: ""
    };
  }

  function buildMessage() {
    var service = getSelectedService();
    var dateStatus = getDateStatus();

    var serviceText = "[selecione um serviço]";
    if (service) {
      var meta = formatServiceMeta(service);
      serviceText = String(service.nome || "Serviço") + (meta ? " (" + meta + ")" : "");
    }

    var dateText = dateStatus.date
      ? formatDisplayDate(dateStatus.date)
      : "[selecione uma data]";

    var timeText = state.time || "[selecione um horário]";
    var nameText = state.name.trim() || "[preencha seu nome]";

    var lines = [
      "Olá! Gostaria de solicitar um agendamento em " + config.nome + ".",
      "",
      "Serviço: " + serviceText,
      "Data: " + dateText,
      "Horário preferido: " + timeText,
      "Nome: " + nameText
    ];

    var phone = state.phone.trim();
    if (phone) {
      lines.push("Telefone: " + phone);
    }

    var notes = state.notes.trim();
    if (notes) {
      lines.push("Observações: " + notes);
    }

    return lines.join("\n");
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + config.whatsapp + "?text=" + encodeURIComponent(message);
  }

  function createSvgIcon(paths, size, strokeWidth) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth || 1.9));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "icon");

    paths.forEach(function (spec) {
      var shape = document.createElementNS(ns, spec.tag);
      Object.keys(spec.attrs).forEach(function (attr) {
        shape.setAttribute(attr, spec.attrs[attr]);
      });
      svg.appendChild(shape);
    });

    return svg;
  }

  function toggleMetaItem(el, value) {
    el.textContent = value;
    el.hidden = !value;
    var wrap = el.closest ? el.closest(".hero-meta-item") : null;
    if (wrap) {
      wrap.hidden = !value;
    }
  }

  function renderHeaderAndFooter() {
    document.title = "Agendamento — " + config.nome;
    if (els.navBrand) {
      els.navBrand.textContent = config.nome;
    }
    els.businessName.textContent = config.nome;

    els.businessSubtitle.textContent = config.subtitulo;
    els.businessSubtitle.hidden = !config.subtitulo;

    toggleMetaItem(els.businessAddress, config.endereco);
    toggleMetaItem(els.businessHours, config.horarioAtendimento);

    els.openDaysHint.textContent = formatOpenDaysText();

    els.footerNotice.textContent = config.avisoRodape;
    els.footerNotice.hidden = !config.avisoRodape;
    els.footerBrand.textContent = config.nome;
  }

  function renderServices() {
    els.serviceList.textContent = "";

    if (config.servicos.length === 0) {
      var empty = document.createElement("p");
      empty.className = "field-hint";
      empty.textContent = "Nenhum serviço configurado em config.js.";
      els.serviceList.appendChild(empty);
      return;
    }

    config.servicos.forEach(function (service, index) {
      var id = String(service.id || index);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "service-card";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", id === state.serviceId ? "true" : "false");

      var topRow = document.createElement("span");
      topRow.className = "service-card-top";

      var title = document.createElement("span");
      title.className = "service-name";
      title.textContent = String(service.nome || "Serviço");
      topRow.appendChild(title);

      var check = document.createElement("span");
      check.className = "service-check";
      check.setAttribute("aria-hidden", "true");
      check.appendChild(
        createSvgIcon(
          [{ tag: "path", attrs: { d: "m6 12.5 4 4 8-9" } }],
          13,
          2.6
        )
      );
      topRow.appendChild(check);
      btn.appendChild(topRow);

      var hasDuration = Boolean(service.duracao);
      var hasPrice = Boolean(service.preco);

      if (hasDuration || hasPrice) {
        var bottomRow = document.createElement("span");
        bottomRow.className = "service-card-bottom";

        if (hasDuration) {
          var duration = document.createElement("span");
          duration.className = "service-duration";
          duration.appendChild(
            createSvgIcon(
              [
                { tag: "circle", attrs: { cx: "12", cy: "12", r: "9" } },
                { tag: "path", attrs: { d: "M12 7.5v4.5l3 1.8" } }
              ],
              14,
              1.9
            )
          );
          var durationText = document.createElement("span");
          durationText.textContent = String(service.duracao);
          duration.appendChild(durationText);
          bottomRow.appendChild(duration);
        }

        if (hasPrice) {
          var price = document.createElement("span");
          price.className = "service-price";
          price.textContent = String(service.preco);
          bottomRow.appendChild(price);
        }

        btn.appendChild(bottomRow);
      }

      btn.addEventListener("click", function () {
        state.serviceId = id;
        els.serviceError.hidden = true;
        renderServices();
        updatePreviewAndLink();
      });

      els.serviceList.appendChild(btn);
    });
  }

  function renderTimes() {
    var dateStatus = getDateStatus();
    var disabledAll = !dateStatus.valid;

    if (disabledAll && state.time) {
      state.time = "";
    }

    els.timeList.textContent = "";

    if (config.horarios.length === 0) {
      var empty = document.createElement("p");
      empty.className = "field-hint";
      empty.textContent = "Nenhum horário configurado em config.js.";
      els.timeList.appendChild(empty);
      return;
    }

    config.horarios.forEach(function (slot) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "time-slot";
      btn.textContent = slot;
      btn.disabled = disabledAll;
      btn.setAttribute("aria-pressed", !disabledAll && state.time === slot ? "true" : "false");

      btn.addEventListener("click", function () {
        if (btn.disabled) {
          return;
        }
        state.time = slot;
        els.timeError.hidden = true;
        renderTimes();
        updatePreviewAndLink();
      });

      els.timeList.appendChild(btn);
    });

    els.timeClosedNote.hidden = !disabledAll;
  }

  function renderDateWarning() {
    var status = getDateStatus();
    if (!status.valid) {
      els.dateWarning.textContent = status.message;
      els.dateWarning.hidden = false;
    } else {
      els.dateWarning.textContent = "";
      els.dateWarning.hidden = true;
    }
  }

  function validateForm() {
    var errors = [];
    var firstInvalid = null;

    if (!getSelectedService()) {
      els.serviceError.textContent = "Selecione um serviço.";
      els.serviceError.hidden = false;
      errors.push("selecione um serviço");
      if (!firstInvalid) {
        firstInvalid = els.serviceList.querySelector("button");
      }
    } else {
      els.serviceError.hidden = true;
    }

    var dateStatus = getDateStatus();
    if (!dateStatus.valid) {
      errors.push("escolha uma data disponível");
      if (!firstInvalid) {
        firstInvalid = els.dateInput;
      }
    }

    if (!state.time) {
      els.timeError.textContent = "Selecione um horário preferido.";
      els.timeError.hidden = false;
      errors.push("escolha um horário");
      if (!firstInvalid) {
        firstInvalid = els.timeList.querySelector("button:not(:disabled)") || els.dateInput;
      }
    } else {
      els.timeError.hidden = true;
    }

    if (!state.name.trim()) {
      els.nameError.textContent = "Informe seu nome.";
      els.nameError.hidden = false;
      errors.push("informe seu nome");
      if (!firstInvalid) {
        firstInvalid = els.clientName;
      }
    } else {
      els.nameError.hidden = true;
    }

    if (!config.whatsapp || config.whatsapp.length < 10) {
      errors.push("número do WhatsApp inválido em config.js");
    }

    if (errors.length > 0) {
      els.formErrors.textContent = "Antes de enviar: " + errors.join(", ") + ".";
      els.formErrors.hidden = false;
      return { valid: false, firstInvalid: firstInvalid };
    }

    els.formErrors.textContent = "";
    els.formErrors.hidden = true;
    return { valid: true, firstInvalid: null };
  }

  function isFormReady() {
    return (
      Boolean(getSelectedService()) &&
      getDateStatus().valid &&
      Boolean(state.time) &&
      Boolean(state.name.trim()) &&
      config.whatsapp.length >= 10
    );
  }

  function setSummaryValue(el, value, emptyLabel) {
    if (!el) {
      return;
    }
    if (value) {
      el.textContent = value;
      el.classList.remove("is-empty");
    } else {
      el.textContent = emptyLabel;
      el.classList.add("is-empty");
    }
  }

  function formatShortDate(date) {
    return (
      DIAS_CURTOS[date.getDay()] +
      ", " +
      pad2(date.getDate()) +
      "/" +
      pad2(date.getMonth() + 1) +
      "/" +
      date.getFullYear()
    );
  }

  function updateSummaryRows() {
    var service = getSelectedService();
    var dateStatus = getDateStatus();

    setSummaryValue(
      els.summaryService,
      service ? String(service.nome || "Serviço") : "",
      "Não selecionado"
    );

    var duration = service && service.duracao ? String(service.duracao) : "";
    if (els.summaryDurationRow) {
      els.summaryDurationRow.hidden = !duration;
    }
    setSummaryValue(els.summaryDuration, duration, "—");

    setSummaryValue(
      els.summaryDate,
      dateStatus.valid && dateStatus.date ? formatShortDate(dateStatus.date) : "",
      "Não selecionada"
    );

    setSummaryValue(els.summaryTime, state.time, "Não selecionado");

    var price = service && service.preco ? String(service.preco) : "";
    if (els.summaryPriceRow) {
      els.summaryPriceRow.hidden = !price;
    }
    setSummaryValue(els.summaryPrice, price, "—");
  }

  function updatePreviewAndLink() {
    updateSummaryRows();
    var message = buildMessage();
    els.messagePreview.textContent = message;

    if (isFormReady()) {
      var url = buildWhatsAppUrl(message);
      els.directWaLink.href = url;
      els.formErrors.hidden = true;
    } else {
      els.directLinkWrap.hidden = true;
      els.directWaLink.href = "#";
    }
  }

  function showFeedback(text) {
    if (feedbackTimer) {
      window.clearTimeout(feedbackTimer);
    }
    els.actionFeedback.textContent = text;
    els.actionFeedback.hidden = false;
    feedbackTimer = window.setTimeout(function () {
      els.actionFeedback.hidden = true;
    }, 3500);
  }

  function fallbackCopy(text) {
    var temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  function bindEvents() {
    els.dateInput.addEventListener("change", function () {
      state.dateValue = els.dateInput.value;
      renderDateWarning();
      renderTimes();
      updatePreviewAndLink();
    });

    els.clientName.addEventListener("input", function () {
      state.name = els.clientName.value;
      if (state.name.trim()) {
        els.nameError.hidden = true;
      }
      updatePreviewAndLink();
    });

    els.clientPhone.addEventListener("input", function () {
      state.phone = els.clientPhone.value;
      updatePreviewAndLink();
    });

    els.clientNotes.addEventListener("input", function () {
      state.notes = els.clientNotes.value;
      updatePreviewAndLink();
    });

    els.btnCopy.addEventListener("click", function () {
      var text = buildMessage();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            showFeedback("Mensagem copiada.");
          },
          function () {
            showFeedback(
              fallbackCopy(text)
                ? "Mensagem copiada."
                : "Não foi possível copiar automaticamente."
            );
          }
        );
      } else {
        showFeedback(
          fallbackCopy(text)
            ? "Mensagem copiada."
            : "Não foi possível copiar automaticamente."
        );
      }
    });

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      var result = validateForm();
      if (!result.valid) {
        if (result.firstInvalid && typeof result.firstInvalid.focus === "function") {
          result.firstInvalid.focus();
        }
        return;
      }

      var url = buildWhatsAppUrl(buildMessage());
      els.directWaLink.href = url;
      els.directLinkWrap.hidden = false;
      window.open(url, "_blank", "noopener,noreferrer");
      showFeedback("WhatsApp aberto em nova aba com a mensagem pronta.");
    });
  }

  function init() {
    renderHeaderAndFooter();

    var today = getTodayLocal();
    var initialDate = findNextOpenDate(today);
    els.dateInput.min = toDateInputValue(today);
    els.dateInput.value = toDateInputValue(initialDate);
    state.dateValue = els.dateInput.value;

    renderServices();
    renderDateWarning();
    renderTimes();
    updatePreviewAndLink();
    bindEvents();
  }

  init();
})();
