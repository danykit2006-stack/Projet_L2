// Met à jour les chiffres du tableau de bord et gère ses fenêtres détaillées.
var dialog = document.getElementById("dashboardDialog");
var dialogEyebrow = document.getElementById("dashboardDialogEyebrow");
var dialogTitle = document.getElementById("dashboardDialogTitle");
var dialogContent = document.getElementById("dashboardDialogContent");
var closeButton = document.getElementById("dashboardDialogClose");

var notifications = readNotifications();

// Lit une liste enregistrée dans le navigateur.
function readList(key) {
  var savedData = localStorage.getItem(key);
  if (!savedData) return [];

  var data = JSON.parse(savedData);
  if (data instanceof Array) return data;
  return [];
}

// Garde seulement les notifications qui ont un titre à afficher.
function readNotifications() {
  var savedNotifications = readList("notifications");
  var validNotifications = [];

  for (var i = 0; i < savedNotifications.length; i += 1) {
    if (savedNotifications[i] && typeof savedNotifications[i].title === "string") {
      validNotifications.push(savedNotifications[i]);
    }
  }
  return validNotifications;
}

// Prépare l'année et le mois actuels au format utilisé dans les paiements.
function getCurrentMonth() {
  var now = new Date();
  var month = String(now.getMonth() + 1);
  if (month.length < 2) month = "0" + month;
  return now.getFullYear() + "-" + month;
}

// Vérifie si un paiement appartient au mois affiché.
function isCurrentMonth(payment, monthValue) {
  if (payment.monthValue) return payment.monthValue === monthValue;

  var monthNames = [
    "Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin",
    "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."
  ];
  var parts = monthValue.split("-");
  var monthNumber = Number(parts[1]);
  var expectedMonth = monthNames[monthNumber - 1] + " " + parts[0];
  var paymentMonth = String(payment.month || "").trim().toLowerCase();
  return paymentMonth === expectedMonth.toLowerCase();
}

function getTenantName(tenant) {
  return String(tenant.fullName || tenant.name || "").trim();
}

function paymentBelongsToTenant(payment, tenant) {
  if (payment.tenantId !== undefined && payment.tenantId !== null &&
      tenant.id !== undefined && tenant.id !== null) {
    return String(payment.tenantId) === String(tenant.id);
  }

  return String(payment.tenant || "").trim().toLowerCase() ===
    getTenantName(tenant).toLowerCase();
}

// Calcule les résidences, locataires et loyers à partir des données enregistrées.
function getDashboardData() {
  var residences = readList("residences");
  var residenceKeys = [];
  var tenants = [];
  var allTenants = readList("tenants");
  var allPayments = readList("payments");
  var payments = [];
  var monthValue = getCurrentMonth();
  var rentRows = [];
  var expectedRent = 0;
  var receivedRent = 0;
  var paidTenantCount = 0;
  var lateTenantCount = 0;
  var i;
  var j;

  for (i = 0; i < residences.length; i += 1) {
    var residence = residences[i];
    if (!residence) continue;

    var residenceKey;
    if (residence.residenceId !== undefined && residence.residenceId !== null) {
      residenceKey = "residence:" + residence.residenceId;
    } else {
      residenceKey = "property:" + String(residence.propertyId || residence.title || i);
    }

    var alreadyCounted = false;
    for (j = 0; j < residenceKeys.length; j += 1) {
      if (residenceKeys[j] === residenceKey) alreadyCounted = true;
    }
    if (!alreadyCounted) residenceKeys.push(residenceKey);
  }

  for (i = 0; i < allTenants.length; i += 1) {
    if (allTenants[i] && allTenants[i].status !== "inactive") {
      tenants.push(allTenants[i]);
    }
  }

  for (i = 0; i < allPayments.length; i += 1) {
    if (allPayments[i] && isCurrentMonth(allPayments[i], monthValue)) {
      payments.push(allPayments[i]);
    }
  }

  for (i = 0; i < tenants.length; i += 1) {
    var tenant = tenants[i];
    var tenantPayments = [];

    for (j = 0; j < payments.length; j += 1) {
      if (paymentBelongsToTenant(payments[j], tenant)) {
        tenantPayments.push(payments[j]);
      }
    }

    var expectedAmount = Number(tenant.rent);
    if (isNaN(expectedAmount) || !isFinite(expectedAmount) || expectedAmount < 0) {
      expectedAmount = 0;
      for (j = 0; j < tenantPayments.length; j += 1) {
        var savedExpected = Number(tenantPayments[j].expectedAmount);
        if (!isNaN(savedExpected) && isFinite(savedExpected) && savedExpected >= 0) {
          expectedAmount = savedExpected;
          break;
        }
      }
    }

    var paidAmount = 0;
    for (j = 0; j < tenantPayments.length; j += 1) {
      var amount = Number(tenantPayments[j].amount);
      if (!isNaN(amount) && isFinite(amount) && amount > 0) paidAmount += amount;
    }

    var remainingAmount = Math.max(expectedAmount - paidAmount, 0);
    expectedRent += expectedAmount;
    receivedRent += paidAmount;
    if (expectedAmount > 0 && remainingAmount === 0) paidTenantCount += 1;
    else if (expectedAmount > 0) lateTenantCount += 1;

    rentRows.push({
      name: getTenantName(tenant) || "Locataire",
      apartment: tenant.apartment || tenant.residenceOpen || tenant.residenceClosed || "—",
      paid: paidAmount,
      remaining: remainingAmount
    });
  }

  return {
    residenceCount: residenceKeys.length,
    tenantCount: tenants.length,
    expectedRent: expectedRent,
    receivedRent: receivedRent,
    remainingRent: Math.max(expectedRent - receivedRent, 0),
    paidTenantCount: paidTenantCount,
    lateTenantCount: lateTenantCount,
    rentRows: rentRows
  };
}

// Formate un montant pour les cartes et les tableaux du tableau de bord.
function formatMoney(amount) {
  var parts = String(Math.round(amount * 100) / 100).split(".");
  var whole = parts[0];
  var formatted = "";

  for (var i = 0; i < whole.length; i += 1) {
    if (i > 0 && (whole.length - i) % 3 === 0) formatted += " ";
    formatted += whole.charAt(i);
  }

  if (parts.length > 1) formatted += "," + parts[1];
  return formatted + " $";
}

// Crée un élément HTML et lui applique ses textes et sa classe.
function makeElement(tagName, className, text) {
  var element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

// Vide un élément avant d'y afficher son nouveau contenu.
function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

// Ajoute une carte de chiffre dans une fenêtre détaillée.
function addSummaryCard(grid, label, value, unit, modifier) {
  var cardClass = "dashboard-summary-card";
  if (modifier) cardClass += " dashboard-summary-card--" + modifier;
  var card = makeElement("div", cardClass);
  card.appendChild(makeElement("span", "", label));

  var amount = makeElement("strong", "", value);
  if (unit) amount.appendChild(makeElement("small", "", " " + unit));
  card.appendChild(amount);
  grid.appendChild(card);
}

// Ajoute un message explicatif dans une fenêtre détaillée.
function addNote(icon, title, text) {
  var note = makeElement("div", "dashboard-dialog__note");
  note.appendChild(makeElement("span", "dashboard-dialog__note-icon", icon));

  var content = document.createElement("div");
  content.appendChild(makeElement("strong", "", title));
  content.appendChild(makeElement("p", "", text));
  note.appendChild(content);
  dialogContent.appendChild(note);
}

// Affiche les nombres de résidences et de locataires enregistrés.
function showOccupation() {
  var data = getDashboardData();
  var summary = makeElement("div", "dashboard-summary-grid");
  addSummaryCard(summary, "Résidences", String(data.residenceCount), "biens");
  addSummaryCard(summary, "Locataires", String(data.tenantCount), "personnes");
  dialogContent.appendChild(summary);

  var residenceText = data.residenceCount + " résidence";
  if (data.residenceCount !== 1) residenceText += "s";
  var tenantText = data.tenantCount + " locataire";
  if (data.tenantCount !== 1) tenantText += "s";
  addNote("⌂", "Occupation", "Votre tableau de bord suit actuellement " +
    residenceText + " et " + tenantText + ".");
}

// Affiche le total attendu, reçu et restant pour le mois en cours.
function showRentSummary() {
  var data = getDashboardData();
  var summary = makeElement("div", "dashboard-summary-grid");
  addSummaryCard(summary, "Loyers attendus", formatMoney(data.expectedRent), "");
  addSummaryCard(summary, "Total encaissé", formatMoney(data.receivedRent), "", "green");
  addSummaryCard(summary, "Reste à encaisser", formatMoney(data.remainingRent), "", "amber");
  dialogContent.appendChild(summary);

  var paidText = data.paidTenantCount + " locataire";
  if (data.paidTenantCount !== 1) paidText += "s";
  var lateText = data.lateTenantCount + " locataire";
  if (data.lateTenantCount !== 1) lateText += "s";
  addNote("◫", "Situation du mois", paidText + " à jour et " + lateText + " à régulariser.");
}

// Construit le tableau des loyers à partir des locataires et paiements.
function showRentTable() {
  var data = getDashboardData();
  var wrapper = makeElement("div", "dashboard-table-wrap");
  var table = makeElement("table", "dashboard-detail-table");
  var head = document.createElement("thead");
  var headerRow = document.createElement("tr");
  var labels = ["Locataire", "Logement", "Payé", "Reste"];
  var i;

  for (i = 0; i < labels.length; i += 1) {
    var cell = makeElement("th", "", labels[i]);
    cell.setAttribute("scope", "col");
    headerRow.appendChild(cell);
  }
  head.appendChild(headerRow);
  table.appendChild(head);

  var body = document.createElement("tbody");
  for (i = 0; i < data.rentRows.length; i += 1) {
    var row = document.createElement("tr");
    row.appendChild(makeElement("td", "", data.rentRows[i].name));
    row.appendChild(makeElement("td", "", data.rentRows[i].apartment));
    row.appendChild(makeElement("td", "", formatMoney(data.rentRows[i].paid)));
    var remaining = "—";
    if (data.rentRows[i].remaining > 0) remaining = formatMoney(data.rentRows[i].remaining);
    row.appendChild(makeElement("td", "", remaining));
    body.appendChild(row);
  }

  if (data.rentRows.length === 0) {
    var emptyRow = document.createElement("tr");
    var emptyCell = makeElement("td", "", "Aucun locataire enregistré.");
    emptyCell.colSpan = 4;
    emptyRow.appendChild(emptyCell);
    body.appendChild(emptyRow);
  }

  table.appendChild(body);
  wrapper.appendChild(table);
  dialogContent.appendChild(wrapper);
}

// Actualise les chiffres et le tableau visibles sur la page d'accueil.
function updateHomeDashboard() {
  var data = getDashboardData();
  var occupancyCount = document.querySelector(".chiffre-occupation");
  var tenantCount = document.querySelector(".pied-carte-mini span");
  var expectedRent = document.querySelector(".montant-attendu");
  var receivedRent = document.querySelector(".encaisse-bloc--paye .valeur-encaisse");
  var remainingRent = document.querySelector(".encaisse-bloc--impaye .valeur-encaisse");
  var statusItems = document.querySelectorAll(".pied-statuts-loyer .statut-item");

  if (occupancyCount) occupancyCount.textContent = String(data.residenceCount);
  if (tenantCount) {
    tenantCount.textContent = data.tenantCount + " locataire";
    if (data.tenantCount !== 1) tenantCount.textContent += "s";
  }
  if (expectedRent) expectedRent.textContent = formatMoney(data.expectedRent);
  if (receivedRent) receivedRent.textContent = formatMoney(data.receivedRent);
  if (remainingRent) remainingRent.textContent = formatMoney(data.remainingRent);

  if (statusItems.length > 1) {
    clearElement(statusItems[0]);
    statusItems[0].appendChild(document.createTextNode(data.paidTenantCount + " locataire"));
    if (data.paidTenantCount !== 1) statusItems[0].appendChild(document.createTextNode("s"));
    statusItems[0].appendChild(document.createElement("br"));
    statusItems[0].appendChild(document.createTextNode("à jour"));

    clearElement(statusItems[1]);
    statusItems[1].appendChild(document.createTextNode(data.lateTenantCount + " locataire"));
    if (data.lateTenantCount !== 1) statusItems[1].appendChild(document.createTextNode("s"));
    statusItems[1].appendChild(document.createElement("br"));
    statusItems[1].appendChild(document.createTextNode("à régulariser"));
  }

  var table = document.querySelector(".tableau-loyers");
  if (table) {
    clearElement(table);
    var labels = ["Locataire", "Logement", "Payé", "Reste"];
    var header = makeElement("div", "ligne-loyer ligne-loyer--entete");
    var i;

    for (i = 0; i < labels.length; i += 1) {
      header.appendChild(makeElement("span", "", labels[i]));
    }
    table.appendChild(header);

    for (i = 0; i < data.rentRows.length; i += 1) {
      var rentRow = makeElement("div", "ligne-loyer");
      rentRow.appendChild(makeElement("span", "nom-locataire", data.rentRows[i].name));
      rentRow.appendChild(makeElement("span", "", data.rentRows[i].apartment));
      rentRow.appendChild(makeElement("span", "", formatMoney(data.rentRows[i].paid)));
      var dueText = "—";
      if (data.rentRows[i].remaining > 0) dueText = formatMoney(data.rentRows[i].remaining);
      rentRow.appendChild(makeElement("span", "", dueText));
      table.appendChild(rentRow);
    }

    if (data.rentRows.length === 0) {
      table.appendChild(makeElement("p", "", "Aucun locataire enregistré."));
    }
  }
}

// Prépare les raccourcis qui ouvrent les pages d'ajout.
function showQuickActions() {
  var actions = makeElement("div", "dashboard-quick-actions");
  var kinds = ["locataire", "bien"];
  var titles = ["Ajouter un locataire", "Ajouter un bien immobilier"];
  var details = ["Enregistrer un nouveau locataire", "Gérer vos résidences et logements"];
  var destinations = ["locataire.html", "residences.html"];
  var icons = ["+", "⌂"];

  for (var i = 0; i < kinds.length; i += 1) {
    var button = makeElement("button", "dashboard-quick-action");
    button.type = "button";
    button.setAttribute("data-add-kind", kinds[i]);
    button.setAttribute("data-destination", destinations[i]);
    button.appendChild(makeElement("span", "dashboard-quick-action__icon", icons[i]));

    var label = document.createElement("span");
    label.appendChild(makeElement("strong", "", titles[i]));
    label.appendChild(makeElement("small", "", details[i]));
    button.appendChild(label);
    button.appendChild(makeElement("span", "dashboard-quick-action__arrow", "↗"));
    actions.appendChild(button);
  }

  dialogContent.appendChild(actions);
}

// Choisit la couleur et l'icône selon le type de notification.
function getNotificationType(notification) {
  if (notification.type === "success") return "success";
  if (notification.type === "late" || notification.type === "error") return "late";
  return "reminder";
}

function getNotificationIcon(type) {
  if (type === "success") return "✓";
  if (type === "late") return "×";
  return "!";
}

// Construit une ligne de notification avec son bouton de suppression.
function makeNotificationRow(notification, index) {
  var type = getNotificationType(notification);
  var item = makeElement("div", "dashboard-notification dashboard-notification--" + type);
  item.appendChild(makeElement("span", "dashboard-notification__icon", getNotificationIcon(type)));

  var content = document.createElement("div");
  content.appendChild(makeElement("strong", "", notification.title));
  content.appendChild(makeElement("p", "", notification.detail || ""));
  item.appendChild(content);

  if (index !== undefined) {
    var deleteButton = makeElement("button", "dashboard-notification__delete", "Supprimer");
    deleteButton.type = "button";
    deleteButton.setAttribute("data-delete-notification", String(index));
    deleteButton.setAttribute("aria-label", "Supprimer la notification : " + notification.title);
    item.appendChild(deleteButton);
  }
  return item;
}

// Affiche un aperçu des dernières notifications sur le tableau de bord.
function updateNotificationPreview() {
  var preview = document.querySelector(".liste-notifications");
  if (!preview) return;
  clearElement(preview);

  if (notifications.length === 0) {
    var emptyItem = makeElement("div", "alerte-notification");
    emptyItem.appendChild(makeElement("span", "contenu-notification", "Aucune notification."));
    preview.appendChild(emptyItem);
    return;
  }

  for (var i = 0; i < notifications.length && i < 4; i += 1) {
    var type = getNotificationType(notifications[i]);
    var cssType = "rappel";
    if (type === "success") cssType = "succes";
    if (type === "late") cssType = "retard";
    var item = makeElement("div", "alerte-notification alerte-notification--" + cssType);
    var icon = makeElement("span", "pastille-info", getNotificationIcon(type));
    icon.setAttribute("aria-hidden", "true");
    item.appendChild(icon);

    var content = makeElement("div", "contenu-notification");
    content.appendChild(makeElement("span", "texte-notification", notifications[i].title));
    content.appendChild(makeElement("span", "detail-notification", notifications[i].detail || ""));
    item.appendChild(content);
    preview.appendChild(item);
  }
}

// Enregistre la liste modifiée et actualise les deux affichages.
function saveNotifications() {
  localStorage.setItem("notifications", JSON.stringify(notifications));
  updateNotificationPreview();
  if (dialog.open && dialogTitle.textContent === "Notifications") {
    clearElement(dialogContent);
    showNotifications();
  }
}

// Affiche les notifications et les boutons de suppression.
function showNotifications() {
  var clearButton = makeElement("button", "dashboard-notification-clear", "Supprimer toutes les notifications");
  clearButton.type = "button";
  clearButton.disabled = notifications.length === 0;
  clearButton.setAttribute("data-clear-notifications", "");
  dialogContent.appendChild(clearButton);

  if (notifications.length === 0) {
    addNote("i", "Aucune notification", "Les nouvelles activités apparaîtront ici.");
    return;
  }

  var list = makeElement("div", "dashboard-notification-list");
  for (var i = 0; i < notifications.length; i += 1) {
    list.appendChild(makeNotificationRow(notifications[i], i));
  }
  dialogContent.appendChild(list);
}

// Choisit le contenu à afficher selon la fenêtre demandée.
function showDialogContent(key) {
  clearElement(dialogContent);
  if (key === "occupation") showOccupation();
  if (key === "loyer") showRentSummary();
  if (key === "etat-loyer") showRentTable();
  if (key === "ajouter") showQuickActions();
  if (key === "notifications") showNotifications();
}

// Remplit le titre et ouvre la fenêtre correspondant au bouton choisi.
function openDialog(button) {
  var key = button.getAttribute("data-dashboard-dialog");
  var eyebrow = "";
  var title = "";

  if (key === "occupation") {
    eyebrow = "Votre patrimoine";
    title = "Résidences et occupation";
  } else if (key === "loyer") {
    eyebrow = "Ce mois-ci";
    title = "Loyers attendus";
  } else if (key === "etat-loyer") {
    eyebrow = "Suivi des paiements";
    title = "État des loyers";
  } else if (key === "ajouter") {
    eyebrow = "Raccourcis";
    title = "Ajouter un élément";
  } else if (key === "notifications") {
    eyebrow = "Activité récente";
    title = "Notifications";
  } else {
    console.error("Détail du tableau de bord introuvable : " + key);
    return;
  }

  dialogEyebrow.textContent = eyebrow;
  dialogTitle.textContent = title;
  showDialogContent(key);
  if (!dialog.open) dialog.showModal();
}

// Remonte depuis l'élément cliqué jusqu'au bouton qui porte l'attribut demandé.
function findButtonWithAttribute(element, attribute) {
  while (element && element !== document) {
    if (element.getAttribute && element.getAttribute(attribute) !== null) {
      return element;
    }
    element = element.parentNode;
  }
  return null;
}

var dialogButtons = document.querySelectorAll("[data-dashboard-dialog]");
for (var buttonIndex = 0; buttonIndex < dialogButtons.length; buttonIndex += 1) {
  dialogButtons[buttonIndex].addEventListener("click", function () {
    openDialog(this);
  });
}

document.addEventListener("click", function (event) {
  var deleteButton = findButtonWithAttribute(event.target, "data-delete-notification");
  if (deleteButton) {
    var notificationIndex = Number(deleteButton.getAttribute("data-delete-notification"));
    if (notificationIndex >= 0 && notificationIndex < notifications.length) {
      notifications.splice(notificationIndex, 1);
      saveNotifications();
    }
    return;
  }

  var clearButton = findButtonWithAttribute(event.target, "data-clear-notifications");
  if (clearButton) {
    if (notifications.length > 0 && window.confirm("Supprimer toutes les notifications ?")) {
      notifications = [];
      saveNotifications();
    }
    return;
  }

  var addButton = findButtonWithAttribute(event.target, "data-add-kind");
  if (addButton) {
    var destination = addButton.getAttribute("data-destination");
    if (!destination && addButton.getAttribute("data-add-kind") === "locataire") {
      destination = "locataire.html";
    }
    if (!destination && addButton.getAttribute("data-add-kind") === "bien") {
      destination = "residences.html";
    }
    if (destination) window.location.assign(destination);
  }
});

closeButton.addEventListener("click", function () {
  dialog.close();
});

dialog.addEventListener("click", function (event) {
  if (event.target === dialog) dialog.close();
});

window.addEventListener("storage", function (event) {
  // Actualise la page quand une autre page modifie les données partagées.
  if (event.key === "notifications") {
    notifications = readNotifications();
    updateNotificationPreview();
    if (dialog.open && dialogTitle.textContent === "Notifications") {
      showDialogContent("notifications");
    }
  }

  if (event.key === "residences" || event.key === "tenants" ||
      event.key === "payments" || event.key === "biens") {
    updateHomeDashboard();

    if (dialog.open && dialogTitle.textContent === "Résidences et occupation") {
      showDialogContent("occupation");
    }
    if (dialog.open && dialogTitle.textContent === "Loyers attendus") {
      showDialogContent("loyer");
    }
    if (dialog.open && dialogTitle.textContent === "État des loyers") {
      showDialogContent("etat-loyer");
    }
  }
});

updateHomeDashboard();
updateNotificationPreview();
