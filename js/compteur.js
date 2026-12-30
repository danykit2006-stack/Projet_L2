// Gère les factures d'eau et d'électricité enregistrées sur cette page.
// Ce fichier utilise des fonctions simples, des boucles et des if.
(function () {
  // Lit les anciennes factures.
  var oldInvoices = localStorage.getItem("compteur_page_invoices");

  // Lit les factures enregistrées avec la nouvelle clé.
  var savedInvoices = localStorage.getItem("invoices");
  var parsedInvoices;

  if (savedInvoices) {
    parsedInvoices = JSON.parse(savedInvoices);
  } else if (oldInvoices) {
    parsedInvoices = JSON.parse(oldInvoices);
  } else {
    parsedInvoices = [];
  }

  // Si aucune facture n'est enregistrée, crée une liste vide.
  if (!savedInvoices) {
    localStorage.setItem("invoices", JSON.stringify(parsedInvoices));
  }

  var invoices = parsedInvoices;
  var activeProvider = "SNEL";
  var toastTimer;

  var rows = document.getElementById("invoiceRows");
  var search = document.getElementById("invoiceSearch");
  var dialog = document.getElementById("invoiceDialog");
  var form = document.getElementById("invoiceForm");
  var providerSelect = document.getElementById("invoiceProvider");
  var tenantSelect = document.getElementById("invoiceTenant");
  var residenceSelect = document.getElementById("invoiceResidence");
  var periodInput = document.getElementById("invoicePeriod");
  var amountInput = document.getElementById("invoiceAmount");
  var dueDateInput = document.getElementById("invoiceDueDate");
  var statusSelect = document.getElementById("invoiceStatus");
  var errorMessage = document.getElementById("invoiceError");
  var toast = document.getElementById("compteurToast");
  var invoiceTenants = [];
  var invoiceProperties = [];
  var editingInvoiceId = null;
  window.addEventListener("storage", function (event) {
    if (event.key === "invoices" || event.key === "tenants" ||
        event.key === "biens" || event.key === "residences") {
      window.location.reload();
    }
  });

  // Ajoute un logement une seule fois dans les choix du formulaire.
  function addInvoiceProperty(id, label) {
    if (!label) return;
    for (var i = 0; i < invoiceProperties.length; i += 1) {
      if (invoiceProperties[i].label === label) return;
    }
    invoiceProperties.push({
      id: id || "property-" + label,
      label: label
    });
  }

  // Charge les locataires actifs et leurs logements pour le formulaire.
  function loadInvoiceOptions() {
    invoiceTenants = [];
    invoiceProperties = [];

    var savedTenantsText = localStorage.getItem("tenants");
    var savedTenants = [];
    if (savedTenantsText) savedTenants = JSON.parse(savedTenantsText);
    if (Array.isArray(savedTenants)) {
      for (var i = 0; i < savedTenants.length; i += 1) {
        var tenant = savedTenants[i];
        if (!tenant || tenant.status === "inactive") continue;
        var tenantName = tenant.fullName || tenant.name;
        if (typeof tenantName !== "string" || !tenantName.trim()) continue;
        var tenantId = tenant.id;
        if (tenantId === undefined || tenantId === null || !String(tenantId).trim()) tenantId = tenantName;
        invoiceTenants.push({
          id: String(tenantId),
          name: tenantName.trim(),
          residence: tenant.residenceOpen || "",
          residenceId: tenant.residencePropertyId || ""
        });
      }
    }

    if (invoiceTenants.length === 0) {
      for (var paymentIndex = 0; paymentIndex < invoices.length; paymentIndex += 1) {
        var paymentTenant = invoices[paymentIndex].tenant;
        if (!paymentTenant) continue;
        var tenantExists = false;
        for (var tenantIndex = 0; tenantIndex < invoiceTenants.length; tenantIndex += 1) {
          if (invoiceTenants[tenantIndex].name === paymentTenant) tenantExists = true;
        }
        if (!tenantExists) {
          invoiceTenants.push({
            id: invoices[paymentIndex].tenantId || paymentTenant,
            name: paymentTenant,
            residence: ""
          });
        }
      }
    }

    for (var assignedIndex = 0; assignedIndex < invoiceTenants.length; assignedIndex += 1) {
      if (invoiceTenants[assignedIndex].residence &&
          invoiceTenants[assignedIndex].residence !== "Résidence non renseignée") {
        addInvoiceProperty(
          invoiceTenants[assignedIndex].residenceId,
          invoiceTenants[assignedIndex].residence
        );
      }
    }

    tenantSelect.innerHTML = '<option value="">Choisir un locataire existant</option>';
    residenceSelect.innerHTML = '<option value="">Choisir une résidence existante</option>';
    for (var tenantOptionIndex = 0; tenantOptionIndex < invoiceTenants.length; tenantOptionIndex += 1) {
      var tenantOption = document.createElement("option");
      tenantOption.value = invoiceTenants[tenantOptionIndex].id;
      tenantOption.textContent = invoiceTenants[tenantOptionIndex].name;
      tenantSelect.appendChild(tenantOption);
    }
    for (var propertyOptionIndex = 0; propertyOptionIndex < invoiceProperties.length; propertyOptionIndex += 1) {
      var propertyOption = document.createElement("option");
      propertyOption.value = invoiceProperties[propertyOptionIndex].label;
      propertyOption.textContent = invoiceProperties[propertyOptionIndex].label;
      residenceSelect.appendChild(propertyOption);
    }
  }

  // Affiche seulement le logement associé au locataire sélectionné.
  function selectTenantResidence() {
    var tenantId = tenantSelect.value;
    residenceSelect.innerHTML = '<option value="">Choisir un locataire d’abord</option>';
    residenceSelect.disabled = true;
    for (var i = 0; i < invoiceTenants.length; i += 1) {
      if (invoiceTenants[i].id === tenantId && invoiceTenants[i].residence) {
        for (var propertyIndex = 0; propertyIndex < invoiceProperties.length; propertyIndex += 1) {
          if (invoiceProperties[propertyIndex].label === invoiceTenants[i].residence) {
            residenceSelect.innerHTML = "";
            var option = document.createElement("option");
            option.value = invoiceTenants[i].residence;
            option.textContent = invoiceTenants[i].residence;
            residenceSelect.appendChild(option);
            residenceSelect.value = invoiceTenants[i].residence;
            residenceSelect.disabled = false;
            errorMessage.textContent = "";
            return;
          }
        }
      }
    }
    residenceSelect.innerHTML = '<option value="">Aucun logement attribué</option>';
    errorMessage.textContent = "Attribuez d’abord un logement à ce locataire dans la page Locataires.";
  }

  // Affiche un montant simple.
  function formatMoney(amount) {
    return amount.toLocaleString("fr-FR") + " $";
  }

  // Affiche une période comme "décembre 2026".
  function formatPeriod(value) {
    var parts = value.split("-");
    var year = parts[0];
    var monthNumber = parseInt(parts[1], 10);
    var monthNames = [
      "janvier", "février", "mars", "avril", "mai", "juin",
      "juillet", "août", "septembre", "octobre", "novembre", "décembre"
    ];
    return monthNames[monthNumber - 1] + " " + year;
  }

  // Formate une date enregistrée au format année-mois-jour.
  function formatDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return value || "—";
    var parts = value.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  // Sauvegarde toutes les factures.
  function saveInvoices() {
    localStorage.setItem("invoices", JSON.stringify(invoices));
  }

  // Crée une cellule de tableau.
  function createCell(text) {
    var cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  }

  // Affiche les factures du service choisi.
  function renderInvoices() {
    var query = search.value.trim().toLowerCase();
    var visibleInvoices = [];
    var i;

    // Garde seulement les factures du service actif.
    for (i = 0; i < invoices.length; i = i + 1) {
      var invoice = invoices[i];
      if (invoice.provider === activeProvider) {
        var text = invoice.provider + " " + invoice.residence + " " +
          (invoice.tenant || "") + " " + invoice.period + " " + invoice.status +
          " " + (invoice.dueDate || "");

        if (text.toLowerCase().indexOf(query) !== -1) {
          visibleInvoices.push(invoice);
        }
      }
    }

    // Classe les factures de la plus récente à la plus ancienne.
    for (i = 0; i < visibleInvoices.length - 1; i = i + 1) {
      var j;
      for (j = i + 1; j < visibleInvoices.length; j = j + 1) {
        if (visibleInvoices[j].period > visibleInvoices[i].period) {
          var temp = visibleInvoices[i];
          visibleInvoices[i] = visibleInvoices[j];
          visibleInvoices[j] = temp;
        }
      }
    }

    rows.innerHTML = "";

    for (i = 0; i < visibleInvoices.length; i = i + 1) {
      var visibleInvoice = visibleInvoices[i];
      var row = document.createElement("tr");

      row.append(
        createCell(visibleInvoice.provider),
        createCell(formatPeriod(visibleInvoice.period)),
        createCell(visibleInvoice.residence),
        createCell(visibleInvoice.tenant || "—"),
        createCell(formatMoney(visibleInvoice.amount)),
        createCell(formatDate(visibleInvoice.dueDate))
      );

      var statusCell = document.createElement("td");
      var statusButton = document.createElement("button");
      statusButton.type = "button";
      statusButton.className = "facture-statut facture-statut--" + visibleInvoice.status;

      if (visibleInvoice.status === "paid") {
        statusButton.textContent = "Payée";
        statusButton.setAttribute("aria-pressed", "true");
        statusButton.setAttribute(
          "aria-label",
          "Marquer la facture " + visibleInvoice.provider + " " +
          formatPeriod(visibleInvoice.period) + " comme à payer"
        );
      } else {
        statusButton.textContent = "À payer";
        statusButton.setAttribute("aria-pressed", "false");
        statusButton.setAttribute(
          "aria-label",
          "Marquer la facture " + visibleInvoice.provider + " " +
          formatPeriod(visibleInvoice.period) + " comme payée"
        );
      }

      statusButton.addEventListener("click", function () {
        var invoice = this.invoiceData;
        var notificationType = "success";
        var notificationTitle = "";
        var notificationDetail = "";
        if (invoice.status === "paid") {
          invoice.status = "unpaid";
          notificationType = "reminder";
          notificationTitle = "Facture remise à payer : " + invoice.provider;
          notificationDetail = invoice.residence + " · échéance " +
            (invoice.dueDate || "à préciser");
        } else {
          invoice.status = "paid";
          notificationTitle = "Facture réglée : " + invoice.provider;
          notificationDetail = invoice.residence + " · " + formatMoney(invoice.amount);
        }
        var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
        notifications.unshift({
          type: notificationType,
          title: notificationTitle,
          detail: notificationDetail,
          date: new Date().toISOString()
        });
        localStorage.setItem("notifications", JSON.stringify(notifications));
        saveInvoices();
        renderInvoices();
        renderSummary();
      });
      statusButton.invoiceData = visibleInvoice;

      statusCell.append(statusButton);
      var actionsCell = document.createElement("td");
      var editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Modifier";
      editButton.dataset.editInvoice = String(visibleInvoice.id);
      var deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Supprimer";
      deleteButton.dataset.deleteInvoice = String(visibleInvoice.id);
      actionsCell.append(editButton, deleteButton);
      row.append(statusCell);
      row.append(actionsCell);
      rows.append(row);
    }

    var hasInvoicesForProvider = false;
    for (i = 0; i < invoices.length; i = i + 1) {
      if (invoices[i].provider === activeProvider) {
        hasInvoicesForProvider = true;
      }
    }

    var emptyMessage = document.getElementById("emptyInvoices");

    if (query) {
      emptyMessage.textContent = "Aucune facture ne correspond à cette recherche.";
    } else if (hasInvoicesForProvider) {
      emptyMessage.textContent = "Aucune facture pour ce service.";
    } else {
      emptyMessage.textContent =
        "Aucune facture " + activeProvider +
        " enregistrée. Ajoutez votre première charge.";
    }

    if (visibleInvoices.length > 0) {
      emptyMessage.hidden = true;
    } else {
      emptyMessage.hidden = false;
    }
  }

  // Calcule les chiffres du résumé.
  function renderSummary() {
    var totalSnel = 0;
    var totalRegideso = 0;
    var totalAmount = 0;
    var unpaidAmount = 0;
    var paidCount = 0;
    var i;

    for (i = 0; i < invoices.length; i = i + 1) {
      var invoice = invoices[i];

      if (invoice.provider === "SNEL") {
        totalSnel = totalSnel + invoice.amount;
      } else {
        totalRegideso = totalRegideso + invoice.amount;
      }

      totalAmount = totalAmount + invoice.amount;

      if (invoice.status === "unpaid") {
        unpaidAmount = unpaidAmount + invoice.amount;
      } else {
        paidCount = paidCount + 1;
      }
    }

    document.querySelector('[data-total="SNEL"]').textContent = formatMoney(totalSnel);
    document.querySelector('[data-total="REGIDESO"]').textContent = formatMoney(totalRegideso);
    document.getElementById("totalAmount").textContent = formatMoney(totalAmount);
    document.getElementById("unpaidAmount").textContent = formatMoney(unpaidAmount);

    var factureWord = "factures";
    if (paidCount === 1) {
      factureWord = "facture";
    }
    document.getElementById("paidCount").textContent = paidCount + " " + factureWord;
  }

  // Choisit le service affiché.
  function selectProvider(provider) {
    activeProvider = provider;
    var cards = document.querySelectorAll(".service-card");
    var i;

    for (i = 0; i < cards.length; i = i + 1) {
      var card = cards[i];
      var selected = false;

      if (card.dataset.provider === provider) {
        selected = true;
      }

      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    }

    renderInvoices();
  }

  // Affiche un petit message temporaire.
  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  // Ouvre la fenêtre d'ajout.
  function openDialog(invoiceId) {
    errorMessage.textContent = "";
    loadInvoiceOptions();
    form.reset();
    providerSelect.value = activeProvider;
    residenceSelect.innerHTML = '<option value="">Choisir un locataire d’abord</option>';
    residenceSelect.disabled = true;
    if (invoiceTenants.length === 0) {
      errorMessage.textContent = "Ajoutez d’abord un locataire dans la page Locataire.";
    } else if (invoiceProperties.length === 0) {
      errorMessage.textContent = "Ajoutez d’abord une résidence dans la page Résidences.";
    }

    var now = new Date();
    var month = now.getMonth() + 1;
    var monthText = String(month);
    if (month < 10) {
      monthText = "0" + monthText;
    }

    periodInput.value = now.getFullYear() + "-" + monthText;
    var dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    var dueMonth = String(dueDate.getMonth() + 1);
    var dueDay = String(dueDate.getDate());
    if (dueMonth.length < 2) dueMonth = "0" + dueMonth;
    if (dueDay.length < 2) dueDay = "0" + dueDay;
    dueDateInput.value = dueDate.getFullYear() + "-" + dueMonth + "-" + dueDay;
    statusSelect.value = "unpaid";
    editingInvoiceId = null;
    document.getElementById("invoiceDialogTitle").textContent = "Ajouter une facture";
    document.getElementById("saveInvoiceButton").textContent = "Enregistrer la facture";
    if (invoiceId) {
      var invoiceToEdit = null;
      for (var invoiceIndex = 0; invoiceIndex < invoices.length; invoiceIndex += 1) {
        if (String(invoices[invoiceIndex].id) === String(invoiceId)) invoiceToEdit = invoices[invoiceIndex];
      }
      if (invoiceToEdit) {
        editingInvoiceId = invoiceToEdit.id;
        var tenantId = String(invoiceToEdit.tenantId || "");
        var tenantFound = false;
        for (var tenantIndex = 0; tenantIndex < invoiceTenants.length; tenantIndex += 1) {
          if (invoiceTenants[tenantIndex].id === tenantId ||
              (!tenantId && invoiceTenants[tenantIndex].name === invoiceToEdit.tenant)) {
            tenantId = invoiceTenants[tenantIndex].id;
            tenantFound = true;
          }
        }
        if (!tenantFound) {
          tenantId = String(invoiceToEdit.tenantId || "historique-" + invoiceToEdit.id);
          invoiceTenants.push({
            id: tenantId,
            name: invoiceToEdit.tenant || "Locataire supprimé",
            residence: invoiceToEdit.residence,
            residenceId: invoiceToEdit.residenceId || ""
          });
          var archivedTenantOption = document.createElement("option");
          archivedTenantOption.value = tenantId;
          archivedTenantOption.textContent = (invoiceToEdit.tenant || "Locataire supprimé") + " (historique)";
          tenantSelect.appendChild(archivedTenantOption);
          addInvoiceProperty(invoiceToEdit.residenceId, invoiceToEdit.residence);
        }
        tenantSelect.value = tenantId;
        selectTenantResidence();
        if (residenceSelect.value !== invoiceToEdit.residence) {
          var archivedResidenceOption = document.createElement("option");
          archivedResidenceOption.value = invoiceToEdit.residence;
          archivedResidenceOption.textContent = invoiceToEdit.residence;
          residenceSelect.appendChild(archivedResidenceOption);
          residenceSelect.disabled = false;
          residenceSelect.value = invoiceToEdit.residence;
        }
        providerSelect.value = invoiceToEdit.provider;
        periodInput.value = invoiceToEdit.period;
        amountInput.value = invoiceToEdit.amount;
        dueDateInput.value = invoiceToEdit.dueDate || "";
        statusSelect.value = invoiceToEdit.status;
        document.getElementById("invoiceDialogTitle").textContent = "Modifier une facture";
        document.getElementById("saveInvoiceButton").textContent = "Enregistrer les modifications";
      }
    }
    dialog.showModal();
  }

  // Ferme la fenêtre d'ajout.
  function closeDialog() {
    if (dialog.open) {
      dialog.close();
    }
    errorMessage.textContent = "";
  }

  var cards = document.querySelectorAll(".service-card");
  var i;
  for (i = 0; i < cards.length; i = i + 1) {
    cards[i].addEventListener("click", function () {
      selectProvider(this.dataset.provider);
    });
  }

  tenantSelect.addEventListener("change", function () {
    selectTenantResidence();
  });

  search.addEventListener("input", function () {
    renderInvoices();
  });

  document.getElementById("openInvoiceDialog").addEventListener("click", function () {
    openDialog();
  });
  document.getElementById("openInvoiceDialogAside").addEventListener("click", function () {
    openDialog();
  });
  document.getElementById("closeInvoiceDialog").addEventListener("click", function () {
    closeDialog();
  });
  document.getElementById("cancelInvoiceDialog").addEventListener("click", function () {
    closeDialog();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      closeDialog();
    }
  });
  rows.addEventListener("click", function (event) {
    var editButton = event.target.closest("[data-edit-invoice]");
    if (editButton) {
      openDialog(editButton.dataset.editInvoice);
      return;
    }
    var deleteButton = event.target.closest("[data-delete-invoice]");
    if (deleteButton) {
      if (!window.confirm("Supprimer définitivement cette facture ?")) return;
      for (var invoiceIndex = invoices.length - 1; invoiceIndex >= 0; invoiceIndex -= 1) {
        if (String(invoices[invoiceIndex].id) === String(deleteButton.dataset.deleteInvoice)) {
          invoices.splice(invoiceIndex, 1);
        }
      }
      saveInvoices();
      renderInvoices();
      renderSummary();
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var amount = Number(amountInput.value);
    if (!tenantSelect.value || !residenceSelect.value) {
      errorMessage.textContent = "Choisissez un locataire avec un logement attribué.";
      tenantSelect.focus();
      return;
    }
    if (!isFinite(amount) || amount <= 0) {
      errorMessage.textContent = "Saisissez un montant de facture valide.";
      amountInput.focus();
      return;
    }

    var newInvoice = {
      id: editingInvoiceId || "invoice-" + Date.now(),
      provider: providerSelect.value,
      tenantId: tenantSelect.value,
      tenant: "",
      residenceId: "",
      residence: residenceSelect.value,
      period: periodInput.value,
      dueDate: dueDateInput.value,
      amount: amount,
      status: statusSelect.value
    };
    for (var tenantIndex = 0; tenantIndex < invoiceTenants.length; tenantIndex += 1) {
      if (invoiceTenants[tenantIndex].id === newInvoice.tenantId) {
        newInvoice.tenant = invoiceTenants[tenantIndex].name;
      }
    }
    for (var propertyIndex = 0; propertyIndex < invoiceProperties.length; propertyIndex += 1) {
      if (invoiceProperties[propertyIndex].label === newInvoice.residence) {
        newInvoice.residenceId = invoiceProperties[propertyIndex].id;
      }
    }

    if (editingInvoiceId) {
      for (var updateIndex = 0; updateIndex < invoices.length; updateIndex += 1) {
        if (String(invoices[updateIndex].id) === String(editingInvoiceId)) {
          if (!invoices[updateIndex].tenantId) newInvoice.tenantId = "";
          if (!invoices[updateIndex].tenantId) newInvoice.residenceId = "";
          invoices[updateIndex] = newInvoice;
        }
      }
    } else {
      invoices.push(newInvoice);
    }
    saveInvoices();
    var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    if (newInvoice.status === "paid") {
      notifications.unshift({
        type: "success",
        title: "Facture " + newInvoice.provider + " réglée",
        detail: newInvoice.residence + " · " + formatMoney(newInvoice.amount),
        date: new Date().toISOString()
      });
    } else {
      notifications.unshift({
        type: "reminder",
        title: "Nouvelle facture " + newInvoice.provider,
        detail: newInvoice.residence + " · paiement avant le " + newInvoice.dueDate,
        date: new Date().toISOString()
      });
    }
    localStorage.setItem("notifications", JSON.stringify(notifications));
    closeDialog();
    selectProvider(providerSelect.value);
    renderSummary();
    if (editingInvoiceId) showToast("Facture modifiée.");
    else showToast("Facture " + providerSelect.value + " enregistrée.");
    editingInvoiceId = null;
  });

  selectProvider(activeProvider);
  renderSummary();
})();
