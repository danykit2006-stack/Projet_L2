// Gère les dossiers des locataires, leurs logements et le carnet des loyers.
// Données des locataires issues des deux maquettes
// Valeurs de départ. Elles sont enregistrées dans localStorage dès la première ouverture.
var defaultTenants = [{
  id: "1",
  matricule: "LOC-2026-001",
  status: "active",
  initials: "MJ",
  contractNumber: "CTR-001",
  shortName: "MBALA",
  fullName: "Jonathan Mbala",
  residenceClosed: "Les Palmiers — A1 • 400 USD /mois",
  residenceOpen: "Les Palmiers — Appt A1",
  residencePropertyId: "unit-101-a1",
  residenceId: 101,
  apartment: "Appt A1",
  rent: 400,
  rentDueDay: 5,
  currency: "USD",
  rentSummary: "400 USD / Mensuelle — Bail 1 an — Éch. le 5",
  phone: "+243 812 345 678",
  emergency: "Urgence : Hélène Kabeya",
  cautionClosed: 800,
  cautionOpen: "800 USD",
  depositCurrency: "USD",
  idDoc: "Carte électeur • 30981245789",
  idDocSheet: "Carte électeur N° 30981245789",
  incident: "MBALA - Fuite salle de bain • Statut : En cours"
}, {
  id: "2",
  matricule: "LOC-2026-002",
  status: "active",
  initials: "MS",
  contractNumber: "CTR-002",
  shortName: "MBUYI",
  fullName: "Sarah Mbuyi",
  residenceClosed: "Les Palmiers — A2 • 350 USD /mois",
  residenceOpen: "Les Palmiers — Appt A2",
  residencePropertyId: "unit-101-a2",
  residenceId: 101,
  apartment: "Appt A2",
  rent: 350,
  rentDueDay: 10,
  currency: "USD",
  rentSummary: "350 USD / Mensuelle — Bail 1 an — Éch. le 10",
  phone: "+243 998 765 432",
  emergency: "Urgence : Patrick Mbuyi",
  cautionClosed: 700,
  cautionOpen: "700 USD",
  depositCurrency: "USD",
  idDoc: "Passeport • OP0982341",
  idDocSheet: "Passeport N° OP0982341",
  incident: "MBUYI - Prise électrique • Statut : Ouvert"
}, {
  id: "3",
  matricule: "LOC-2026-003",
  status: "active",
  initials: "LH",
  contractNumber: "CTR-003",
  shortName: "LUMUMBA",
  fullName: "Hervé Lumumba",
  residenceClosed: "Immeuble Étoile • 3B • 600 USD /mois",
  residenceOpen: "Immeuble Étoile — Appt 3B",
  residencePropertyId: "unit-102-3b",
  residenceId: 102,
  apartment: "Appt 3B",
  rent: 600,
  rentDueDay: 1,
  currency: "USD",
  rentSummary: "600 USD / Mensuelle — Bail 2 ans — Éch. le 1",
  phone: "+243 824 111 222",
  emergency: "Urgence : Chantal Lumumba",
  cautionClosed: 1200,
  cautionOpen: "1200 USD",
  depositCurrency: "USD",
  idDoc: "Carte électeur • A0129834712",
  idDocSheet: "Carte électeur N° A0129834712",
  incident: "LUMUMBA — Immeuble Étoile • Carte électeur • A0129834712"
}];
var tenantStorageKey = "tenants";
// Lit les anciennes données ajoutées par l'ancien formulaire.
var oldSavedTenants = JSON.parse(localStorage.getItem("locataire_page_tenants") || "[]");
// Lit la liste actuelle des locataires.
var savedStoredTenants = localStorage.getItem(tenantStorageKey);
var storedTenants = [];
if (savedStoredTenants) storedTenants = JSON.parse(savedStoredTenants);
var deletedTenantIds = JSON.parse(localStorage.getItem("deleted_tenants") || "[]");
var tenants = [];
var i;
for (i = 0; i < defaultTenants.length; i += 1) {
  var defaultTenant = defaultTenants[i];
  if (deletedTenantIds.indexOf(String(defaultTenant.id)) !== -1) continue;
  var savedDefaultTenant = null;
  for (var savedDefaultIndex = 0; savedDefaultIndex < storedTenants.length; savedDefaultIndex += 1) {
    if (String(storedTenants[savedDefaultIndex].id) === String(defaultTenant.id)) {
      savedDefaultTenant = storedTenants[savedDefaultIndex];
      break;
    }
  }
  if (savedDefaultTenant) tenants.push(savedDefaultTenant);
  else tenants.push(defaultTenant);
}
for (i = 0; i < storedTenants.length; i += 1) {
  var storedTenantExists = false;
  for (var storedTenantIndex = 0; storedTenantIndex < tenants.length; storedTenantIndex += 1) {
    if (String(tenants[storedTenantIndex].id) === String(storedTenants[i].id)) storedTenantExists = true;
  }
  if (!storedTenantExists && deletedTenantIds.indexOf(String(storedTenants[i].id)) === -1) {
    tenants.push(storedTenants[i]);
  }
}
for (i = 0; i < oldSavedTenants.length; i += 1) {
  if (oldSavedTenants[i].id && deletedTenantIds.indexOf(String(oldSavedTenants[i].id)) === -1) {
    var alreadyAdded = false;
    for (var duplicateIndex = 0; duplicateIndex < tenants.length; duplicateIndex += 1) {
      if (String(tenants[duplicateIndex].id) === String(oldSavedTenants[i].id)) alreadyAdded = true;
    }
    if (!alreadyAdded) tenants.push(oldSavedTenants[i]);
  }
}
// Sauvegarde la liste complète des locataires.
localStorage.setItem(tenantStorageKey, JSON.stringify(tenants));
var savedTenants = [];
for (i = 0; i < tenants.length; i += 1) {
  if (tenants[i].id && tenants[i].id.indexOf("local-") === 0) savedTenants.push(tenants[i]);
}
var terminatedContractStorageKey = "terminated_contracts";
// Lit les contrats qui ont été rompus.
var savedTerminatedContractsText = localStorage.getItem(terminatedContractStorageKey);
var savedTerminatedContracts = [];
if (savedTerminatedContractsText) savedTerminatedContracts = JSON.parse(savedTerminatedContractsText);
var terminatedContracts = [];
if (Array.isArray(savedTerminatedContracts)) {
  for (i = 0; i < savedTerminatedContracts.length; i += 1) {
    if (typeof savedTerminatedContracts[i] === "string") {
      terminatedContracts.push(savedTerminatedContracts[i]);
    }
  }
}
for (i = 0; i < tenants.length; i += 1) {
  if (terminatedContracts.indexOf(tenants[i].contractNumber) !== -1) {
    tenants[i].status = "inactive";
    tenants[i].contract = { number: tenants[i].contractNumber, status: "Résilié" };
  }
}
localStorage.setItem(tenantStorageKey, JSON.stringify(tenants));
var isNotebookOpen = false;
var notebookClosingTimer = null;
var activeTenantIndex = 0;
var activeNotebookYear = "";
var tenantSearchQuery = "";
var tenantStatusFilter = "all";
var notebookWrapper = document.getElementById("notebookWrapper");
var closeBookBtn = document.getElementById("closeBookBtn");
var terminateContractBtn = document.getElementById("terminateContractBtn");
var resetHomeBtn = document.getElementById("resetHomeBtn");
var rightSidebar = document.getElementById("rightSidebar");
var utilityTableBody = document.getElementById("utilityTableBody");
var notebookYear = document.getElementById("notebookYear");
var openAddTenantBtn = document.getElementById("openAddTenantBtn");
var tenantModal = document.getElementById("tenantModal");
var addTenantForm = document.getElementById("addTenantForm");
var tenantFormError = document.getElementById("tenantFormError");
var tenantMatriculeInput = document.getElementById("newTenantMatricule");
var tenantResidenceSelect = document.getElementById("newTenantResidence");
var tenantRentInput = document.getElementById("newTenantRent");
var tenantDueDayInput = document.getElementById("newTenantDueDay");
var editingTenantId = null;
var tenantDetailDialog = document.getElementById("tenantDetailDialog");
var tenantDetailEyebrow = document.getElementById("tenantDetailEyebrow");
var tenantDetailTitle = document.getElementById("tenantDetailTitle");
var tenantDetailContent = document.getElementById("tenantDetailContent");
var tenantDetailClose = document.getElementById("tenantDetailClose");
notebookYear.value = new Date().getFullYear();
activeNotebookYear = notebookYear.value;

// Génération des 12 lignes du carnet, sans champs de signature
var months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
for (var monthIndex = 0; monthIndex < months.length; monthIndex += 1) {
  var month = months[monthIndex];
  var row = document.createElement("tr");
  var dateCell = row.insertCell();
  var dateInput = document.createElement("input");
  dateInput.className = "utility-entry";
  dateInput.type = "date";
  dateInput.min = "1";
  dateInput.max = "31";
  dateInput.step = "1";
  dateInput.placeholder = "—";
  dateInput.setAttribute("aria-label", "Jour payé en " + month);
  dateCell.appendChild(dateInput);

  var monthCell = row.insertCell();
  monthCell.textContent = month;
  var amountCell = row.insertCell();
  var amountInput = document.createElement("input");
  amountInput.className = "utility-entry";
  amountInput.type = "number";
  amountInput.min = "0";
  amountInput.step = "1";
  amountInput.placeholder = "—";
  amountInput.setAttribute("aria-label", "Montant payé en " + month + ", en dollars américains");
  amountCell.appendChild(amountInput);
  utilityTableBody.appendChild(row);
}
var notebookRecords = [];
for (var tenantIndex = 0; tenantIndex < tenants.length; tenantIndex += 1) {
  var entries = [];
  for (var entryIndex = 0; entryIndex < months.length; entryIndex += 1) {
    entries.push({ day: "", amount: "" });
  }
  notebookRecords.push({ year: notebookYear.value, entries: entries });
}
// Protège les textes avant de les insérer dans du HTML.
function escapeHTML(value) {
  var text = "";
  if (value != null) text = String(value);
  return text.replace(/[&<>"']/g, function (character) {
    if (character === "&") return "&amp;";
    if (character === "<") return "&lt;";
    if (character === ">") return "&gt;";
    if (character === '"') return "&quot;";
    return "&#39;";
  });
}
function formatMoney(amount, currency) {
  return Number(amount || 0).toLocaleString("fr-FR") + " " + currency;
}
// Retire les accents et signes pour faciliter la recherche par nom ou matricule.
function normalizeTenantSearch(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr").replace(/[^a-z0-9]/g, "");
}
function isTenantActive(tenant) {
  return tenant.status !== "inactive";
}
// Applique le filtre de statut et le texte de recherche à la liste.
function getFilteredTenants() {
  var query = normalizeTenantSearch(tenantSearchQuery);
  var results = [];
  for (var index = 0; index < tenants.length; index += 1) {
    var tenant = tenants[index];
    var matchesStatus = tenantStatusFilter === "all" ||
      (tenantStatusFilter === "active" && isTenantActive(tenant)) ||
      (tenantStatusFilter === "inactive" && !isTenantActive(tenant));
    var searchableValues = [tenant.fullName, tenant.shortName, tenant.matricule, tenant.contractNumber, tenant.phone];
    var matchesQuery = !query;
    for (var valueIndex = 0; valueIndex < searchableValues.length; valueIndex += 1) {
      if (normalizeTenantSearch(searchableValues[valueIndex]).indexOf(query) !== -1) matchesQuery = true;
    }
    if (matchesStatus && matchesQuery) results.push({ tenant: tenant, index: index });
  }
  return results;
}
// Affiche les locataires correspondant aux filtres actifs.
function renderClosedTenantRows() {
  var filteredTenants = getFilteredTenants();
  var tenantList = document.getElementById("closedTenantList");
  var resultCount = document.getElementById("tenantResultCount");
  if (!tenantList || !resultCount) return;
  var resultSuffix = "";
  if (filteredTenants.length > 1) resultSuffix = "s";
  resultCount.textContent = filteredTenants.length + " résultat" + resultSuffix;
  tenantList.innerHTML = function () {
    if (filteredTenants.length) {
      return function () {
        var _source1 = filteredTenants,
          _result1 = [];
        for (var _index1 = 0; _index1 < _source1.length; _index1++) {
          var _item1 = _source1[_index1];
          var tenant = _item1.tenant;
          var index = _item1.index;
          var _callbackResult1 = function () {
            return "\n            <div class=\"tenant-row\" onclick=\"selectAndOpenTenant(".concat(index, ")\">\n              <div class=\"tenant-left\">\n                <div class=\"avatar-circle\">").concat(escapeHTML(tenant.initials), "</div>\n                <div class=\"tenant-meta\">\n                  <div class=\"tenant-name-line\">\n                    <div class=\"tenant-name\">").concat(escapeHTML(tenant.fullName), "</div>\n                    <span class=\"tenant-status ").concat(function () {
              if (isTenantActive(tenant)) {
                return "tenant-status--active";
              } else {
                return "tenant-status--inactive";
              }
            }(), "\">\n                      ").concat(function () {
              if (isTenantActive(tenant)) {
                return "Actif";
              } else {
                return "Inactif";
              }
            }(), "\n                    </span>\n                  </div>\n                  <div class=\"tenant-sub\">").concat(escapeHTML(tenant.residenceClosed), "</div>\n                </div>\n              </div>\n            </div>\n          ");
          }();
          _result1.push(_callbackResult1);
        }
        return _result1;
      }().join("");
    } else {
      return '<p class="tenant-empty-state">Aucun locataire ne correspond à la recherche.</p>';
    }
  }();
}
// Produit le prochain numéro de contrat disponible.
function getNextContractNumber() {
  var lastNumber = 0;
  for (var i = 0; i < tenants.length; i += 1) {
    var match = /^CTR-(\d+)$/.exec(tenants[i].contractNumber || "");
    if (match && Number(match[1]) > lastNumber) lastNumber = Number(match[1]);
  }
  return "CTR-" + String(lastNumber + 1).padStart(3, "0");
}
// Ouvre le formulaire pour créer ou modifier un dossier.
function openTenantModal(tenantIndex) {
  addTenantForm.reset();
  tenantFormError.textContent = "";
  tenantMatriculeInput.setCustomValidity("");
  editingTenantId = null;
  var title = document.getElementById("tenantModalTitle");
  var saveButton = document.getElementById("saveTenantButton");
  var contractNumber = getNextContractNumber();
  if (tenantIndex !== undefined && tenants[tenantIndex]) {
    var tenant = tenants[tenantIndex];
    editingTenantId = String(tenant.id);
    title.textContent = "Modifier le locataire";
    saveButton.textContent = "Enregistrer les modifications";
    contractNumber = tenant.contractNumber || "—";
    var fullNameParts = String(tenant.fullName || "").trim().split(/\s+/);
    var shortName = String(tenant.shortName || "").toLocaleLowerCase("fr");
    var lastName = tenant.shortName || fullNameParts[fullNameParts.length - 1] || "";
    var middleName = "";
    var firstName = "";
    if (fullNameParts[0].toLocaleLowerCase("fr") === shortName) {
      lastName = fullNameParts[0];
      middleName = fullNameParts.length > 2 ? fullNameParts[1] : "";
      firstName = fullNameParts.slice(fullNameParts.length > 2 ? 2 : 1).join(" ");
    } else if (fullNameParts[fullNameParts.length - 1].toLocaleLowerCase("fr") === shortName) {
      lastName = fullNameParts[fullNameParts.length - 1];
      firstName = fullNameParts.slice(0, fullNameParts.length - 1).join(" ");
    } else {
      firstName = fullNameParts.join(" ");
    }
    document.getElementById("newTenantLastName").value = lastName;
    document.getElementById("newTenantMiddleName").value = middleName;
    document.getElementById("newTenantFirstName").value = firstName;
    document.getElementById("newTenantProfession").value = tenant.profession || "";
    document.getElementById("newTenantPhone").value = tenant.phone || "";
    document.getElementById("newTenantDeposit").value = tenant.cautionClosed || 0;
    document.getElementById("newTenantCurrency").value = tenant.depositCurrency || "USD";
    tenantMatriculeInput.value = tenant.matricule || "";
    tenantRentInput.value = tenant.rent || "";
    tenantDueDayInput.value = tenant.rentDueDay || 5;
  } else {
    title.textContent = "Ajouter un locataire";
    saveButton.textContent = "Ajouter le locataire";
  }
  loadAvailableTenantProperties(editingTenantId);
  if (editingTenantId) tenantResidenceSelect.value = tenants[tenantIndex].residencePropertyId || "";
  document.getElementById("newTenantContractNumber").textContent = contractNumber;
  tenantModal.classList.add("active");
  tenantMatriculeInput.focus();
}
// Remplit le menu avec les logements qui ont encore de la place.
function loadAvailableTenantProperties(currentTenantId) {
  var properties = [];
  var usedIds = [];
  var savedResidences = JSON.parse(localStorage.getItem("residences") || "[]");
  var savedProperties = JSON.parse(localStorage.getItem("biens") || "[]");
  var savedAssociations = JSON.parse(localStorage.getItem("immogest_residence_affectations_v1") || "{}");
  var propertyIndex;

  function addProperty(property) {
    if (!property || !property.propertyId || !property.title || usedIds.indexOf(String(property.propertyId)) !== -1) return;
    usedIds.push(String(property.propertyId));

    var childUnits = 0;
    if (!property.apartment && property.residenceId) {
      for (var childIndex = 0; childIndex < savedResidences.length; childIndex += 1) {
        if (savedResidences[childIndex].residenceId === property.residenceId &&
            savedResidences[childIndex].apartment) childUnits += 1;
      }
    }

    var occupants = [];
    if (Array.isArray(savedAssociations[property.propertyId])) {
      for (var associationIndex = 0; associationIndex < savedAssociations[property.propertyId].length; associationIndex += 1) {
        var associatedTenantId = String(savedAssociations[property.propertyId][associationIndex]);
        if (associatedTenantId === String(currentTenantId)) continue;
        var associatedTenantActive = false;
        for (var associatedIndex = 0; associatedIndex < tenants.length; associatedIndex += 1) {
          if (String(tenants[associatedIndex].id) === associatedTenantId &&
              tenants[associatedIndex].status !== "inactive") associatedTenantActive = true;
        }
        if (associatedTenantActive && occupants.indexOf(associatedTenantId) === -1) {
          occupants.push(associatedTenantId);
        }
      }
    }
    if (!property.apartment && property.residenceId) {
      for (var childIndex = 0; childIndex < savedResidences.length; childIndex += 1) {
        var childProperty = savedResidences[childIndex];
        if (!childProperty || childProperty.residenceId !== property.residenceId ||
            !childProperty.apartment || !Array.isArray(savedAssociations[childProperty.propertyId])) continue;
        for (var childTenantIndex = 0; childTenantIndex < savedAssociations[childProperty.propertyId].length; childTenantIndex += 1) {
          var childTenantId = String(savedAssociations[childProperty.propertyId][childTenantIndex]);
          if (childTenantId === String(currentTenantId) || occupants.indexOf(childTenantId) !== -1) continue;
          for (var activeTenantIndex = 0; activeTenantIndex < tenants.length; activeTenantIndex += 1) {
            if (String(tenants[activeTenantIndex].id) === childTenantId &&
                tenants[activeTenantIndex].status !== "inactive") {
              occupants.push(childTenantId);
            }
          }
        }
      }
    }
    for (var tenantIndex = 0; tenantIndex < tenants.length; tenantIndex += 1) {
      var tenant = tenants[tenantIndex];
      if (String(tenant.id) === String(currentTenantId)) continue;
      if (tenant.status === "inactive") continue;
      var assignedToProperty = tenant.residencePropertyId === String(property.propertyId);
      if (property.residenceId && tenant.residenceId === property.residenceId) {
        if (!property.apartment ||
            normalizeTenantSearch(tenant.apartment) === normalizeTenantSearch(property.apartment)) {
          assignedToProperty = true;
        }
      }
      if (assignedToProperty && occupants.indexOf(String(tenant.id)) === -1) {
        occupants.push(String(tenant.id));
      }
    }

    var capacity = Number(property.capacity || 1);
    if (occupants.length >= capacity) return;

    var rent = Number(property.monthlyRent || 0);
    var dueDay = Number(property.rentDueDay || 5);
    for (var existingIndex = 0; existingIndex < tenants.length; existingIndex += 1) {
      var existingTenant = tenants[existingIndex];
      if (property.apartment && property.residenceId && existingTenant.residenceId === property.residenceId &&
          normalizeTenantSearch(existingTenant.apartment) === normalizeTenantSearch(property.apartment)) {
        if (!rent) rent = Number(existingTenant.rent || 0);
        if (!property.rentDueDay) dueDay = Number(existingTenant.rentDueDay || 5);
      }
    }

    properties.push({
      id: String(property.propertyId),
      name: property.title,
      residenceId: property.residenceId || "",
      apartment: property.apartment || "",
      capacity: capacity,
      rent: rent,
      dueDay: dueDay,
      available: capacity - occupants.length,
      sharedResidence: childUnits > 0
    });
  }

  tenantResidenceSelect.innerHTML = '<option value="">Choisir un logement disponible</option>';
  if (Array.isArray(savedResidences)) {
    for (propertyIndex = 0; propertyIndex < savedResidences.length; propertyIndex += 1) {
      addProperty(savedResidences[propertyIndex]);
    }
  }
  if (Array.isArray(savedProperties)) {
    for (propertyIndex = 0; propertyIndex < savedProperties.length; propertyIndex += 1) {
      var savedProperty = savedProperties[propertyIndex];
      if (!savedProperty || !savedProperty.id || !savedProperty.name) continue;
      addProperty({
        propertyId: savedProperty.id,
        title: savedProperty.name,
        capacity: savedProperty.capacity,
        monthlyRent: savedProperty.monthlyRent,
        rentDueDay: savedProperty.rentDueDay
      });
    }
  }

  for (propertyIndex = 0; propertyIndex < properties.length; propertyIndex += 1) {
    var option = document.createElement("option");
    option.value = properties[propertyIndex].id;
    option.textContent = properties[propertyIndex].name;
    if (properties[propertyIndex].sharedResidence) {
      option.textContent += " — logement à préciser (" + properties[propertyIndex].available + " places libres)";
    }
    option.dataset.residenceId = String(properties[propertyIndex].residenceId);
    option.dataset.apartment = properties[propertyIndex].apartment;
    option.dataset.rent = String(properties[propertyIndex].rent);
    option.dataset.dueDay = String(properties[propertyIndex].dueDay);
    option.dataset.residenceName = properties[propertyIndex].name;
    option.dataset.sharedResidence = String(properties[propertyIndex].sharedResidence);
    tenantResidenceSelect.appendChild(option);
  }

  tenantResidenceSelect.disabled = properties.length === 0;
  if (properties.length === 0) {
    tenantResidenceSelect.innerHTML = '<option value="">Aucun logement libre — ajoutez un bien ou libérez un logement</option>';
    tenantFormError.textContent = "Aucun logement disponible. Ajoutez d’abord un bien ou libérez un logement.";
  }
}
function closeTenantModal() {
  tenantModal.classList.remove("active");
  openAddTenantBtn.focus();
}
// Valide le formulaire puis enregistre le dossier et ses liens.
function saveNewTenant(event) {
  event.preventDefault();
  tenantFormError.textContent = "";
  var matricule = tenantMatriculeInput.value.trim();
  var duplicateMatricule = function () {
    var _source11 = tenants,
      _result11 = false;
    for (var _index11 = 0; _index11 < _source11.length; _index11++) {
      var _item11 = _source11[_index11];
      var tenant = _item11;
      var _callbackResult11 = function () {
        return String(tenant.id) !== String(editingTenantId) &&
          (tenant.matricule || "").trim().toLocaleLowerCase("fr") === matricule.toLocaleLowerCase("fr");
      }();
      if (_callbackResult11) {
        _result11 = true;
        break;
      }
    }
    return _result11;
  }();
  tenantMatriculeInput.setCustomValidity(function () {
    if (duplicateMatricule) {
      return "Ce matricule est déjà attribué à un locataire.";
    } else {
      return "";
    }
  }());
  if (!addTenantForm.reportValidity()) return;
  var lastName = document.getElementById("newTenantLastName").value.trim();
  var middleName = document.getElementById("newTenantMiddleName").value.trim();
  var firstName = document.getElementById("newTenantFirstName").value.trim();
  var phone = document.getElementById("newTenantPhone").value.trim();
  var profession = document.getElementById("newTenantProfession").value.trim();
  var deposit = Number(document.getElementById("newTenantDeposit").value);
  var currency = document.getElementById("newTenantCurrency").value;
  var propertyOption = tenantResidenceSelect.options[tenantResidenceSelect.selectedIndex];
  var residencePropertyId = tenantResidenceSelect.value;
  var rent = Number(tenantRentInput.value);
  var rentDueDay = Number(tenantDueDayInput.value);
  if (!residencePropertyId || !Number.isFinite(rent) || rent <= 0 ||
      !Number.isSafeInteger(rentDueDay) || rentDueDay < 1 || rentDueDay > 28) {
    tenantFormError.textContent = "Choisissez un logement, indiquez le loyer et le jour d’échéance.";
    return;
  }
  var existingTenant = null;
  var existingTenantIndex = -1;
  for (var existingIndex = 0; existingIndex < tenants.length; existingIndex += 1) {
    if (String(tenants[existingIndex].id) === String(editingTenantId)) {
      existingTenant = tenants[existingIndex];
      existingTenantIndex = existingIndex;
      break;
    }
  }
  var contractNumber = getNextContractNumber();
  var tenantId = "local-" + Date.now();
  var tenantStatus = "active";
  if (existingTenant) {
    tenantId = existingTenant.id;
    tenantStatus = existingTenant.status || "active";
    contractNumber = existingTenant.contractNumber || contractNumber;
  }
  var residenceId = null;
  if (propertyOption.dataset.residenceId) {
    residenceId = Number(propertyOption.dataset.residenceId);
    if (!Number.isSafeInteger(residenceId)) residenceId = null;
  }
  var apartment = propertyOption.dataset.apartment;
  var residenceName = propertyOption.dataset.residenceName || propertyOption.textContent;
  if (propertyOption.dataset.sharedResidence === "true") {
    residenceName += " — logement à préciser";
  }
  var newTenant = {
    id: tenantId,
    matricule,
    status: tenantStatus,
    contractNumber,
    contract: {
      number: contractNumber,
      status: "Nouveau"
    },
    initials: (lastName.charAt(0) + firstName.charAt(0)).toLocaleUpperCase("fr"),
    shortName: lastName.toLocaleUpperCase("fr"),
    fullName: lastName,
    profession,
    residenceClosed: residenceName + " • " + rent + " USD /mois",
    residenceOpen: residenceName,
    residencePropertyId,
    residenceId,
    apartment,
    rent,
    rentDueDay,
    currency: "USD",
    rentSummary: rent + " USD / Mensuelle — Éch. le " + rentDueDay,
    phone,
    emergency: profession ? "Profession : " + profession : "",
    cautionClosed: deposit,
    cautionOpen: formatMoney(deposit, currency),
    depositCurrency: currency,
    idDoc: "Matricule " + matricule,
    idDocSheet: "Matricule " + matricule,
    incident: "Aucun signalement"
  };
  if (middleName) newTenant.fullName += " " + middleName;
  if (firstName) newTenant.fullName += " " + firstName;
  // Modifie le dossier ou ajoute le nouveau locataire.
  if (existingTenant) {
    newTenant.contract = existingTenant.contract;
    if (!profession) newTenant.emergency = existingTenant.emergency || "";
    newTenant.idDoc = existingTenant.idDoc;
    newTenant.idDocSheet = existingTenant.idDocSheet;
    newTenant.incident = existingTenant.incident || "Aucun signalement";
    tenants[existingTenantIndex] = newTenant;
    updateTenantReferences(existingTenant, newTenant);
  } else {
    savedTenants.push(newTenant);
    tenants.push(newTenant);
  }
  localStorage.setItem(tenantStorageKey, JSON.stringify(tenants));
  var associations = JSON.parse(localStorage.getItem("immogest_residence_affectations_v1") || "{}");
  for (var associationKey in associations) {
    if (Object.prototype.hasOwnProperty.call(associations, associationKey) &&
        Array.isArray(associations[associationKey])) {
      var remainingTenantIds = [];
      for (var associationTenantIndex = 0; associationTenantIndex < associations[associationKey].length; associationTenantIndex += 1) {
        if (String(associations[associationKey][associationTenantIndex]) !== String(newTenant.id)) {
          remainingTenantIds.push(String(associations[associationKey][associationTenantIndex]));
        }
      }
      associations[associationKey] = remainingTenantIds;
    }
  }
  if (!Array.isArray(associations[residencePropertyId])) associations[residencePropertyId] = [];
  if (!apartment && residenceId) {
    var savedResidences = JSON.parse(localStorage.getItem("residences") || "[]");
    for (var buildingTenantIndex = 0; buildingTenantIndex < tenants.length; buildingTenantIndex += 1) {
      var buildingTenant = tenants[buildingTenantIndex];
      if (buildingTenant.status !== "inactive" && buildingTenant.residenceId === residenceId &&
          associations[residencePropertyId].indexOf(String(buildingTenant.id)) === -1) {
        associations[residencePropertyId].push(String(buildingTenant.id));
      }
    }
    for (var unitIndex = 0; unitIndex < savedResidences.length; unitIndex += 1) {
      var unit = savedResidences[unitIndex];
      if (!unit || unit.residenceId !== residenceId || !unit.apartment ||
          !Array.isArray(associations[unit.propertyId])) continue;
      for (var unitTenantIndex = 0; unitTenantIndex < associations[unit.propertyId].length; unitTenantIndex += 1) {
        var unitTenantId = String(associations[unit.propertyId][unitTenantIndex]);
        var unitTenantActive = true;
        for (var tenantLookupIndex = 0; tenantLookupIndex < tenants.length; tenantLookupIndex += 1) {
          if (String(tenants[tenantLookupIndex].id) === unitTenantId &&
              tenants[tenantLookupIndex].status === "inactive") unitTenantActive = false;
        }
        if (unitTenantActive && associations[residencePropertyId].indexOf(unitTenantId) === -1) {
          associations[residencePropertyId].push(unitTenantId);
        }
      }
    }
  }
  if (associations[residencePropertyId].indexOf(newTenant.id) === -1) {
    associations[residencePropertyId].push(newTenant.id);
  }
  localStorage.setItem("immogest_residence_affectations_v1", JSON.stringify(associations));
  if (!existingTenant) notebookRecords.push({
    year: String(new Date().getFullYear()),
    entries: function () {
      var _source12 = months,
        _result12 = [];
      for (var _index12 = 0; _index12 < _source12.length; _index12++) {
        var _item12 = _source12[_index12];
        var _callbackResult12 = function () {
          return {
            day: "",
            amount: ""
          };
        }();
        _result12.push(_callbackResult12);
      }
      return _result12;
    }()
  });
  addTenantForm.reset();
  closeTenantModal();
  editingTenantId = null;
  updateNotebookPage(existingTenantIndex >= 0 ? existingTenantIndex : tenants.length - 1);
}
// Met à jour les paiements, factures et archives liés au dossier modifié.
function updateTenantReferences(oldTenant, newTenant) {
  var linkedPaymentText = localStorage.getItem("payments");
  var linkedPayments = [];
  if (linkedPaymentText) linkedPayments = JSON.parse(linkedPaymentText);
  for (var paymentIndex = 0; paymentIndex < linkedPayments.length; paymentIndex += 1) {
    var payment = linkedPayments[paymentIndex];
    if (String(payment.tenantId) === String(oldTenant.id) || payment.tenant === oldTenant.fullName) {
      payment.tenantId = newTenant.id;
      payment.tenant = newTenant.fullName;
      if (payment.propertyId === oldTenant.residencePropertyId ||
          payment.property === oldTenant.residenceOpen) {
        payment.propertyId = newTenant.residencePropertyId;
        payment.property = newTenant.residenceOpen;
      }
      if (Number.isFinite(payment.expectedAmount)) payment.expectedAmount = newTenant.rent;
      if (Number.isFinite(payment.dueAmount)) {
        payment.dueAmount = Math.max(newTenant.rent - Number(payment.amount || 0), 0);
      }
    }
  }
  if (linkedPaymentText) localStorage.setItem("payments", JSON.stringify(linkedPayments));

  var linkedInvoiceText = localStorage.getItem("invoices");
  var linkedInvoices = [];
  if (linkedInvoiceText) linkedInvoices = JSON.parse(linkedInvoiceText);
  for (var invoiceIndex = 0; invoiceIndex < linkedInvoices.length; invoiceIndex += 1) {
    var invoice = linkedInvoices[invoiceIndex];
    if (String(invoice.tenantId) === String(oldTenant.id) || invoice.tenant === oldTenant.fullName) {
      invoice.tenantId = newTenant.id;
      invoice.tenant = newTenant.fullName;
      invoice.residenceId = newTenant.residencePropertyId;
      invoice.residence = newTenant.residenceOpen;
    }
  }
  if (linkedInvoiceText) localStorage.setItem("invoices", JSON.stringify(linkedInvoices));

  var linkedArchivesText = localStorage.getItem("archives");
  var linkedArchives = [];
  if (linkedArchivesText) linkedArchives = JSON.parse(linkedArchivesText);
  for (var archiveIndex = 0; archiveIndex < linkedArchives.length; archiveIndex += 1) {
    var documents = linkedArchives[archiveIndex].documents || [];
    for (var documentIndex = 0; documentIndex < documents.length; documentIndex += 1) {
      if (documents[documentIndex].tenant === oldTenant.fullName) {
        documents[documentIndex].tenant = newTenant.fullName;
        if (documents[documentIndex].property === oldTenant.residenceOpen) {
          documents[documentIndex].property = newTenant.residenceOpen;
        }
      }
    }
  }
  if (linkedArchivesText) localStorage.setItem("archives", JSON.stringify(linkedArchives));

  var oldBaseText = localStorage.getItem("immogest_v3_db");
  if (oldBaseText) {
    var oldBase = JSON.parse(oldBaseText);
    if (oldBase && Array.isArray(oldBase.tenants)) {
      for (var baseIndex = 0; baseIndex < oldBase.tenants.length; baseIndex += 1) {
        if (String(oldBase.tenants[baseIndex].id) === String(oldTenant.id)) {
          oldBase.tenants[baseIndex].fullName = newTenant.fullName;
          oldBase.tenants[baseIndex].rent = newTenant.rent;
          oldBase.tenants[baseIndex].residenceId = newTenant.residenceId;
          oldBase.tenants[baseIndex].apartment = newTenant.apartment;
        }
      }
      localStorage.setItem("immogest_v3_db", JSON.stringify(oldBase));
    }
  }
}
// Supprime le locataire et retire ses associations actives.
function deleteTenant(index) {
  var tenant = tenants[index];
  if (!tenant || tenants.length <= 1) {
    window.alert("Il faut garder au moins un locataire pour utiliser le carnet.");
    return;
  }
  if (!window.confirm("Supprimer " + tenant.fullName + " ? Les paiements et factures déjà enregistrés seront conservés dans l’historique.")) return;

  var deletedPaymentText = localStorage.getItem("payments");
  var deletedPayments = [];
  if (deletedPaymentText) deletedPayments = JSON.parse(deletedPaymentText);
  for (var paymentIndex = 0; paymentIndex < deletedPayments.length; paymentIndex += 1) {
    if (String(deletedPayments[paymentIndex].tenantId) === String(tenant.id)) {
      deletedPayments[paymentIndex].tenantId = "";
    }
  }
  if (deletedPaymentText) localStorage.setItem("payments", JSON.stringify(deletedPayments));
  var deletedInvoiceText = localStorage.getItem("invoices");
  var deletedInvoices = [];
  if (deletedInvoiceText) deletedInvoices = JSON.parse(deletedInvoiceText);
  for (var invoiceIndex = 0; invoiceIndex < deletedInvoices.length; invoiceIndex += 1) {
    if (String(deletedInvoices[invoiceIndex].tenantId) === String(tenant.id)) {
      deletedInvoices[invoiceIndex].tenantId = "";
    }
  }
  if (deletedInvoiceText) localStorage.setItem("invoices", JSON.stringify(deletedInvoices));

  var associations = JSON.parse(localStorage.getItem("immogest_residence_affectations_v1") || "{}");
  for (var key in associations) {
    if (!Object.prototype.hasOwnProperty.call(associations, key) || !Array.isArray(associations[key])) continue;
    var remainingIds = [];
    for (var idIndex = 0; idIndex < associations[key].length; idIndex += 1) {
      if (String(associations[key][idIndex]) !== String(tenant.id)) remainingIds.push(String(associations[key][idIndex]));
    }
    associations[key] = remainingIds;
  }
  localStorage.setItem("immogest_residence_affectations_v1", JSON.stringify(associations));

  tenants.splice(index, 1);
  deletedTenantIds.push(String(tenant.id));
  localStorage.setItem("deleted_tenants", JSON.stringify(deletedTenantIds));
  localStorage.setItem(tenantStorageKey, JSON.stringify(tenants));
  var oldSaved = JSON.parse(localStorage.getItem("locataire_page_tenants") || "[]");
  var keptOldSaved = [];
  for (var oldIndex = 0; oldIndex < oldSaved.length; oldIndex += 1) {
    if (String(oldSaved[oldIndex].id) !== String(tenant.id)) keptOldSaved.push(oldSaved[oldIndex]);
  }
  localStorage.setItem("locataire_page_tenants", JSON.stringify(keptOldSaved));
  var oldBaseText = localStorage.getItem("immogest_v3_db");
  if (oldBaseText) {
    var oldBase = JSON.parse(oldBaseText);
    if (oldBase && Array.isArray(oldBase.tenants)) {
      var remainingBaseTenants = [];
      for (var baseIndex = 0; baseIndex < oldBase.tenants.length; baseIndex += 1) {
        if (String(oldBase.tenants[baseIndex].id) !== String(tenant.id)) remainingBaseTenants.push(oldBase.tenants[baseIndex]);
      }
      oldBase.tenants = remainingBaseTenants;
      localStorage.setItem("immogest_v3_db", JSON.stringify(oldBase));
    }
  }
  activeTenantIndex = Math.min(index, tenants.length - 1);
  updateNotebookPage(activeTenantIndex);
  renderRightSidebar();
  showAllTenants();
}
tenantResidenceSelect.addEventListener("change", function () {
  var option = tenantResidenceSelect.options[tenantResidenceSelect.selectedIndex];
  if (!option || !option.value) return;
  if (Number(option.dataset.rent) > 0) tenantRentInput.value = option.dataset.rent;
  tenantDueDayInput.value = option.dataset.dueDay || "5";
});
// Enregistre les valeurs saisies dans le carnet du locataire courant.
function saveActiveNotebook() {
  var record = notebookRecords[activeTenantIndex];
  if (!record || !tenants[activeTenantIndex]) return;
  record.year = activeNotebookYear;
  var rows = utilityTableBody.querySelectorAll("tr");
  for (var rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    var inputs = rows[rowIndex].querySelectorAll("input");
    record.entries[rowIndex] = {
      day: inputs[0].value,
      amount: inputs[1].value,
      fromPayments: Boolean(record.entries[rowIndex] && record.entries[rowIndex].fromPayments)
    };
  }
  localStorage.setItem(
    "tenant_notebook_" + String(tenants[activeTenantIndex].id) + "_" + record.year,
    JSON.stringify(record.entries)
  );
}
// Retrouve le mois du paiement même si son format varie selon la page.
function getNotebookPaymentMonth(payment) {
  if (/^\d{4}-\d{2}$/.test(String(payment.monthValue || ""))) return payment.monthValue;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(payment.dueDate || ""))) return payment.dueDate.substring(0, 7);
  var monthNames = ["jan", "fév", "fev", "mar", "avr", "mai", "jun", "jui", "aoû", "aou", "sep", "oct", "nov", "déc", "dec"];
  var monthNumbers = [1, 2, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 12];
  var monthText = String(payment.month || "").toLocaleLowerCase("fr");
  var yearMatch = monthText.match(/\d{4}/);
  if (!yearMatch) return "";
  for (var monthIndex = 0; monthIndex < monthNames.length; monthIndex += 1) {
    if (monthText.indexOf(monthNames[monthIndex]) === 0) {
      var monthNumber = String(monthNumbers[monthIndex]);
      if (monthNumber.length < 2) monthNumber = "0" + monthNumber;
      return yearMatch[0] + "-" + monthNumber;
    }
  }
  return "";
}
// Convertit la date d'un paiement au format utilisé dans le carnet.
function getNotebookPaymentDate(payment, monthValue) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(payment.paidDate || ""))) return payment.paidDate;
  var dateText = String(payment.date || "");
  var numericDate = dateText.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (numericDate) {
    return numericDate[3] + "-" + numericDate[2] + "-" +
      (numericDate[1].length < 2 ? "0" + numericDate[1] : numericDate[1]);
  }
  var dayMatch = dateText.match(/^(\d{1,2})/);
  if (dayMatch && monthValue) {
    var day = dayMatch[1];
    if (day.length < 2) day = "0" + day;
    return monthValue + "-" + day;
  }
  return "";
}
// Crée un numéro unique pour le reçu ajouté depuis le carnet.
function getNotebookReceiptId(payments) {
  var year = String(new Date().getFullYear());
  var prefix = "REC-" + year + "-";
  var receiptNumber = 1;
  var receiptId = prefix + String(receiptNumber).padStart(3, "0");
  while (true) {
    var exists = false;
    for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
      if (String(payments[paymentIndex].id) === receiptId) exists = true;
    }
    if (!exists) return receiptId;
    receiptNumber += 1;
    receiptId = prefix + String(receiptNumber).padStart(3, "0");
  }
}
// Synchronise les montants du carnet avec les paiements enregistrés.
function syncNotebookPayments() {
  var tenant = tenants[activeTenantIndex];
  var record = notebookRecords[activeTenantIndex];
  if (!tenant || !record) return true;
  var rent = Number(tenant.rent);
  if (!Number.isFinite(rent) || rent <= 0) {
    window.alert("Le loyer mensuel n’est pas défini pour ce locataire. Ajoutez-le à son dossier avant d’enregistrer un paiement.");
    return false;
  }
  var savedPaymentsText = localStorage.getItem("payments");
  var payments = [];
  if (savedPaymentsText) payments = JSON.parse(savedPaymentsText);
  if (!Array.isArray(payments)) payments = [];
  var rows = utilityTableBody.querySelectorAll("tr");
  var monthLabels = ["Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
  var now = new Date();
  var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") +
    "-" + String(now.getDate()).padStart(2, "0");

  for (var rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    var inputs = rows[rowIndex].querySelectorAll("input");
    if (!inputs[1].value.trim()) continue;
    var amount = Number(inputs[1].value);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    var monthNumber = String(rowIndex + 1);
    if (monthNumber.length < 2) monthNumber = "0" + monthNumber;
    var monthValue = String(record.year) + "-" + monthNumber;
    var month = monthLabels[rowIndex] + " " + record.year;
    var notebookKey = String(tenant.id) + "_" + monthValue;
    var storageKey = "tenant_notebook_receipt_" + notebookKey;
    var receiptId = localStorage.getItem(storageKey);
    var matchingIndexes = [];
    var matchingTotal = 0;
    for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
      var payment = payments[paymentIndex];
      if (!payment) continue;
      var sameTenant = String(payment.tenantId || "") === String(tenant.id) ||
        (!payment.tenantId && payment.tenant === tenant.fullName);
      if (!sameTenant || getNotebookPaymentMonth(payment) !== monthValue) continue;
      matchingIndexes.push(paymentIndex);
      matchingTotal += Number(payment.amount || 0);
    }

    var targetIndex = -1;
    if (receiptId) {
      for (var receiptIndex = 0; receiptIndex < matchingIndexes.length; receiptIndex += 1) {
        if (String(payments[matchingIndexes[receiptIndex]].id) === receiptId) {
          targetIndex = matchingIndexes[receiptIndex];
        }
      }
    }
    if (targetIndex < 0 && matchingIndexes.length === 1) {
      targetIndex = matchingIndexes[0];
      receiptId = String(payments[targetIndex].id);
      localStorage.setItem(storageKey, receiptId);
    }
    if (targetIndex < 0 && matchingTotal === amount) {
      record.entries[rowIndex].fromPayments = true;
      continue;
    }
    var amountForReceipt = amount;
    if (targetIndex >= 0) {
      var otherPaymentsTotal = matchingTotal - Number(payments[targetIndex].amount || 0);
      amountForReceipt = amount - otherPaymentsTotal;
      if (amountForReceipt <= 0) {
        window.alert("Ce mois contient plusieurs paiements. Le montant du carnet ne peut pas être inférieur aux paiements déjà enregistrés.");
        return false;
      }
    } else if (matchingIndexes.length > 1) {
      if (amount < matchingTotal) {
        window.alert("Ce mois contient plusieurs paiements. Le montant du carnet ne peut pas être inférieur aux paiements déjà enregistrés.");
        return false;
      }
      amountForReceipt = amount - matchingTotal;
    }

    var receipt = null;
    if (targetIndex >= 0) receipt = payments[targetIndex];
    if (!receipt) {
      receiptId = getNotebookReceiptId(payments);
      receipt = { id: receiptId };
      payments.unshift(receipt);
      targetIndex = 0;
      localStorage.setItem(storageKey, receiptId);
    }
    var dueDay = Number(tenant.rentDueDay || 5);
    if (dueDay < 1 || dueDay > 28) dueDay = 5;
    receipt.tenantId = String(tenant.id);
    receipt.tenant = tenant.fullName;
    receipt.propertyId = tenant.residencePropertyId || "";
    receipt.property = tenant.residenceOpen || "Résidence non renseignée";
    receipt.month = month;
    receipt.monthValue = monthValue;
    receipt.amount = amountForReceipt;
    receipt.expectedAmount = rent;
    receipt.dueAmount = Math.max(rent - amount, 0);
    receipt.status = amount >= rent ? "Payé" : "Partiel";
    receipt.dueDate = monthValue + "-" + String(dueDay).padStart(2, "0");
    var paidDate = inputs[0].value;
    if (paidDate && !/^\d{4}-\d{2}-\d{2}$/.test(paidDate)) {
      window.alert("Saisissez une date de paiement valide.");
      return false;
    }
    if (!paidDate) paidDate = receipt.paidDate || today;
    receipt.paidDate = paidDate;
    receipt.date = paidDate.substring(8, 10) + "/" +
      paidDate.substring(5, 7) + "/" + paidDate.substring(0, 4);
    receipt.method = receipt.method || "Carnet de loyer";
    receipt.notebookKey = notebookKey;
    record.entries[rowIndex].fromPayments = true;
  }

  localStorage.setItem("payments", JSON.stringify(payments));
  localStorage.setItem(
    "tenant_notebook_" + String(tenant.id) + "_" + record.year,
    JSON.stringify(record.entries)
  );
  return true;
}
// Charge les données du carnet et les paiements de l'année sélectionnée.
function loadNotebook(index) {
  var record = notebookRecords[index];
  if (!record) return;
  activeNotebookYear = String(record.year);
  notebookYear.value = record.year;
  var savedNotebook = localStorage.getItem(
    "tenant_notebook_" + String(tenants[index].id) + "_" + record.year
  );
  if (savedNotebook) {
    var savedEntries = JSON.parse(savedNotebook);
    if (Array.isArray(savedEntries)) record.entries = savedEntries;
  }
  for (var entryIndex = 0; entryIndex < record.entries.length; entryIndex += 1) {
    if (record.entries[entryIndex] && record.entries[entryIndex].fromPayments) {
      record.entries[entryIndex] = { day: "", amount: "", fromPayments: true };
    }
  }
  var savedPaymentsText = localStorage.getItem("payments");
  var savedPaymentsList = [];
  if (savedPaymentsText) savedPaymentsList = JSON.parse(savedPaymentsText);
  if (Array.isArray(savedPaymentsList)) {
    var tenant = tenants[index];
    for (var paymentIndex = 0; paymentIndex < savedPaymentsList.length; paymentIndex += 1) {
      var payment = savedPaymentsList[paymentIndex];
      if (!payment) continue;
      var sameTenant = String(payment.tenantId || "") === String(tenant.id) ||
        (!payment.tenantId && payment.tenant === tenant.fullName);
      var paymentMonth = getNotebookPaymentMonth(payment);
      if (!sameTenant || paymentMonth.substring(0, 4) !== String(record.year)) continue;
      var monthIndex = Number(paymentMonth.substring(5, 7)) - 1;
      if (monthIndex < 0 || monthIndex >= months.length) continue;
      var entry = record.entries[monthIndex];
      if (!entry || !entry.fromPayments) {
        entry = { day: "", amount: "0", fromPayments: true };
        record.entries[monthIndex] = entry;
      }
      entry.amount = String(Number(entry.amount || 0) + Number(payment.amount || 0));
      var paymentDate = getNotebookPaymentDate(payment, paymentMonth);
      if (paymentDate && (!entry.day || paymentDate > entry.day)) entry.day = paymentDate;
    }
  }
  var rows = utilityTableBody.querySelectorAll("tr");
  for (var rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    var inputs = rows[rowIndex].querySelectorAll("input");
    var notebookEntry = record.entries[rowIndex] || { day: "", amount: "" };
    inputs[0].value = notebookEntry.day;
    inputs[1].value = notebookEntry.amount;
  }
}

// Met à jour la fiche de la page de gauche du carnet
// Affiche les informations du locataire sélectionné dans le carnet.
function updateNotebookPage(index) {
  saveActiveNotebook();
  activeTenantIndex = index;
  var t = tenants[index];
  loadNotebook(index);
  document.getElementById("sheetName").textContent = t.fullName;
  document.getElementById("sheetContact").textContent = t.phone + " — " + t.emergency;
  document.getElementById("sheetResidence").textContent = t.residenceOpen;
  document.getElementById("sheetRent").textContent = t.rentSummary;
  document.getElementById("sheetCaution").textContent = t.cautionOpen;
  document.getElementById("sheetId").textContent = t.idDocSheet;
  syncTerminationButton();
  renderRightSidebar();
}
// Affiche les actions disponibles selon l'état du contrat.
function syncTerminationButton() {
  var tenant = tenants[activeTenantIndex];
  var active = isTenantActive(tenant);
  terminateContractBtn.disabled = !active;
  terminateContractBtn.textContent = function () {
    if (active) {
      return "Rompre le contrat";
    } else {
      return "Contrat rompu";
    }
  }();
  terminateContractBtn.setAttribute("aria-label", function () {
    if (active) {
      return "Rompre le contrat de " + tenant.fullName;
    } else {
      return "Le contrat de " + tenant.fullName + " est rompu";
    }
  }());
}

// Rendu de la colonne de droite selon l'état du carnet (fermé vs ouvert)
// Affiche les listes et les actions adaptées à l'état du carnet.
function renderRightSidebar() {
  var userIcon = '<span class="icon-glyph" aria-hidden="true">♙</span>';
  var shieldIcon = '<span class="icon-glyph" aria-hidden="true">◆</span>';
  var depositTotals = {};
  for (var depositIndex = 0; depositIndex < tenants.length; depositIndex += 1) {
    var depositTenant = tenants[depositIndex];
    var currency = depositTenant.depositCurrency || "USD";
    depositTotals[currency] = (depositTotals[currency] || 0) + Number(depositTenant.cautionClosed || 0);
  }
  var depositTotalLabel = "";
  for (var currencyName in depositTotals) {
    if (Object.prototype.hasOwnProperty.call(depositTotals, currencyName)) {
      if (depositTotalLabel) depositTotalLabel += " • ";
      depositTotalLabel += escapeHTML(formatMoney(depositTotals[currencyName], currencyName));
    }
  }
  var depositBreakdown = function () {
    var _source17 = tenants,
      _result17 = [];
    for (var _index17 = 0; _index17 < _source17.length; _index17++) {
      var _item17 = _source17[_index17];
      var tenant = _item17;
      var _callbackResult17 = function () {
        return escapeHTML(tenant.shortName) + " " + escapeHTML(formatMoney(tenant.cautionClosed, tenant.depositCurrency || "USD"));
      }();
      _result17.push(_callbackResult17);
    }
    return _result17;
  }().join(" • ");
  if (!isNotebookOpen) {
    // ÉTAT 1 : CARNET FERMÉ (Image 1)
    rightSidebar.innerHTML = "\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">".concat(userIcon, "</div>\n              <h2 class=\"card-title\">Nombre de locataires</h2>\n              <span class=\"tenant-count\" aria-label=\"").concat(tenants.length, " locataires\">").concat(tenants.length, "</span>\n            </div>\n            <div class=\"tenant-search-controls\">\n              <label class=\"tenant-search-field\">\n                <span class=\"visually-hidden\">Rechercher par nom, matricule ou téléphone</span>\n                <span class=\"tenant-search-icon\" aria-hidden=\"true\">⌕</span>\n                <input id=\"tenantSearchInput\" type=\"search\" value=\"").concat(escapeHTML(tenantSearchQuery), "\" placeholder=\"Nom, matricule, téléphone...\" autocomplete=\"off\" />\n              </label>\n              <label class=\"tenant-filter-field\">\n                <span class=\"visually-hidden\">Filtrer les locataires par statut</span>\n                <select id=\"tenantStatusFilter\">\n                  <option value=\"all\" ").concat(function () {
      if (tenantStatusFilter === "all") {
        return "selected";
      } else {
        return "";
      }
    }(), ">Tous</option>\n                  <option value=\"active\" ").concat(function () {
      if (tenantStatusFilter === "active") {
        return "selected";
      } else {
        return "";
      }
    }(), ">Actifs</option>\n                  <option value=\"inactive\" ").concat(function () {
      if (tenantStatusFilter === "inactive") {
        return "selected";
      } else {
        return "";
      }
    }(), ">Inactifs</option>\n                </select>\n              </label>\n            </div>\n            <div class=\"tenant-results-summary\"><span id=\"tenantResultCount\"></span></div>\n            <div class=\"tenant-list\" id=\"closedTenantList\"></div>\n          </div>\n\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">").concat(userIcon, "</div>\n              <h2 class=\"card-title\">Signalement locataire</h2>\n            </div>\n            <div class=\"tenant-list\">\n              ").concat(function () {
      var _source18 = tenants,
        _result18 = [];
      for (var _index18 = 0; _index18 < _source18.length; _index18++) {
        var _item18 = _source18[_index18];
        var idx = _index18;
        var t = _item18;
        var _callbackResult18 = function () {
          return "\n                <div class=\"tenant-row\" onclick=\"selectAndOpenTenant(".concat(idx, ")\">\n                  <div class=\"tenant-left\">\n                    <div class=\"avatar-circle\">").concat(escapeHTML(t.initials), "</div>\n                    <div class=\"tenant-meta\">\n                      <div class=\"tenant-name\">").concat(escapeHTML(function () {
            if (idx === 2) {
              return t.shortName;
            } else {
              return t.incident;
            }
          }()), "</div>\n                      <div class=\"tenant-sub\">").concat(escapeHTML(function () {
            if (idx === 2) {
              return "Immeuble Étoile • Carte électeur • A0129834712";
            } else {
              return t.phone + " • " + t.idDoc;
            }
          }()), "</div>\n                    </div>\n                  </div>\n                </div>\n              ");
        }();
        _result18.push(_callbackResult18);
      }
      return _result18;
    }().join(""), "\n            </div>\n          </div>\n\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">").concat(shieldIcon, "</div>\n              <h2 class=\"card-title\">Dépôt de garantie Total</h2>\n            </div>\n            <div class=\"deposit-total-box\">\n              <div class=\"deposit-amount\">").concat(depositTotalLabel, "</div>\n              <div class=\"deposit-breakdown\">").concat(depositBreakdown, "</div>\n            </div>\n          </div>\n        ");
    rightSidebar.querySelector(".info-card").classList.add("tenant-overview-card");
    renderClosedTenantRows();
  } else {
    // ÉTAT 2 : CARNET OUVERT (Image 2)
    rightSidebar.innerHTML = "\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">".concat(userIcon, "</div>\n              <h2 class=\"card-title\">État de loyer</h2>\n              <button type=\"button\" class=\"view-all-tenants-btn\" data-open-all-tenants aria-haspopup=\"dialog\">\n                Voir tout <span aria-hidden=\"true\">↗</span>\n              </button>\n            </div>\n            <div class=\"tenant-list\">\n              ").concat(function () {
      var _source19 = tenants,
        _result19 = [];
      for (var _index19 = 0; _index19 < _source19.length; _index19++) {
        var _item19 = _source19[_index19];
        var idx = _index19;
        var t = _item19;
        var _callbackResult19 = function () {
          return "\n                <div class=\"tenant-row ".concat(function () {
            if (idx === activeTenantIndex) {
              return "selected-tenant";
            } else {
              return "";
            }
          }(), "\" onclick=\"updateNotebookPage(").concat(idx, ")\">\n                  <div class=\"tenant-left\">\n                    <div class=\"avatar-circle\">").concat(escapeHTML(t.initials), "</div>\n                    <div class=\"tenant-meta\">\n                      <div class=\"tenant-name-line\">\n                        <div class=\"tenant-name\">").concat(escapeHTML(t.fullName), "</div>\n                        <span class=\"tenant-status ").concat(function () {
            if (isTenantActive(t)) {
              return "tenant-status--active";
            } else {
              return "tenant-status--inactive";
            }
          }(), "\">").concat(function () {
            if (isTenantActive(t)) {
              return "Actif";
            } else {
              return "Inactif";
            }
          }(), "</span>\n                      </div>\n                      <div class=\"tenant-sub\">").concat(escapeHTML(t.residenceClosed), "</div>\n                    </div>\n                  </div>\n                </div>\n              ");
        }();
        _result19.push(_callbackResult19);
      }
      return _result19;
    }().join(""), "\n            </div>\n          </div>\n\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">").concat(userIcon, "</div>\n              <h2 class=\"card-title\">Signalement Locataire</h2>\n            </div>\n            <div class=\"tenant-list\">\n              ").concat(function () {
      var _source20 = tenants,
        _result20 = [];
      for (var _index20 = 0; _index20 < _source20.length; _index20++) {
        var _item20 = _source20[_index20];
        var idx = _index20;
        var t = _item20;
        var _callbackResult20 = function () {
          return "\n                <div class=\"tenant-row ".concat(function () {
            if (idx === activeTenantIndex) {
              return "selected-tenant";
            } else {
              return "";
            }
          }(), "\" onclick=\"updateNotebookPage(").concat(idx, ")\">\n                  <div class=\"tenant-left\">\n                    <div class=\"avatar-circle\">").concat(escapeHTML(t.initials), "</div>\n                    <div class=\"tenant-meta\">\n                      <div class=\"tenant-name\">").concat(escapeHTML(t.shortName), "</div>\n                      <div class=\"tenant-sub\">").concat(escapeHTML("".concat(t.phone, " • ").concat(t.idDoc)), "</div>\n                    </div>\n                  </div>\n                </div>\n              ");
        }();
        _result20.push(_callbackResult20);
      }
      return _result20;
    }().join(""), "\n            </div>\n          </div>\n\n          <div class=\"info-card\">\n            <div class=\"card-header-row\">\n              <div class=\"card-header-icon\">").concat(shieldIcon, "</div>\n              <h2 class=\"card-title\">Caution & Actions</h2>\n            </div>\n            <div class=\"tenant-list\">\n              ").concat(function () {
      var _source21 = tenants,
        _result21 = [];
      for (var _index21 = 0; _index21 < _source21.length; _index21++) {
        var _item21 = _source21[_index21];
        var idx = _index21;
        var t = _item21;
        var _callbackResult21 = function () {
          return "\n                <div class=\"tenant-row ".concat(function () {
            if (idx === activeTenantIndex) {
              return "selected-tenant";
            } else {
              return "";
            }
          }(), "\">\n                  <div class=\"tenant-left\" onclick=\"updateNotebookPage(").concat(idx, ")\">\n                    <div class=\"avatar-circle\">").concat(escapeHTML(t.initials), "</div>\n                    <div class=\"tenant-meta\">\n                      <div class=\"tenant-name\">").concat(escapeHTML(t.fullName), "</div>\n                      <div class=\"tenant-sub\">Caution : ").concat(escapeHTML(t.cautionOpen), "</div>\n                    </div>\n                  </div>\n                  <div class=\"row-actions\">\n                    <button type=\"button\" class=\"btn-fiche\" data-show-tenant-details=\"").concat(idx, "\">👁 Fiche</button>\n                    <button type=\"button\" class=\"btn-cloturer\" data-open-termination=\"").concat(idx, "\" ").concat(function () {
            if (isTenantActive(t)) {
              return "";
            } else {
              return "disabled";
            }
          }(), ">").concat(function () {
            if (isTenantActive(t)) {
              return "Clôturer";
            } else {
              return "Inactif";
            }
          }(), "</button>\n                  </div>\n                </div>\n              ");
        }();
        _result21.push(_callbackResult21);
      }
      return _result21;
    }().join(""), "\n            </div>\n          </div>\n        ");
  }
  var signalementCard = rightSidebar.children[1];
  if (signalementCard) {
    var signalementTitle = signalementCard.querySelector(".card-title");
    if (signalementTitle && signalementTitle.textContent.toLowerCase().indexOf("signalement") !== -1) {
      rightSidebar.removeChild(signalementCard);
    }
  }
}
function openTenantDetailView(kicker, title, html) {
  tenantDetailEyebrow.textContent = kicker;
  tenantDetailTitle.textContent = title;
  tenantDetailContent.innerHTML = html;
  tenantDetailDialog.classList.remove("is-closing");
  if (!tenantDetailDialog.open) tenantDetailDialog.showModal();
}
// Présente la fiche détaillée du locataire dans une fenêtre.
function showTenantDetails(index, returnToAll) {
  var tenant = tenants[index];
  if (!tenant) return;
  var status = "Actif";
  var statusClass = "tenant-status--active";
  if (!isTenantActive(tenant)) {
    status = "Contrat rompu";
    statusClass = "tenant-status--inactive";
  }
  var details = [
    ["Statut du contrat", "<span class=\"tenant-status " + statusClass + "\">" + status + "</span>"],
    ["Numéro de contrat", escapeHTML(tenant.contractNumber || "—")],
    ["Matricule", escapeHTML(tenant.matricule || "—")],
    ["Téléphone", escapeHTML(tenant.phone || "—")],
    ["Résidence", escapeHTML(tenant.residenceOpen || "—")],
    ["Loyer", escapeHTML(tenant.rentSummary || "—")],
    ["Dépôt de garantie", escapeHTML(tenant.cautionOpen || "—")],
    ["Pièce d’identité", escapeHTML(tenant.idDocSheet || tenant.idDoc || "—")]
  ];
  var detailRows = "";
  for (var detailIndex = 0; detailIndex < details.length; detailIndex += 1) {
    detailRows += "<div class=\"tenant-detail-field\"><span>" + details[detailIndex][0] +
      "</span><strong>" + details[detailIndex][1] + "</strong></div>";
  }
  var backButton = "";
  if (returnToAll) backButton = '<button type="button" class="tenant-detail-secondary" data-back-to-all>← Tous les locataires</button>';
  var html = "<div class=\"tenant-detail-overview\">" +
    "<div class=\"tenant-detail-avatar\">" + escapeHTML(tenant.initials || "♙") + "</div>" +
    "<div><p>Fiche du locataire</p><strong>" + escapeHTML(tenant.shortName || tenant.fullName) + "</strong></div></div>" +
    "<div class=\"tenant-detail-grid\">" + detailRows + "</div>" +
    "<div class=\"tenant-detail-actions\">" + backButton +
    "<button type=\"button\" class=\"tenant-detail-secondary\" data-edit-tenant=\"" + index + "\">Modifier</button>" +
    "<button type=\"button\" class=\"tenant-detail-secondary\" data-delete-tenant=\"" + index + "\">Supprimer</button>" +
    "<button type=\"button\" class=\"tenant-detail-primary\" data-open-tenant-book=\"" + index + "\">" +
    "Ouvrir dans le carnet <span aria-hidden=\"true\">→</span></button></div>";
  openTenantDetailView("DOSSIER LOCATAIRE", tenant.fullName, html);
}
// Affiche la liste complète des locataires dans une fenêtre.
function showAllTenants() {
  var rows = "";
  for (var tenantIndex = 0; tenantIndex < tenants.length; tenantIndex += 1) {
    var tenant = tenants[tenantIndex];
    var status = "Inactif";
    var statusClass = "tenant-status--inactive";
    if (isTenantActive(tenant)) {
      status = "Actif";
      statusClass = "tenant-status--active";
    }
    rows += "<article class=\"tenant-all-row\"><div class=\"tenant-all-avatar\">" +
      escapeHTML(tenant.initials || "♙") + "</div><div class=\"tenant-all-meta\"><strong>" +
      escapeHTML(tenant.fullName || tenant.shortName || "Locataire") + "</strong><span>" +
      escapeHTML(tenant.residenceClosed || "Résidence non renseignée") + "</span></div>" +
      "<span class=\"tenant-status " + statusClass + "\">" + status + "</span>" +
      "<div class=\"tenant-all-actions\">" +
      "<button type=\"button\" class=\"tenant-all-view-button\" data-show-tenant-details=\"" +
      tenantIndex + "\">Voir la fiche <span aria-hidden=\"true\">↗</span></button>" +
      "<button type=\"button\" class=\"tenant-all-view-button\" data-edit-tenant=\"" + tenantIndex + "\">Modifier</button>" +
      "<button type=\"button\" class=\"tenant-all-view-button\" data-delete-tenant=\"" + tenantIndex + "\">Supprimer</button></div></article>";
  }
  if (!tenants.length) rows = '<p class="tenant-dialog-empty">Aucun locataire n’est enregistré pour le moment.</p>';
  else rows = '<div class="tenant-all-list">' + rows + "</div>";
  openTenantDetailView("ÉTAT DE LOYER", "Tous les locataires · " + tenants.length, rows);
}
// Demande confirmation avant de rompre le contrat sélectionné.
function showTerminationConfirmation(index) {
  var tenant = tenants[index];
  if (!tenant || !isTenantActive(tenant)) return;
  openTenantDetailView("GESTION DU CONTRAT", "Rompre le contrat ?", "\n          <div class=\"tenant-termination-notice\">\n            <span class=\"tenant-termination-icon\" aria-hidden=\"true\">!</span>\n            <div><strong>".concat(escapeHTML(tenant.fullName), "</strong><p>Le contrat sera marqué comme rompu. Le dossier et son historique seront conservés dans les locataires inactifs.</p></div>\n          </div>\n          <p class=\"tenant-dialog-error\" data-tenant-dialog-error role=\"alert\" hidden></p>\n          <div class=\"tenant-detail-actions\">\n            <button type=\"button\" class=\"tenant-detail-secondary\" data-close-tenant-detail>Garder le contrat</button>\n            <button type=\"button\" class=\"tenant-termination-button\" data-confirm-termination=\"").concat(index, "\">Confirmer la rupture</button>\n          </div>\n        "));
}
// Enregistre la rupture du contrat et actualise les vues.
function confirmTenantTermination(index) {
  var tenant = tenants[index];
  var error = tenantDetailContent.querySelector("[data-tenant-dialog-error]");
  if (!tenant || !isTenantActive(tenant)) return;
  if (typeof tenant.contractNumber !== "string" || !tenant.contractNumber.trim()) {
    error.textContent = "Ce dossier ne contient pas de numéro de contrat exploitable.";
    error.hidden = false;
    return;
  }
  var terminatedContractNumbers = [];
  var contractFound = false;
  for (var contractIndex = 0; contractIndex < savedTerminatedContracts.length; contractIndex += 1) {
    terminatedContractNumbers.push(savedTerminatedContracts[contractIndex]);
    if (savedTerminatedContracts[contractIndex] === tenant.contractNumber) contractFound = true;
  }
  if (!contractFound) terminatedContractNumbers.push(tenant.contractNumber);
  // Sauvegarde les contrats rompus.
  localStorage.setItem(terminatedContractStorageKey, JSON.stringify(terminatedContractNumbers));
  savedTerminatedContracts = terminatedContractNumbers;
  terminatedContracts = terminatedContractNumbers;
  tenant.status = "inactive";
  tenant.contract = { number: tenant.contractNumber, status: "Résilié" };
  localStorage.setItem(tenantStorageKey, JSON.stringify(tenants));
  syncTerminationButton();
  renderRightSidebar();
  openTenantDetailView("DOSSIER ARCHIVÉ", "Contrat rompu", "\n          <div class=\"tenant-termination-success\">\n            <span aria-hidden=\"true\">✓</span>\n            <p>Le contrat de <strong>".concat(escapeHTML(tenant.fullName), "</strong> est rompu. Son dossier reste disponible dans la liste des locataires inactifs.</p>\n          </div>\n          <div class=\"tenant-detail-actions\">\n            <button type=\"button\" class=\"tenant-detail-secondary\" data-close-tenant-detail>Terminé</button>\n            <button type=\"button\" class=\"tenant-detail-primary\" data-show-all-tenants>Voir tous les locataires <span aria-hidden=\"true\">→</span></button>\n          </div>\n        "));
}
function closeTenantDetailDialog() {
  if (tenantDetailDialog.open) tenantDetailDialog.classList.add("is-closing");
}

// Fonctions d'ouverture et de fermeture du carnet
function openNotebook() {
  if (isNotebookOpen) return;
  window.clearTimeout(notebookClosingTimer);
  notebookClosingTimer = null;
  notebookWrapper.classList.remove("notebook-entering");
  isNotebookOpen = true;
  notebookWrapper.classList.remove("is-closing");
  notebookWrapper.classList.add("is-open");
  document.body.classList.add("carnet-ouvert");
  renderRightSidebar();
}
function closeNotebook(e) {
  if (e) e.stopPropagation();
  if (!isNotebookOpen) return;
  saveActiveNotebook();
  if (!syncNotebookPayments()) return;
  isNotebookOpen = false;
  notebookWrapper.classList.remove("is-open");
  notebookWrapper.classList.add("is-closing");
  document.body.classList.remove("carnet-ouvert");
  renderRightSidebar();
  window.clearTimeout(notebookClosingTimer);
  var closingDuration = 1000;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) closingDuration = 20;
  notebookClosingTimer = window.setTimeout(function () {
    notebookWrapper.classList.remove("is-closing");
    notebookClosingTimer = null;
  }, closingDuration);
}
function selectAndOpenTenant(idx) {
  updateNotebookPage(idx);
  openNotebook();
}

// Écouteurs d'événements
notebookWrapper.addEventListener("animationend", function (event) {
  if (event.target === notebookWrapper && event.animationName === "locataire-book-enter") {
    notebookWrapper.classList.remove("notebook-entering");
  }
});
notebookWrapper.addEventListener("click", function () {
  if (!isNotebookOpen) openNotebook();
});
notebookWrapper.addEventListener("keydown", function (e) {
  if ((e.key === "Enter" || e.key === " ") && !isNotebookOpen) {
    e.preventDefault();
    openNotebook();
  }
});
closeBookBtn.addEventListener("click", closeNotebook);
resetHomeBtn.addEventListener("click", closeNotebook);
terminateContractBtn.addEventListener("click", function () {
  return showTerminationConfirmation(activeTenantIndex);
});

// Active l’onglet choisi et désactive les autres.
function bindTenantTab(button) {
  button.addEventListener("click", function () {
    var buttons = document.querySelectorAll(".tab-pill[data-tab]");
    for (var tabIndex = 0; tabIndex < buttons.length; tabIndex += 1) {
      buttons[tabIndex].classList.remove("active");
    }
    button.classList.add("active");
  });
}
var tenantTabButtons = document.querySelectorAll(".tab-pill[data-tab]");
for (var tabIndex = 0; tabIndex < tenantTabButtons.length; tabIndex += 1) {
  bindTenantTab(tenantTabButtons[tabIndex]);
}
openAddTenantBtn.addEventListener("click", function () {
  openTenantModal();
});
addTenantForm.addEventListener("submit", saveNewTenant);
utilityTableBody.addEventListener("change", saveActiveNotebook);
notebookYear.addEventListener("change", function () {
  saveActiveNotebook();
  notebookRecords[activeTenantIndex].year = notebookYear.value;
  activeNotebookYear = notebookYear.value;
  loadNotebook(activeTenantIndex);
});
tenantMatriculeInput.addEventListener("input", function () {
  tenantMatriculeInput.setCustomValidity("");
});
document.getElementById("closeTenantModalBtn").addEventListener("click", closeTenantModal);
document.getElementById("cancelTenantModalBtn").addEventListener("click", closeTenantModal);
tenantModal.addEventListener("click", function (event) {
  if (event.target === tenantModal) closeTenantModal();
});
rightSidebar.addEventListener("click", function (event) {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest("[data-open-all-tenants]")) {
    showAllTenants();
    return;
  }
  var detailsButton = event.target.closest("[data-show-tenant-details]");
  if (detailsButton) {
    showTenantDetails(Number(detailsButton.dataset.showTenantDetails));
    return;
  }
  var terminationButton = event.target.closest("[data-open-termination]");
  if (terminationButton) {
    showTerminationConfirmation(Number(terminationButton.dataset.openTermination));
  }
});
tenantDetailContent.addEventListener("click", function (event) {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest("[data-show-all-tenants]")) {
    showAllTenants();
    return;
  }
  if (event.target.closest("[data-back-to-all]")) {
    showAllTenants();
    return;
  }
  if (event.target.closest("[data-close-tenant-detail]")) {
    closeTenantDetailDialog();
    return;
  }
  var editButton = event.target.closest("[data-edit-tenant]");
  if (editButton) {
    var editIndex = Number(editButton.dataset.editTenant);
    tenantDetailDialog.close();
    tenantDetailDialog.classList.remove("is-closing");
    openTenantModal(editIndex);
    return;
  }
  var deleteButton = event.target.closest("[data-delete-tenant]");
  if (deleteButton) {
    deleteTenant(Number(deleteButton.dataset.deleteTenant));
    return;
  }
  var detailsButton = event.target.closest("[data-show-tenant-details]");
  if (detailsButton) {
    showTenantDetails(Number(detailsButton.dataset.showTenantDetails), true);
    return;
  }
  var notebookButton = event.target.closest("[data-open-tenant-book]");
  if (notebookButton) {
    updateNotebookPage(Number(notebookButton.dataset.openTenantBook));
    openNotebook();
    closeTenantDetailDialog();
    return;
  }
  var terminationButton = event.target.closest("[data-confirm-termination]");
  if (terminationButton) {
    confirmTenantTermination(Number(terminationButton.dataset.confirmTermination));
  }
});
tenantDetailClose.addEventListener("click", closeTenantDetailDialog);
tenantDetailDialog.addEventListener("cancel", function (event) {
  event.preventDefault();
  closeTenantDetailDialog();
});
tenantDetailDialog.addEventListener("click", function (event) {
  if (event.target === tenantDetailDialog) closeTenantDetailDialog();
});
tenantDetailDialog.addEventListener("animationend", function (event) {
  if (event.target === tenantDetailDialog && event.animationName === "tenant-detail-dialog-out") {
    tenantDetailDialog.close();
    tenantDetailDialog.classList.remove("is-closing");
  }
});
rightSidebar.addEventListener("input", function (event) {
  if (event.target.id !== "tenantSearchInput") return;
  tenantSearchQuery = event.target.value;
  renderClosedTenantRows();
});
rightSidebar.addEventListener("change", function (event) {
  if (event.target.id !== "tenantStatusFilter") return;
  tenantStatusFilter = event.target.value;
  renderClosedTenantRows();
});

// Initialisation
window.addEventListener("storage", function (event) {
  if (event.key === "tenants" || event.key === "residences" ||
      event.key === "biens" || event.key === "payments" || event.key === "invoices") {
    window.location.reload();
  }
});
updateNotebookPage(0);
