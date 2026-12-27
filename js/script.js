(function () {
  var dialog = document.getElementById("dashboardDialog");
  var eyebrow = document.getElementById("dashboardDialogEyebrow");
  var title = document.getElementById("dashboardDialogTitle");
  var content = document.getElementById("dashboardDialogContent");
  var closeButton = document.getElementById("dashboardDialogClose");

  // Lit les paiements enregistrés par la page Paiements.
  var savedPayments = localStorage.getItem("payments");
  var defaultPayments = [{
    tenant: "Jonathan Mbala",
    property: "Les Palmiers — Appt A1",
    amount: 400,
    expectedAmount: 400,
    dueAmount: 0,
    status: "Payé"
  }, {
    tenant: "Sarah Mbuyi",
    property: "Les Palmiers — Appt A2",
    amount: 200,
    expectedAmount: 350,
    dueAmount: 150,
    status: "Partiel"
  }, {
    tenant: "Hervé Lumumba",
    property: "Immeuble Étoile — Appt 3B",
    amount: 0,
    expectedAmount: 600,
    dueAmount: 600,
    status: "En retard"
  }];
  // Transforme le texte localStorage en liste.
  var payments = defaultPayments;
  if (savedPayments) payments = JSON.parse(savedPayments);
  if (!savedPayments) {
    // Enregistre les exemples au premier chargement.
    localStorage.setItem("payments", JSON.stringify(payments));
  }

  // Lit les locataires enregistrés par la page Locataire.
  var _savedTenants = localStorage.getItem("tenants");
  var defaultTenants = [{
    fullName: "Jonathan Mbala",
    residenceOpen: "Les Palmiers — Appt A1",
    initials: "JM"
  }, {
    fullName: "Sarah Mbuyi",
    residenceOpen: "Les Palmiers — Appt A2",
    initials: "SM"
  }, {
    fullName: "Hervé Lumumba",
    residenceOpen: "Immeuble Étoile — Appt 3B",
    initials: "HL"
  }];
  // Transforme le texte localStorage en liste.
  var tenants = defaultTenants;
  if (_savedTenants) tenants = JSON.parse(_savedTenants);
  if (!_savedTenants) {
    // Enregistre les exemples au premier chargement.
    localStorage.setItem("tenants", JSON.stringify(tenants));
  }
  function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("fr-FR") + " $";
  }
  function getPaymentSummary() {
    var expected = 0;
    var collected = 0;
    for (var i = 0; i < payments.length; i += 1) {
      expected += payments[i].expectedAmount || 0;
      collected += payments[i].amount || 0;
    }
    return {
      expected,
      collected,
      remaining: Math.max(expected - collected, 0)
    };
  }
  function getResidenceCount() {
    var residenceIds = [];
    var savedResidencesText = localStorage.getItem("residences");
    var savedResidences = [];
    if (savedResidencesText) savedResidences = JSON.parse(savedResidencesText);
    if (Array.isArray(savedResidences)) {
      for (var i = 0; i < savedResidences.length; i += 1) {
        var residence = savedResidences[i];
        if (!residence) continue;
        var residenceId = residence.residenceId;
        if (residenceId === undefined || residenceId === null) {
          residenceId = residence.propertyId || residence.id || residence.title;
        }
        if (residenceId && residenceIds.indexOf(String(residenceId)) === -1) {
          residenceIds.push(String(residenceId));
        }
      }
    }
    if (residenceIds.length === 0) {
      residenceIds.push("101", "102");
    }
    var savedPropertiesText = localStorage.getItem("biens");
    var savedProperties = [];
    if (savedPropertiesText) savedProperties = JSON.parse(savedPropertiesText);
    if (Array.isArray(savedProperties)) {
      for (var propertyIndex = 0; propertyIndex < savedProperties.length; propertyIndex += 1) {
        var property = savedProperties[propertyIndex];
        if (!property) continue;
        var propertyId = property.residenceId;
        if (propertyId === undefined || propertyId === null) propertyId = property.id || property.name;
        if (propertyId && residenceIds.indexOf(String(propertyId)) === -1) {
          residenceIds.push(String(propertyId));
        }
      }
    }
    return residenceIds.length;
  }

  // Met à jour les chiffres visibles du tableau de bord avec les paiements enregistrés.
  function syncDashboard() {
    var summary = getPaymentSummary();
    var mainAmount = document.querySelector(".montant-attendu");
    var paidAmount = document.querySelector(".encaisse-bloc--paye .valeur-encaisse");
    var remainingAmount = document.querySelector(".encaisse-bloc--impaye .valeur-encaisse");
    if (mainAmount) mainAmount.textContent = formatMoney(summary.expected);
    if (paidAmount) paidAmount.textContent = formatMoney(summary.collected);
    if (remainingAmount) remainingAmount.textContent = formatMoney(summary.remaining);
    var statusItems = document.querySelectorAll(".pied-statuts-loyer .statut-item");
    var paidCount = 0;
    for (var i = 0; i < payments.length; i += 1) {
      if (payments[i].status === "Payé") paidCount += 1;
    }
    var pendingCount = payments.length - paidCount;
    var paidSuffix = "";
    var pendingSuffix = "";
    if (paidCount > 1) paidSuffix = "s";
    if (pendingCount > 1) pendingSuffix = "s";
    if (statusItems[0]) statusItems[0].innerHTML = paidCount + " locataire" + paidSuffix + "<br />à jour";
    if (statusItems[1]) statusItems[1].innerHTML = pendingCount + " locataire" + pendingSuffix + "<br />à régulariser";
    var residenceCount = getResidenceCount();
    var occupationCount = document.querySelector(".chiffre-occupation");
    var tenantCount = document.querySelector(".pied-carte-mini span");
    if (occupationCount) occupationCount.textContent = String(residenceCount);
    var tenantSuffix = "";
    if (tenants.length > 1) tenantSuffix = "s";
    if (tenantCount) tenantCount.textContent = tenants.length + " locataire" + tenantSuffix;

    // Affiche les derniers paiements sans garder d'anciennes lignes statiques.
    var paymentTable = document.querySelector(".tableau-loyers");
    if (paymentTable) {
      var tableHeader = paymentTable.querySelector(".ligne-loyer--entete");
      paymentTable.innerHTML = "";
      if (tableHeader) paymentTable.appendChild(tableHeader);
      var rowCount = Math.min(payments.length, 3);
      for (var rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
        var payment = payments[rowIndex];
        if (!payment) continue;
        var row = document.createElement("div");
        row.className = "ligne-loyer";
        var tenantCell = document.createElement("span");
        var propertyCell = document.createElement("span");
        var paidCell = document.createElement("span");
        var dueCell = document.createElement("span");
        var propertyLabel = String(payment.property || "—");
        if (propertyLabel.indexOf("—") !== -1) {
          propertyLabel = propertyLabel.substring(propertyLabel.lastIndexOf("—") + 1).trim();
        }
        tenantCell.textContent = payment.tenant || "—";
        propertyCell.textContent = propertyLabel;
        paidCell.textContent = formatMoney(payment.amount);
        dueCell.textContent = "—";
        if (payment.dueAmount > 0) dueCell.textContent = formatMoney(payment.dueAmount);
        row.append(tenantCell, propertyCell, paidCell, dueCell);
        paymentTable.appendChild(row);
      }
    }
    var notificationList = document.querySelector(".liste-notifications");
    if (notificationList) {
        renderNotifications(notificationList, 4, false);
    }
  }
    function getNotifications() {
      var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");

      var savedInvoicesText = localStorage.getItem("invoices");
      var invoices = [];
      if (savedInvoicesText) invoices = JSON.parse(savedInvoicesText);
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      var soon = new Date(today);
      soon.setDate(soon.getDate() + 7);
      var todayText = getLocalDateText(today);
      var soonText = getLocalDateText(soon);

      for (var invoiceIndex = 0; invoiceIndex < invoices.length; invoiceIndex += 1) {
        var invoice = invoices[invoiceIndex];
        if (!invoice || invoice.status !== "unpaid" || !invoice.dueDate) continue;
        if (invoice.dueDate > soonText) continue;
        var invoiceType = "reminder";
        if (invoice.dueDate < todayText) invoiceType = "late";
        notifications.unshift({
          type: invoiceType,
          title: "Facture " + invoice.provider + " à payer",
          detail: invoice.residence + " · échéance " + formatDateText(invoice.dueDate),
          date: invoice.dueDate
        });
      }

      var savedInterventionsText = localStorage.getItem("interventions");
      var interventions = [];
      if (savedInterventionsText) interventions = JSON.parse(savedInterventionsText);
      for (var interventionIndex = 0; interventionIndex < interventions.length; interventionIndex += 1) {
        var intervention = interventions[interventionIndex];
        if (!Array.isArray(intervention) || intervention.length < 8) continue;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(intervention[6])) continue;
        if (intervention[7] !== "À payer" || intervention[6] > soonText) continue;
        var repairType = "reminder";
        if (intervention[6] < todayText) repairType = "late";
        notifications.unshift({
          type: repairType,
          title: "Paiement de réparation à suivre",
          detail: intervention[0] + " · échéance " + formatDateText(intervention[6]),
          date: intervention[6]
        });
      }

      for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
        var payment = payments[paymentIndex];
        if (!payment || payment.status === "Payé" || !payment.dueDate) continue;
        if (payment.dueDate > soonText) continue;
        var paymentType = "reminder";
        if (payment.dueDate < todayText) paymentType = "late";
        notifications.unshift({
          type: paymentType,
          title: "Loyer à suivre : " + payment.tenant,
          detail: "Échéance " + formatDateText(payment.dueDate) + " · reste " +
            formatMoney(payment.dueAmount),
          date: payment.dueDate
        });
      }

      return notifications;
    }
    function getLocalDateText(date) {
      var month = String(date.getMonth() + 1);
      var day = String(date.getDate());
      if (month.length < 2) month = "0" + month;
      if (day.length < 2) day = "0" + day;
      return date.getFullYear() + "-" + month + "-" + day;
    }
    function formatDateText(dateText) {
      var dateParts = dateText.split("-");
      return dateParts[2] + "/" + dateParts[1] + "/" + dateParts[0];
    }
    function renderNotifications(list, limit, isDialog) {
      var notifications = getNotifications();
      list.innerHTML = "";
      var count = Math.min(notifications.length, limit);
      for (var i = 0; i < count; i += 1) {
        var item = notifications[i];
        var notificationTag = "div";
        var titleTag = "span";
        var detailTag = "span";
        if (isDialog) {
          notificationTag = "article";
          titleTag = "strong";
          detailTag = "p";
        }
        var notification = document.createElement(notificationTag);
        var icon = document.createElement("span");
        var content = document.createElement("div");
        var title = document.createElement(titleTag);
        var detail = document.createElement(detailTag);
        var typeClass = "reminder";
        var iconText = "!";

        if (item.type === "success") {
          typeClass = "succes";
          iconText = "✓";
        } else if (item.type === "late") {
          typeClass = "retard";
          iconText = "×";
        }

        if (isDialog) {
          notification.className = "dashboard-notification dashboard-notification--" + item.type;
          icon.className = "dashboard-notification__icon";
          icon.textContent = iconText;
          content.className = "";
          title.textContent = item.title;
          detail.textContent = item.detail;
          content.append(title, detail);
          notification.append(icon, content);
          var dot = document.createElement("span");
          dot.className = "dashboard-notification__dot";
          dot.setAttribute("aria-hidden", "true");
          notification.append(dot);
        } else {
          notification.className = "alerte-notification alerte-notification--" + typeClass;
          icon.className = "pastille-info";
          icon.textContent = iconText;
          content.className = "contenu-notification";
          title.className = "texte-notification";
          title.textContent = item.title;
          detail.className = "detail-notification";
          detail.textContent = item.detail;
          content.append(title, detail);
          notification.append(icon, content);
        }
        icon.setAttribute("aria-hidden", "true");
        list.appendChild(notification);
      }
      if (notifications.length === 0) {
        var empty = document.createElement("p");
        empty.textContent = "Aucune notification pour le moment.";
        list.appendChild(empty);
      }
    }
  syncDashboard();
  var residenceCount = getResidenceCount();
  window.addEventListener("storage", function (event) {
    if (event.key === "payments" || event.key === "tenants" ||
        event.key === "biens" || event.key === "residences" ||
        event.key === "invoices" || event.key === "interventions") {
      window.location.reload();
    }
  });
  var views = {
    occupation: {
      eyebrow: "VUE D’ENSEMBLE",
      title: "Résidences et occupation",
      html: "\n        <div class=\"dashboard-summary-grid\">\n          <div class=\"dashboard-summary-card\"><span>Résidences suivies</span><strong>".concat(residenceCount, "</strong></div>\n          <div class=\"dashboard-summary-card\"><span>Locataires</span><strong>").concat(tenants.length, "</strong></div>\n          <div class=\"dashboard-summary-card\"><span>Logements occupés</span><strong>").concat(function () {
        var _source9 = tenants,
          _result9 = [];
        for (var _index9 = 0; _index9 < _source9.length; _index9++) {
          var _item9 = _source9[_index9];
          var tenant = _item9;
          var _callbackResult9 = function () {
            return tenant.residenceOpen && tenant.residenceOpen !== "Résidence non renseignée";
          }();
          if (_callbackResult9) _result9.push(_item9);
        }
        return _result9;
      }().length, "</strong></div>\n        </div>\n        <div class=\"dashboard-resident-list\">\n          <p class=\"dashboard-list-caption\">Logements occupés</p>\n          ").concat(function () {
        var _source0 = tenants,
          _result0 = [];
        for (var _index0 = 0; _index0 < _source0.length; _index0++) {
          var _item0 = _source0[_index0];
          var tenant = _item0;
          var _callbackResult0 = function () {
            return "\n            <div class=\"dashboard-resident-row\">\n              <span class=\"dashboard-resident-avatar\">".concat(tenant.initials || "?", "</span>\n              <div><strong>").concat(tenant.fullName || tenant.name, "</strong><small>").concat(tenant.residenceOpen || "Résidence non renseignée", "</small></div>\n              <span class=\"dashboard-status dashboard-status--occupied\">Occupé</span>\n            </div>\n          ");
          }();
          _result0.push(_callbackResult0);
        }
        return _result0;
      }().join(""), "\n        </div>\n        <div class=\"dashboard-dialog__note\">\n          <span class=\"dashboard-dialog__note-icon\" aria-hidden=\"true\">⌂</span>\n          <div><strong>Votre activité en un coup d’œil</strong><p>Retrouvez les fiches des résidences et les informations détaillées depuis votre espace Résidences.</p></div>\n        </div>\n        <a class=\"dashboard-primary-link\" href=\"residences.html\">Gérer mes résidences <span aria-hidden=\"true\">↗</span></a>\n      ")
    },
    loyer: {
      eyebrow: "SUIVI FINANCIER",
      title: "Loyers attendus",
      html: "\n        <div class=\"dashboard-summary-grid dashboard-summary-grid--financial\">\n          <div class=\"dashboard-summary-card\"><span>Total attendu</span><strong>".concat(formatMoney(getPaymentSummary().expected), "</strong></div>\n          <div class=\"dashboard-summary-card dashboard-summary-card--green\"><span>Total encaissé</span><strong>").concat(formatMoney(getPaymentSummary().collected), "</strong></div>\n          <div class=\"dashboard-summary-card dashboard-summary-card--amber\"><span>Reste à encaisser</span><strong>").concat(formatMoney(getPaymentSummary().remaining), "</strong></div>\n        </div>\n        <div class=\"dashboard-dialog__note\">\n          <span class=\"dashboard-dialog__note-icon\" aria-hidden=\"true\">◷</span>\n          <div><strong>Des paiements à suivre</strong><p>").concat(function () {
        var _source1 = payments,
          _result1 = [];
        for (var _index1 = 0; _index1 < _source1.length; _index1++) {
          var _item1 = _source1[_index1];
          var payment = _item1;
          var _callbackResult1 = function () {
            return payment.status !== "Payé";
          }();
          if (_callbackResult1) _result1.push(_item1);
        }
        return _result1;
      }().length, " locataire").concat(function () {
        if (function () {
          var _source10 = payments,
            _result10 = [];
          for (var _index10 = 0; _index10 < _source10.length; _index10++) {
            var _item10 = _source10[_index10];
            var payment = _item10;
            var _callbackResult10 = function () {
              return payment.status !== "Payé";
            }();
            if (_callbackResult10) _result10.push(_item10);
          }
          return _result10;
        }().length > 1) {
          return "s";
        } else {
          return "";
        }
      }(), " ont un solde à régulariser ce mois-ci.</p></div>\n        </div>\n        <button type=\"button\" class=\"dashboard-secondary-button\" data-dashboard-dialog=\"etat-loyer\">Consulter l’état des loyers <span aria-hidden=\"true\">→</span></button>\n      ")
    },
    "etat-loyer": {
      eyebrow: "SUIVI DES PAIEMENTS",
      title: "État des loyers",
      html: "\n        <div class=\"dashboard-table-wrap\">\n          <table class=\"dashboard-detail-table\">\n            <thead><tr><th>Locataire</th><th>Logement</th><th>Payé</th><th>Reste</th><th>État</th></tr></thead>\n            <tbody>\n              ".concat(function () {
        var _source11 = payments,
          _result11 = [];
        for (var _index11 = 0; _index11 < _source11.length; _index11++) {
          var _item11 = _source11[_index11];
          var payment = _item11;
          var _callbackResult11 = function () {
            return "\n                <tr>\n                  <td>".concat(payment.tenant, "</td>\n                  <td>").concat(payment.property, "</td>\n                  <td>").concat(formatMoney(payment.amount), "</td>\n                  <td>").concat(function () {
              if (payment.dueAmount > 0) {
                return formatMoney(payment.dueAmount);
              } else {
                return "—";
              }
            }(), "</td>\n                  <td><span class=\"dashboard-status ").concat(function () {
              if (payment.status === "Payé") {
                return "dashboard-status--paid";
              } else {
                return function () {
                  if (payment.status === "Partiel") {
                    return "dashboard-status--pending";
                  } else {
                    return "dashboard-status--late";
                  }
                }();
              }
            }(), "\">").concat(payment.status, "</span></td>\n                </tr>\n              ");
          }();
          _result11.push(_callbackResult11);
        }
        return _result11;
      }().join(""), "\n            </tbody>\n          </table>\n        </div>\n        <p class=\"dashboard-dialog__footnote\">Les montants et statuts reprennent les informations affichées sur le tableau de bord.</p>\n      ")
    },
    notifications: {
      eyebrow: "ACTIVITÉ RÉCENTE",
      title: "Notifications",
      html: "\n        <div class=\"dashboard-notification-list\">\n          ".concat(function () {
        var _source12 = payments,
          _result12 = [];
        for (var _index12 = 0; _index12 < _source12.length; _index12++) {
          var _item12 = _source12[_index12];
          var payment = _item12;
          var _callbackResult12 = function () {
            var isPaid = payment.status === "Payé";
            var type = function () {
              if (isPaid) {
                return "success";
              } else {
                return function () {
                  if (payment.status === "Partiel") {
                    return "reminder";
                  } else {
                    return "late";
                  }
                }();
              }
            }();
            var icon = function () {
              if (isPaid) {
                return "✓";
              } else {
                return function () {
                  if (payment.status === "Partiel") {
                    return "!";
                  } else {
                    return "×";
                  }
                }();
              }
            }();
            var message = function () {
              if (isPaid) {
                return "".concat(payment.tenant, " a payé ").concat(formatMoney(payment.amount));
              } else {
                return "".concat(payment.tenant, " doit encore ").concat(formatMoney(payment.dueAmount));
              }
            }();
            return "<article class=\"dashboard-notification dashboard-notification--".concat(type, "\"><span class=\"dashboard-notification__icon\" aria-hidden=\"true\">").concat(icon, "</span><div><strong>").concat(message, "</strong><p>").concat(function () {
              if (isPaid) {
                return "Loyer reçu";
              } else {
                return "Solde restant";
              }
            }(), " · Aujourd’hui</p></div><span class=\"dashboard-notification__dot\" aria-hidden=\"true\"></span></article>");
          }();
          _result12.push(_callbackResult12);
        }
        return _result12;
      }().join(""), "\n          <article class=\"dashboard-notification dashboard-notification--reminder\"><span class=\"dashboard-notification__icon\" aria-hidden=\"true\">i</span><div><strong>Vérifiez les paiements du mois</strong><p>Rappel de gestion · Ce mois-ci</p></div><span class=\"dashboard-notification__dot\" aria-hidden=\"true\"></span></article>\n        </div>\n      ")
    },
    ajouter: {
      eyebrow: "ACCÈS RAPIDE",
      title: "Que souhaitez-vous ajouter ?",
      html: "\n        <div class=\"dashboard-quick-actions\">\n          <button type=\"button\" class=\"dashboard-quick-action\" data-add-kind=\"locataire\"><span class=\"dashboard-quick-action__icon\">♙</span><span><strong>Un locataire</strong><small>Créer ou gérer un dossier</small></span><span class=\"dashboard-quick-action__arrow\" aria-hidden=\"true\">↗</span></button>\n          <button type=\"button\" class=\"dashboard-quick-action\" data-add-kind=\"bien\"><span class=\"dashboard-quick-action__icon\">⌂</span><span><strong>Un bien immobilier</strong><small>Ajouter une résidence à votre espace</small></span><span class=\"dashboard-quick-action__arrow\" aria-hidden=\"true\">↗</span></button>\n        </div>\n      "
    }
  };
  var bienValide = function (bien) {
    return bien && (bien.id === undefined || typeof bien.id === "string") && typeof bien.name === "string" && typeof bien.type === "string" && typeof bien.commune === "string" && typeof bien.quartier === "string" && Number.isSafeInteger(bien.capacity) && bien.capacity > 0 && typeof bien.address === "string" && (bien.monthlyRent === undefined || Number.isFinite(bien.monthlyRent) && bien.monthlyRent > 0) && (bien.rentDueDay === undefined || Number.isSafeInteger(bien.rentDueDay) && bien.rentDueDay >= 1 && bien.rentDueDay <= 28);
  };
  var locataireValide = function (locataire) {
    return locataire && typeof locataire.id === "string" && typeof locataire.matricule === "string" && typeof locataire.status === "string" && typeof locataire.contractNumber === "string" && typeof locataire.fullName === "string" && typeof locataire.phone === "string" && typeof locataire.profession === "string" && typeof locataire.depositCurrency === "string" && Number.isFinite(locataire.cautionClosed) && locataire.cautionClosed >= 0;
  };
  function getSavedTenants() {
    var savedEntries = localStorage.getItem("tenants");
    var allEntries = [];
    if (savedEntries) allEntries = JSON.parse(savedEntries);
    if (!Array.isArray(allEntries)) allEntries = [];
    var entries = [];
    for (var tenantIndex = 0; tenantIndex < allEntries.length; tenantIndex += 1) {
      var existingTenant = allEntries[tenantIndex];
      if (locataireValide(existingTenant) &&
          existingTenant.id.indexOf("local-") === 0) {
        entries.push(existingTenant);
      }
    }
    return entries;
  }
  function getNextTenantContractNumber() {
    var savedEntries = getSavedTenants();
    var lastNumber = 3;
    for (var i = 0; i < savedEntries.length; i += 1) {
      var match = /^CTR-(\d+)$/.exec(savedEntries[i].contractNumber);
      if (match && Number(match[1]) > lastNumber) lastNumber = Number(match[1]);
    }
    return "CTR-" + String(lastNumber + 1).padStart(3, "0");
  }
  function setView(view) {
    eyebrow.textContent = view.eyebrow;
    title.textContent = view.title;
    content.innerHTML = view.html;
    if (view.title === "Notifications") {
      renderNotifications(content.querySelector(".dashboard-notification-list"), 30, true);
    }
  }
  function openDashboardDialog(viewName) {
    if (viewName === "occupation") {
      var currentResidenceCount = getResidenceCount();
      views.occupation.html = views.occupation.html.replace(
        /(<span>Résidences suivies<\/span><strong>)[^<]+/,
        "$1" + currentResidenceCount
      );
    }
    setView(views[viewName]);
    dialog.classList.remove("is-closing");
    if (!dialog.open) dialog.showModal();
  }
  function openAddForm() {
    setView({
      eyebrow: "NOUVEAU BIEN",
      title: "Ajouter un bien immobilier",
      html: "\n        <form class=\"dashboard-form\" data-dashboard-form=\"bien\">\n          <label>Nom du bien<input name=\"name\" type=\"text\" maxlength=\"80\" placeholder=\"Ex. Résidence Les Palmiers\" required /></label>\n          <div class=\"dashboard-form__row\">\n            <label>Type<select name=\"type\" required><option value=\"Résidence\">Résidence</option><option value=\"Immeuble\">Immeuble</option><option value=\"Maison\">Maison</option><option value=\"Autre\">Autre</option></select></label>\n            <label>Nombre de logements<input name=\"capacity\" type=\"number\" min=\"1\" step=\"1\" placeholder=\"Ex. 6\" required /></label>\n          </div>\n          <div class=\"dashboard-form__row\">\n            <label>Commune<input name=\"commune\" type=\"text\" maxlength=\"60\" placeholder=\"Ex. Limete\" required /></label>\n            <label>Quartier<input name=\"quartier\" type=\"text\" maxlength=\"60\" placeholder=\"Ex. Résidentiel\" required /></label>\n          </div>\n                <label>Loyer mensuel par logement (USD)<input name=\"monthlyRent\" type=\"number\" min=\"0.01\" step=\"0.01\" placeholder=\"Ex. 350\" required /></label>\n          <label>Jour d'échéance du loyer chaque mois<input name=\"rentDueDay\" type=\"number\" min=\"1\" max=\"28\" step=\"1\" value=\"5\" required /></label>\n          <label>Adresse complète<input name=\"address\" type=\"text\" maxlength=\"160\" placeholder=\"Rue, numéro, repère…\" required /></label>\n          <p class=\"dashboard-form__error\" data-form-error role=\"alert\" hidden></p>\n          <div class=\"dashboard-form__actions\"><button type=\"button\" class=\"dashboard-text-button\" data-add-back>Retour</button><button type=\"submit\" class=\"dashboard-submit-button\">Enregistrer le bien <span aria-hidden=\"true\">→</span></button></div>\n        </form>\n      "
    });
    if (!dialog.open) dialog.showModal();
    var firstInput = content.querySelector("input");
    if (firstInput) firstInput.focus();
  }
  function openTenantForm() {
    var contractNumber;
    contractNumber = getNextTenantContractNumber();
    setView({
      eyebrow: "NOUVEAU DOSSIER",
      title: "Ajouter un locataire",
      html: "\n        <form class=\"dashboard-form\" data-dashboard-form=\"locataire\">\n          <div class=\"dashboard-form__row\">\n            <label>Matricule<input name=\"matricule\" type=\"text\" maxlength=\"40\" autocomplete=\"off\" placeholder=\"Ex. LOC-2026-004\" required /></label>\n            <label>Téléphone<input name=\"phone\" type=\"tel\" autocomplete=\"tel\" placeholder=\"Ex. +243 812 345 678\" required /></label>\n          </div>\n          <div class=\"dashboard-form__row\">\n            <label>Nom<input name=\"lastName\" type=\"text\" maxlength=\"60\" autocomplete=\"family-name\" required /></label>\n            <label>Postnom<input name=\"middleName\" type=\"text\" maxlength=\"60\" required /></label>\n          </div>\n          <div class=\"dashboard-form__row\">\n            <label>Prénom<input name=\"firstName\" type=\"text\" maxlength=\"60\" autocomplete=\"given-name\" required /></label>\n            <label>Profession<input name=\"profession\" type=\"text\" maxlength=\"80\" required /></label>\n          </div>\n          <label>Montant de la garantie versée\n            <span class=\"dashboard-deposit-row\">\n              <input name=\"deposit\" type=\"number\" min=\"0\" step=\"0.01\" placeholder=\"Ex. 800\" required />\n              <select name=\"currency\" aria-label=\"Devise de la garantie\">\n                <option value=\"USD\">USD</option>\n                <option value=\"USD\">USD ($)</option>\n              </select>\n            </span>\n          </label>\n                                  <p class=\"dashboard-form__contract\">Nouveau contrat à compléter : <strong>".concat(contractNumber, "</strong></p>\n          <p class=\"dashboard-form__error\" data-form-error role=\"alert\" hidden></p>\n          <div class=\"dashboard-form__actions\">\n            <button type=\"button\" class=\"dashboard-text-button\" data-add-back>Retour</button>\n            <button type=\"submit\" class=\"dashboard-submit-button\">Ajouter le locataire <span aria-hidden=\"true\">→</span></button>\n          </div>\n        </form>\n      ")
    });
    if (!dialog.open) dialog.showModal();
    var firstInput = content.querySelector("input");
    if (firstInput) firstInput.focus();
  }
  function showSuccess() {
    eyebrow.textContent = "ENREGISTREMENT TERMINÉ";
    title.textContent = "Bien immobilier ajouté";
    content.innerHTML = "\n      <div class=\"dashboard-success\">\n        <span class=\"dashboard-success__icon\" aria-hidden=\"true\">✓</span>\n        <p>Le bien est enregistré et pourra être retrouvé dans votre espace Résidences.</p>\n        <div class=\"dashboard-form__actions\">\n          <button type=\"button\" class=\"dashboard-text-button\" data-close-dashboard>Fermer</button>\n          <a class=\"dashboard-submit-button\" href=\"residences.html\">Voir les résidences <span aria-hidden=\"true\">↗</span></a>\n        </div>\n      </div>\n    ";
  }
  function showTenantSuccess() {
    eyebrow.textContent = "ENREGISTREMENT TERMINÉ";
    title.textContent = "Locataire ajouté";
    content.innerHTML = "\n      <div class=\"dashboard-success\">\n        <span class=\"dashboard-success__icon\" aria-hidden=\"true\">✓</span>\n        <p>Le dossier du locataire a été enregistré. Vous pouvez le retrouver dans la page Locataire.</p>\n        <div class=\"dashboard-form__actions\">\n          <button type=\"button\" class=\"dashboard-text-button\" data-close-dashboard>Fermer</button>\n          <a class=\"dashboard-submit-button\" href=\"locataire.html\">Voir les locataires <span aria-hidden=\"true\">↗</span></a>\n        </div>\n      </div>\n    ";
  }
  function saveEntry(key, entry) {
    // Lit la liste déjà enregistrée.
    var savedEntries = localStorage.getItem(key);
    var entries = [];
    if (savedEntries) entries = JSON.parse(savedEntries);
    if (!Array.isArray(entries)) entries = [];
    // Ajoute la nouvelle donnée puis sauvegarde toute la liste.
    entries.push(entry);
    localStorage.setItem(key, JSON.stringify(entries));
  }
  document.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) return;
    var dialogTrigger = event.target.closest("[data-dashboard-dialog]");
    if (dialogTrigger) {
      event.preventDefault();
      openDashboardDialog(dialogTrigger.dataset.dashboardDialog);
      return;
    }
    var addTrigger = event.target.closest("[data-add-kind]");
    if (addTrigger) {
      event.preventDefault();
      var kind = addTrigger.dataset.addKind;
      if (kind === "locataire") {
        window.location.href = "locataire.html";
      } else if (kind === "bien") {
        openAddForm();
      }
      return;
    }
    if (event.target.closest("[data-add-back]")) {
      setView(views.ajouter);
      return;
    }
    if (event.target.closest("[data-close-dashboard]")) {
      dialog.classList.add("is-closing");
    }
  });
  content.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-dashboard-form]")) return;
    event.preventDefault();
    var formData = new FormData(form);
    var field = function (name) {
      return String(formData.get(name) || "").trim();
    };
    var error = form.querySelector("[data-form-error]");
    if (form.dataset.dashboardForm === "locataire") {
      var matricule = field("matricule");
      var lastName = field("lastName");
      var middleName = field("middleName");
      var firstName = field("firstName");
      var phone = field("phone");
      var profession = field("profession");
      var deposit = Number(formData.get("deposit"));
      var currency = field("currency");
      var matriculeInput = form.elements.namedItem("matricule");
      var _savedTenants = getSavedTenants();
      var isDuplicate = false;
      for (var savedTenantIndex = 0; savedTenantIndex < _savedTenants.length; savedTenantIndex += 1) {
        var savedTenant = _savedTenants[savedTenantIndex];
        if (savedTenant.matricule.trim().toLocaleLowerCase("fr") === matricule.toLocaleLowerCase("fr")) {
          isDuplicate = true;
          break;
        }
      }
      var matriculeError = "";
      if (isDuplicate) matriculeError = "Ce matricule est déjà attribué à un locataire.";
      matriculeInput.setCustomValidity(matriculeError);
      if (!form.reportValidity()) return;
      var contractNumber = getNextTenantContractNumber();
      var fullName = lastName + " " + middleName + " " + firstName;
      var newTenant = {
        id: "local-" + Date.now(),
        matricule,
        status: "active",
        contractNumber,
        contract: {
          number: contractNumber,
          status: "Nouveau"
        },
        initials: (lastName.charAt(0) + firstName.charAt(0)).toLocaleUpperCase("fr"),
        shortName: lastName.toLocaleUpperCase("fr"),
        fullName,
        profession,
        residenceClosed: profession + " • Contrat " + contractNumber,
        residenceOpen: "Résidence non renseignée",
        rentSummary: "Contrat " + contractNumber + " — loyer à définir",
        phone,
        emergency: "Profession : " + profession,
        cautionClosed: deposit,
        cautionOpen: deposit.toLocaleString("fr-FR") + " " + currency,
        depositCurrency: currency,
        idDoc: "Matricule " + matricule,
        idDocSheet: "Matricule " + matricule,
        incident: "Aucun signalement"
      };
      if (!locataireValide(newTenant)) {
        error.textContent = "Les informations du locataire sont invalides.";
        return;
      }
      saveEntry("tenants", newTenant);
      // Lit les notifications, ajoute l'action puis sauvegarde la liste.
      var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
      notifications.unshift({
        type: "success",
        title: "Nouveau locataire : " + fullName,
        detail: "Dossier ajouté à Propify.",
        date: new Date().toISOString()
      });
      localStorage.setItem("notifications", JSON.stringify(notifications));
      tenants.push(newTenant);
      syncDashboard();
      showTenantSuccess();
      return;
    }
    var bien = {
      id: "bien-" + Date.now(),
      name: field("name"),
      type: field("type"),
      commune: field("commune"),
      quartier: field("quartier"),
      capacity: Number(formData.get("capacity")),
      address: field("address"),
      monthlyRent: Number(formData.get("monthlyRent")),
      rentDueDay: Number(formData.get("rentDueDay")),
      currency: "USD"
    };
    if (!bienValide(bien)) {
      error.textContent = "Les informations du bien immobilier sont invalides.";
      return;
    }
    saveEntry("biens", bien);
    // Ajoute une notification pour le nouveau bien.
    var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    notifications.unshift({
      type: "success",
      title: "Nouveau bien ajouté : " + bien.name,
      detail: "Loyer attendu chaque mois le " + bien.rentDueDay + " · " +
        formatMoney(bien.monthlyRent) + " par logement",
      date: new Date().toISOString()
    });
    localStorage.setItem("notifications", JSON.stringify(notifications));
    syncDashboard();
    residenceCount = getResidenceCount();
    showSuccess();
  });
  content.addEventListener("input", function (event) {
    if (event.target instanceof HTMLInputElement && event.target.name === "matricule") {
      event.target.setCustomValidity("");
    }
  });
  closeButton.addEventListener("click", function () {
    return dialog.classList.add("is-closing");
  });
  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    dialog.classList.add("is-closing");
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && dialog.open) {
      event.preventDefault();
      dialog.classList.add("is-closing");
    }
  });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.classList.add("is-closing");
  });
  dialog.addEventListener("animationend", function (event) {
    if (event.target === dialog && event.animationName === "dashboard-dialog-out") {
      dialog.close();
      dialog.classList.remove("is-closing");
    }
  });
})();
