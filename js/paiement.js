// 1. Récupère le texte enregistré dans localStorage.
var savedPayments = localStorage.getItem('payments');
var defaultPayments = [{
  id: 'REC-2026-001',
  tenant: 'Jonathan Mbala',
  property: 'Les Palmiers — Appt A1',
  month: 'Déc. 2026',
  amount: 400,
  expectedAmount: 400,
  dueAmount: 0,
  rentDueDay: 5,
  status: 'Payé',
  date: '03 Déc. 2026',
  method: 'Virement bancaire'
}, {
  id: 'REC-2026-002',
  tenant: 'Sarah Mbuyi',
  property: 'Les Palmiers — Appt A2',
  month: 'Déc. 2026',
  amount: 200,
  expectedAmount: 350,
  dueAmount: 150,
  rentDueDay: 10,
  status: 'Partiel',
  date: '05 Déc. 2026',
  method: 'Mobile Money'
}, {
  id: 'DUE-2026-003',
  tenant: 'Hervé Lumumba',
  property: 'Immeuble Étoile — Appt 3B',
  month: 'Déc. 2026',
  amount: 0,
  expectedAmount: 600,
  dueAmount: 600,
  rentDueDay: 1,
  status: 'En retard',
  date: '01 Déc. 2026',
  method: ''
}];
// JSON.parse transforme le texte enregistré en liste utilisable.
var payments = defaultPayments;
if (savedPayments) payments = JSON.parse(savedPayments);

// Si rien n'est enregistré, JSON.stringify transforme la liste en texte.
if (!savedPayments) {
  localStorage.setItem('payments', JSON.stringify(payments));
}
var paymentDataChanged = false;
for (var paymentMigrationIndex = 0; paymentMigrationIndex < payments.length; paymentMigrationIndex += 1) {
  if (payments[paymentMigrationIndex].id === "DUE-2026-003" &&
      payments[paymentMigrationIndex].property === "Appt 3B") {
    payments[paymentMigrationIndex].property = "Immeuble Étoile — Appt 3B";
    paymentDataChanged = true;
  }
  if (payments[paymentMigrationIndex].id === "DUE-2026-003" &&
      payments[paymentMigrationIndex].date === "10 Déc. 2026") {
    payments[paymentMigrationIndex].date = "01 Déc. 2026";
    paymentDataChanged = true;
  }
}
if (paymentDataChanged) localStorage.setItem('payments', JSON.stringify(payments));
var totalCollected = 0;
for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
  totalCollected += payments[paymentIndex].amount || 0;
}

// État de l'interface
var searchQuery = '';
var activeStatusFilter = 'Tous';
var sortField = null;
var sortDirection = 'asc';
var currentPage = 1;
var rowsPerPage = 3; // Affiche trois cartes de paiement par page
var paymentTenants = [];
var paymentProperties = [];
var editingPaymentId = null;
window.addEventListener("storage", function (event) {
  if (event.key === "payments" || event.key === "tenants" ||
      event.key === "biens" || event.key === "residences") {
    window.location.reload();
  }
});

// 2. INITIALISATION AU CHARGEMENT DU DOM
document.addEventListener('DOMContentLoaded', function () {
  initHeroTilt3D();
  initRippleEffects();
  initModalsAndDropdowns();

  // Animation compteur du total encaissé
  animateCounter('kpi-amount', 0, totalCollected, 1100);
  renderCollectedSummary();

  // Premier rendu des cartes de paiement
  renderPaymentCards();
});

// 3. ANIMATION COMPTEUR NUMÉRIQUE FLUIDE
function animateCounter(elementId, start, end, duration) {
  var el = document.getElementById(elementId);
  if (!el) return;
  var startTime = performance.now();
  function step(now) {
    var elapsed = now - startTime;
    var progress = Math.min(elapsed / duration, 1);
    var easeOut = 1 - Math.pow(1 - progress, 4);
    var current = Math.round(start + (end - start) * easeOut);
    el.textContent = formatMoney(current);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = formatMoney(end);
    }
  }
  requestAnimationFrame(step);
}
function formatMoney(value) {
  return Number(value || 0).toLocaleString("fr-FR") + " $";
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character];
  });
}
function getNextReceiptId() {
  var currentYear = new Date().getFullYear();
  var prefix = "REC-" + currentYear + "-";
  var receiptCount = 0;
  for (var i = 0; i < payments.length; i += 1) {
    if (payments[i].id && payments[i].id.indexOf(prefix) === 0) receiptCount += 1;
  }
  var nextId = prefix + String(receiptCount + 1).padStart(3, '0');
  while (true) {
    var idExists = false;
    for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
      if (payments[paymentIndex].id === nextId) idExists = true;
    }
    if (!idExists) break;
    receiptCount += 1;
    nextId = prefix + String(receiptCount + 1).padStart(3, '0');
  }
  return nextId;
}
function addPaymentProperty(id, label, monthlyRent, rentDueDay) {
  if (!label) return;
  for (var i = 0; i < paymentProperties.length; i += 1) {
    if (paymentProperties[i].label === label) {
      if (!Number.isFinite(paymentProperties[i].monthlyRent) && Number.isFinite(monthlyRent)) {
        paymentProperties[i].monthlyRent = monthlyRent;
      }
      if (!Number.isSafeInteger(paymentProperties[i].rentDueDay) &&
          Number.isSafeInteger(rentDueDay)) {
        paymentProperties[i].rentDueDay = rentDueDay;
      }
      return;
    }
  }
  paymentProperties.push({
    id: id || "property-" + label,
    label,
    monthlyRent,
    rentDueDay
  });
}
function setDefaultPaymentDueDate() {
  var propertyLabel = document.getElementById("field-property").value;
  var monthParts = document.getElementById("field-month").value.split("-");
  if (monthParts.length !== 2) return;
  var year = Number(monthParts[0]);
  var monthNumber = Number(monthParts[1]);
  if (!year || monthNumber < 1 || monthNumber > 12) return;

  var rentDueDay = 5;
  for (var propertyIndex = 0; propertyIndex < paymentProperties.length; propertyIndex += 1) {
    if (paymentProperties[propertyIndex].label === propertyLabel &&
        Number.isSafeInteger(paymentProperties[propertyIndex].rentDueDay)) {
      rentDueDay = paymentProperties[propertyIndex].rentDueDay;
    }
  }
  var dueDate = new Date(year, monthNumber - 1, rentDueDay);
  var dueMonth = String(dueDate.getMonth() + 1);
  var dueDay = String(dueDate.getDate());
  if (dueMonth.length < 2) dueMonth = "0" + dueMonth;
  if (dueDay.length < 2) dueDay = "0" + dueDay;
  document.getElementById("field-due-date").value =
    dueDate.getFullYear() + "-" + dueMonth + "-" + dueDay;
}
function getTenantMonthlyRent(tenant) {
  if (Number.isFinite(tenant.rent)) return tenant.rent;
  var rentText = "";
  if (typeof tenant.rentSummary === "string") rentText = tenant.rentSummary;
  if (rentText.indexOf("USD") === -1) return null;
  var rentMatch = rentText.match(/[0-9]+(?:[.,][0-9]+)?/);
  if (!rentMatch) return null;
  return Number(rentMatch[0].replace(",", "."));
}
function formatPaymentMonth(monthValue) {
  var monthNames = [
    "Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin",
    "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."
  ];
  var parts = monthValue.split("-");
  var monthNumber = Number(parts[1]);
  if (monthNumber < 1 || monthNumber > 12) return monthValue;
  return monthNames[monthNumber - 1] + " " + parts[0];
}
function loadPaymentOptions() {
  paymentTenants = [];
  paymentProperties = [];
  var savedTenantsText = localStorage.getItem("tenants");
  var savedTenantsList = [];
  if (savedTenantsText) savedTenantsList = JSON.parse(savedTenantsText);
  if (Array.isArray(savedTenantsList)) {
    for (var i = 0; i < savedTenantsList.length; i += 1) {
      var tenant = savedTenantsList[i];
      if (!tenant || tenant.status === "inactive") continue;
      var tenantName = tenant.fullName || tenant.name;
      if (typeof tenantName !== "string" || !tenantName.trim()) continue;
      var tenantId = tenant.id;
      if (tenantId === undefined || tenantId === null || !String(tenantId).trim()) tenantId = tenantName;
      var monthlyRent = getTenantMonthlyRent(tenant);
      var rentDueDay = Number(tenant.rentDueDay);
      for (var defaultPaymentIndex = 0; defaultPaymentIndex < defaultPayments.length; defaultPaymentIndex += 1) {
        if (defaultPayments[defaultPaymentIndex].tenant === tenantName) {
          if (!Number.isFinite(monthlyRent)) {
            monthlyRent = defaultPayments[defaultPaymentIndex].expectedAmount;
          }
          if (!Number.isSafeInteger(rentDueDay)) {
            rentDueDay = defaultPayments[defaultPaymentIndex].rentDueDay;
          }
        }
      }
      if (!Number.isSafeInteger(rentDueDay) || rentDueDay < 1 || rentDueDay > 28) rentDueDay = 5;
      paymentTenants.push({
        id: String(tenantId),
        name: tenantName.trim(),
        residence: tenant.residenceOpen || "",
        rent: monthlyRent,
        rentDueDay: rentDueDay
      });
    }
  }
  if (paymentTenants.length === 0) {
    for (var defaultIndex = 0; defaultIndex < defaultPayments.length; defaultIndex += 1) {
      var defaultPayment = defaultPayments[defaultIndex];
      var tenantExists = false;
      for (var existingIndex = 0; existingIndex < paymentTenants.length; existingIndex += 1) {
        if (paymentTenants[existingIndex].name === defaultPayment.tenant) tenantExists = true;
      }
      if (!tenantExists) {
        paymentTenants.push({
          id: defaultPayment.tenant,
          name: defaultPayment.tenant,
          residence: defaultPayment.property,
          rent: defaultPayment.expectedAmount,
          rentDueDay: defaultPayment.rentDueDay
        });
      }
    }
  }

  for (var tenantIndex = 0; tenantIndex < paymentTenants.length; tenantIndex += 1) {
    var assignedResidence = paymentTenants[tenantIndex].residence;
    if (assignedResidence && assignedResidence !== "Résidence non renseignée") {
      addPaymentProperty(
        "tenant-property-" + paymentTenants[tenantIndex].id,
        assignedResidence,
        paymentTenants[tenantIndex].rent,
        paymentTenants[tenantIndex].rentDueDay
      );
    }
  }

  var tenantSelect = document.getElementById("field-tenant");
  var propertySelect = document.getElementById("field-property");
  tenantSelect.innerHTML = '<option value="">Choisir un locataire existant</option>';
  propertySelect.innerHTML = '<option value="">Choisir un bien existant</option>';
  for (var optionIndex = 0; optionIndex < paymentTenants.length; optionIndex += 1) {
    var tenantOption = document.createElement("option");
    tenantOption.value = paymentTenants[optionIndex].id;
    tenantOption.textContent = paymentTenants[optionIndex].name;
    tenantSelect.appendChild(tenantOption);
  }
  for (var residenceOptionIndex = 0; residenceOptionIndex < paymentProperties.length; residenceOptionIndex += 1) {
    var propertyOption = document.createElement("option");
    propertyOption.value = paymentProperties[residenceOptionIndex].label;
    propertyOption.textContent = paymentProperties[residenceOptionIndex].label;
    propertySelect.appendChild(propertyOption);
  }
}
function getSelectedPaymentTenant() {
  var tenantId = document.getElementById("field-tenant").value;
  for (var i = 0; i < paymentTenants.length; i += 1) {
    if (paymentTenants[i].id === tenantId) return paymentTenants[i];
  }
  return null;
}
function getExpectedPaymentAmount(tenant, propertyLabel) {
  if (tenant && tenant.residence === propertyLabel && Number.isFinite(tenant.rent)) {
    return tenant.rent;
  }
  for (var i = 0; i < paymentProperties.length; i += 1) {
    if (paymentProperties[i].label === propertyLabel && Number.isFinite(paymentProperties[i].monthlyRent)) {
      return paymentProperties[i].monthlyRent;
    }
  }
  if (tenant && Number.isFinite(tenant.rent)) return tenant.rent;
  for (var paymentIndex = 0; paymentIndex < payments.length; paymentIndex += 1) {
    var payment = payments[paymentIndex];
    if (payment && payment.property === propertyLabel &&
        payment.tenant === tenant.name && Number.isFinite(payment.expectedAmount)) {
      return payment.expectedAmount;
    }
  }
  return null;
}
function showTenantPaymentProperty(tenant) {
  var propertySelect = document.getElementById("field-property");
  propertySelect.innerHTML = '<option value="">Aucun logement attribué</option>';
  propertySelect.disabled = true;
  if (!tenant || !tenant.residence) return;

  for (var i = 0; i < paymentProperties.length; i += 1) {
    if (paymentProperties[i].label === tenant.residence) {
      var option = document.createElement("option");
      option.value = tenant.residence;
      option.textContent = tenant.residence;
      propertySelect.appendChild(option);
      propertySelect.value = tenant.residence;
      propertySelect.disabled = false;
      return;
    }
  }
}
function renderCollectedSummary() {
  var expectedRent = 0;
  var paidTenants = 0;
  var lateTenants = 0;
  for (var i = 0; i < payments.length; i += 1) {
    expectedRent += payments[i].expectedAmount || 0;
    if (payments[i].status === 'Payé') paidTenants += 1;
    if (payments[i].status === 'Partiel' || payments[i].status === 'En retard') lateTenants += 1;
  }
  document.getElementById('expected-rent-amount').textContent = formatMoney(expectedRent);
  document.getElementById('outstanding-rent-amount').textContent = formatMoney(Math.max(expectedRent - totalCollected, 0));
  document.getElementById('paid-tenant-count').textContent = paidTenants + " locataire";
  if (paidTenants !== 1) document.getElementById('paid-tenant-count').textContent += "s";
  document.getElementById('late-tenant-count').textContent = lateTenants + " locataire";
  if (lateTenants !== 1) document.getElementById('late-tenant-count').textContent += "s";
}

// 4. RENDU DES CARTES (RECHERCHE, FILTRE, TRI & PAGINATION)
function renderPaymentCards() {
  var grid = document.getElementById('payments-grid');
  var infoEl = document.getElementById('pagination-info');

  // Filtrage
  var filtered = [];
  var query = searchQuery.toLowerCase();
  for (var filterIndex = 0; filterIndex < payments.length; filterIndex += 1) {
    var candidate = payments[filterIndex];
    if (!candidate) continue;
    var candidateId = String(candidate.id || "").toLowerCase();
    var candidateTenant = String(candidate.tenant || "").toLowerCase();
    var candidateProperty = String(candidate.property || "").toLowerCase();
    var candidateMonth = String(candidate.month || "").toLowerCase();
    var matchesQuery = candidateId.indexOf(query) !== -1 ||
      candidateTenant.indexOf(query) !== -1 ||
      candidateProperty.indexOf(query) !== -1 ||
      candidateMonth.indexOf(query) !== -1;
    var matchesStatus = activeStatusFilter === 'Tous' || candidate.status === activeStatusFilter;
    if (matchesQuery && matchesStatus) filtered.push(candidate);
  }

  // Tri par colonne
  if (sortField) {
    for (var left = 0; left < filtered.length; left += 1) {
      for (var right = left + 1; right < filtered.length; right += 1) {
        var valueLeft = filtered[left][sortField];
        var valueRight = filtered[right][sortField];
        if (typeof valueLeft === 'string') valueLeft = valueLeft.toLowerCase();
        if (typeof valueRight === 'string') valueRight = valueRight.toLowerCase();
        var shouldSwap = valueLeft > valueRight;
        if (sortDirection === 'desc') shouldSwap = valueLeft < valueRight;
        if (shouldSwap) {
          var temporaryPayment = filtered[left];
          filtered[left] = filtered[right];
          filtered[right] = temporaryPayment;
        }
      }
    }
  }

  // Calcul pagination
  var totalResults = filtered.length;
  var totalPages = Math.max(1, Math.ceil(totalResults / rowsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;
  var startIdx = (currentPage - 1) * rowsPerPage;
  var endIdx = Math.min(startIdx + rowsPerPage, totalResults);
  var visibleRows = [];
  for (var visibleIndex = startIdx; visibleIndex < endIdx; visibleIndex += 1) {
    visibleRows.push(filtered[visibleIndex]);
  }

  // Cartes de paiement de la page courante
  if (visibleRows.length === 0) {
    grid.innerHTML = '<div class="carte-interface payment-cards-empty" role="status">Aucun reçu trouvé pour ces critères.</div>';
  } else {
    var cardsHtml = '';
    for (var cardIndex = 0; cardIndex < visibleRows.length; cardIndex += 1) {
      var row = visibleRows[cardIndex];
      var badgeMarkup = '';
      if (row.status === 'Payé') {
        badgeMarkup = '<span class="status-pill status-pill--paid">Payé</span>';
      } else if (row.status === 'Partiel') {
        badgeMarkup = '<span class="status-pill status-pill--partial">Partiel</span>';
      } else {
        badgeMarkup = '<span class="status-pill status-pill--overdue">En retard</span>';
      }
      var expectedAmount = 'À préciser';
      if (Number.isFinite(row.expectedAmount)) expectedAmount = formatMoney(row.expectedAmount);
      var balanceText = 'Solde à préciser';
      if (Number.isFinite(row.dueAmount)) balanceText = 'Solde réglé';
      if (row.dueAmount > 0) balanceText = 'Reste à payer · ' + formatMoney(row.dueAmount);
      var actionsMarkup = '<span class="payment-entry-no-receipt">Quittance en attente</span>';
      if (row.amount > 0) {
        actionsMarkup = '<div class="actions-cell">' +
          '<button type="button" class="action-icon-btn" onclick="openReceiptPreview(\'' + row.id + '\')" aria-label="Aperçu de la quittance ' + escapeHTML(row.id) + '" title="Aperçu de la quittance">Voir</button>' +
          '<button type="button" class="action-icon-btn" id="dl-btn-' + escapeHTML(row.id) + '" onclick="downloadReceiptFile(\'' + row.id + '\', this)" aria-label="Télécharger le reçu ' + escapeHTML(row.id) + '" title="Télécharger le reçu">↓</button></div>';
      }
      actionsMarkup = '<div class="actions-cell">' +
        '<button type="button" class="action-icon-btn" data-edit-payment="' + escapeHTML(row.id) + '">Modifier</button>' +
        '<button type="button" class="action-icon-btn" data-delete-payment="' + escapeHTML(row.id) + '">Supprimer</button>' +
        (row.amount > 0
          ? '<button type="button" class="action-icon-btn" onclick="openReceiptPreview(\'' + row.id + '\')">Voir reçu</button>'
          : '') + '</div>';
      var referenceLabel = 'Échéance';
      var dateLabel = 'Échéance le';
      var dueClass = '';
      if (row.amount > 0) {
        referenceLabel = 'Quittance';
        dateLabel = 'Reçu le';
      }
      if (row.dueAmount > 0) dueClass = 'is-due';
      cardsHtml += '<article class="carte-interface payment-entry-card">' +
        '<div class="payment-entry-header"><div class="payment-entry-reference"><span class="payment-entry-eyebrow">' + referenceLabel +
        '</span><strong class="payment-entry-id">' + escapeHTML(row.id) + '</strong></div>' + badgeMarkup + '</div>' +
        '<div><span class="payment-entry-eyebrow">Locataire</span><h3 class="payment-entry-tenant">' + escapeHTML(row.tenant) +
        '</h3><p class="payment-entry-property">' + escapeHTML(row.property) + '</p></div>' +
        '<div class="payment-entry-details"><div class="payment-entry-detail"><span class="payment-entry-detail-label">Loyer mensuel</span><strong class="payment-entry-detail-value">' +
        expectedAmount + '</strong></div><div class="payment-entry-detail payment-entry-detail--amount"><span class="payment-entry-detail-label">Encaissé</span><strong class="payment-entry-detail-value cell-amount">' +
        formatMoney(row.amount) + '</strong></div></div><div class="payment-entry-balance ' + dueClass + '"><span>' + balanceText +
        '</span><span class="payment-entry-month">' + escapeHTML(row.month) + '</span></div><div class="payment-entry-footer"><span class="payment-entry-date">' +
        dateLabel + ' ' + escapeHTML(row.date) + '</span>' + actionsMarkup + '</div></article>';
    }
    grid.innerHTML = cardsHtml;
  }

  // Texte compteur résultats
  if (totalResults === 0) {
    infoEl.textContent = 'Affichage de 0 sur 0 résultat';
  } else {
    infoEl.textContent = 'Affichage de ' + (startIdx + 1) + ' à ' + endIdx + ' sur ' + totalResults + ' résultat';
    if (totalResults > 1) infoEl.textContent += 's';
  }
  renderPaginationControls(totalPages);
}
function renderPaginationControls(totalPages) {
  var container = document.getElementById('pagination-controls');
  var previousDisabled = '';
  if (currentPage === 1) previousDisabled = 'disabled';
  var html = '<button type="button" class="page-btn" ' + previousDisabled + ' onclick="goToPage(' + (currentPage - 1) + ')" aria-label="Page précédente">&lsaquo;</button>';
  for (var p = 1; p <= totalPages; p++) {
    var pageClass = '';
    if (p === currentPage) pageClass = 'is-active';
    html += '<button type="button" class="page-btn ' + pageClass + '" onclick="goToPage(' + p + ')">' + p + '</button>';
  }
  var nextDisabled = '';
  if (currentPage === totalPages) nextDisabled = 'disabled';
  html += '<button type="button" class="page-btn" ' + nextDisabled + ' onclick="goToPage(' + (currentPage + 1) + ')" aria-label="Page suivante">&rsaquo;</button>';
  container.innerHTML = html;
}
function goToPage(page) {
  currentPage = page;
  renderPaymentCards();
}

// 5. EFFET PARALLAXE / INCLINAISON 3D SUR LA CARTE PHOTO CENTRALE
function initHeroTilt3D() {
  var card = document.getElementById('hero-photo-card');
  if (!card) return;
  card.addEventListener('mousemove', function (e) {
    var rect = card.getBoundingClientRect();
    var normX = (e.clientX - rect.left) / rect.width - 0.5;
    var normY = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = "rotateY(" + normX * 8 + "deg) rotateX(" + -normY * 8 + "deg) scale(1.015)";
  });
  card.addEventListener('mouseleave', function () {
    card.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
  });
}

// 8. EFFET RIPPLE (ONDE TACTILE) SUR LES BOUTONS
function initRippleEffects() {
  document.addEventListener('click', function (e) {
    var host = e.target.closest('.ripple-host');
    if (!host) return;
    var circle = document.createElement('span');
    var diameter = Math.max(host.clientWidth, host.clientHeight);
    var radius = diameter / 2;
    var rect = host.getBoundingClientRect();
    circle.style.width = circle.style.height = diameter + "px";
    circle.style.left = e.clientX - rect.left - radius + "px";
    circle.style.top = e.clientY - rect.top - radius + "px";
    circle.classList.add('ripple-wave');
    var existing = host.querySelector('.ripple-wave');
    if (existing) existing.remove();
    host.appendChild(circle);
    setTimeout(function () {
      return circle.remove();
    }, 650);
  });
}

// 9. MODALES, RECHERCHE, TRI & FILTRES
function initModalsAndDropdowns() {
  loadPaymentOptions();
  var paymentTenantSelect = document.getElementById("field-tenant");
  var paymentPropertySelect = document.getElementById("field-property");
  var paymentFormError = document.getElementById("payment-form-error");
  paymentTenantSelect.addEventListener("change", function () {
    var tenant = getSelectedPaymentTenant();
    paymentFormError.textContent = "";
    showTenantPaymentProperty(tenant);
    if (tenant && Number.isFinite(tenant.rent)) {
      document.getElementById("field-amount").value = tenant.rent;
    } else {
      document.getElementById("field-amount").value = "";
    }
    setDefaultPaymentDueDate();
    if (tenant && !tenant.residence) {
      paymentFormError.textContent = "Attribuez d’abord un logement à ce locataire dans la page Locataires.";
    }
  });
  paymentPropertySelect.addEventListener("change", function () {
    paymentFormError.textContent = "";
  });

  document.getElementById('btn-show-payment-history').addEventListener('click', function () {
    document.getElementById('history-card-section').scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  });

  // Recherche temps réel
  document.getElementById('search-input').addEventListener('input', function (e) {
    searchQuery = e.target.value.trim();
    currentPage = 1;
    renderPaymentCards();
  });

  // Tri colonnes
  (function () {
    var _source8 = document.querySelectorAll('.th-sortable');
    for (var _index8 = 0; _index8 < _source8.length; _index8++) {
      var _item8 = _source8[_index8];
      var _index8 = _index8;
      var _source8 = _source8;
      (function () {
        var button = _item8;
        (function () {
          button.addEventListener('click', function () {
            var field = button.dataset.sort;
            if (sortField === field) {
              sortDirection = function () {
                if (sortDirection === 'asc') {
                  return 'desc';
                } else {
                  return 'asc';
                }
              }();
            } else {
              sortField = field;
              sortDirection = 'asc';
            }
            (function () {
              var _source9 = document.querySelectorAll('.th-sortable');
              for (var _index9 = 0; _index9 < _source9.length; _index9++) {
                var _item9 = _source9[_index9];
                var _index9 = _index9;
                var _source9 = _source9;
                (function () {
                  var sortButton = _item9;
                  (function () {
                    sortButton.classList.remove('is-sorted');
                    sortButton.setAttribute('aria-pressed', 'false');
                  })();
                })();
              }
            })();
            button.classList.add('is-sorted');
            button.setAttribute('aria-pressed', 'true');
            (function () {
              var _source0 = document.querySelectorAll('.sort-arrow');
              for (var _index0 = 0; _index0 < _source0.length; _index0++) {
                var _item0 = _source0[_index0];
                var _index0 = _index0;
                var _source0 = _source0;
                (function () {
                  var el = _item0;
                  (function () {
                    return el.textContent = '↕';
                  })();
                })();
              }
            })();
            var indicator = document.getElementById("sort-" + field);
            if (indicator) indicator.textContent = function () {
              if (sortDirection === 'asc') {
                return '↑';
              } else {
                return '↓';
              }
            }();
            renderPaymentCards();
          });
        })();
      })();
    }
  })();

  // Menu déroulant filtre statut
  var filterBtn = document.getElementById('filter-toggle-btn');
  var filterMenu = document.getElementById('filter-menu');
  filterBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    filterMenu.classList.toggle('is-open');
  });
  (function () {
    var _source1 = document.querySelectorAll('.filter-option');
    for (var _index1 = 0; _index1 < _source1.length; _index1++) {
      var _item1 = _source1[_index1];
      var _index1 = _index1;
      var _source1 = _source1;
      (function () {
        var opt = _item1;
        (function () {
          opt.addEventListener('click', function () {
            activeStatusFilter = opt.dataset.status;
            document.getElementById('filter-current-label').textContent = activeStatusFilter;
            (function () {
              var _source10 = document.querySelectorAll('.filter-option');
              for (var _index10 = 0; _index10 < _source10.length; _index10++) {
                var _item10 = _source10[_index10];
                var _index10 = _index10;
                var _source10 = _source10;
                (function () {
                  var o = _item10;
                  (function () {
                    o.classList.remove('is-selected');
                    o.innerHTML = o.textContent.replace(' ✓', '');
                  })();
                })();
              }
            })();
            opt.classList.add('is-selected');
            opt.innerHTML = opt.textContent + " <span>✓</span>";
            filterMenu.classList.remove('is-open');
            currentPage = 1;
            renderPaymentCards();
          });
        })();
      })();
    }
  })();

  // Menu déroulant profil
  var avatarBtn = document.getElementById('avatar-menu-btn');
  var profileDrop = document.getElementById('profile-dropdown');
  if (avatarBtn && profileDrop) {
    avatarBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var opened = profileDrop.classList.toggle('is-open');
      avatarBtn.setAttribute('aria-expanded', opened);
    });
  }

  // Fermeture des menus au clic extérieur
  document.addEventListener('click', function () {
    filterMenu.classList.remove('is-open');
    if (profileDrop) profileDrop.classList.remove('is-open');
  });

  // Ouverture / Fermeture Modale Nouveau Paiement
  document.getElementById('btn-open-payment').addEventListener('click', openPaymentModal);
  document.getElementById('close-payment-modal').addEventListener('click', closePaymentModal);
  document.getElementById('cancel-payment-modal').addEventListener('click', closePaymentModal);
  document.getElementById('field-property').addEventListener('change', setDefaultPaymentDueDate);
  document.getElementById('field-month').addEventListener('change', setDefaultPaymentDueDate);
  document.getElementById('payment-modal').addEventListener('click', function (e) {
    if (e.target.id === 'payment-modal') closePaymentModal();
  });
  document.getElementById('payments-grid').addEventListener('click', function (event) {
    var editButton = event.target.closest("[data-edit-payment]");
    if (editButton) {
      openEditPayment(editButton.dataset.editPayment);
      return;
    }
    var deleteButton = event.target.closest("[data-delete-payment]");
    if (deleteButton) deletePayment(deleteButton.dataset.deletePayment);
  });

  // Soumission du formulaire Nouveau Paiement
  document.getElementById('new-payment-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var selectedTenant = getSelectedPaymentTenant();
    var propertyLabel = paymentPropertySelect.value;
    var monthValue = document.getElementById('field-month').value;
    var month = formatPaymentMonth(monthValue);
    var amount = Number(document.getElementById('field-amount').value);
    if (!selectedTenant || !propertyLabel || !monthValue || !Number.isFinite(amount) || amount <= 0) {
      paymentFormError.textContent = "Choisissez un locataire, un bien et un montant valide.";
      return;
    }
    var expectedAmount = getExpectedPaymentAmount(selectedTenant, propertyLabel);
    if (!Number.isFinite(expectedAmount) || expectedAmount <= 0) {
      paymentFormError.textContent = "Le loyer mensuel de ce bien n’est pas renseigné. Ajoutez-le dans la page Résidences.";
      return;
    }
    var propertyId = "";
    for (var propertyIndex = 0; propertyIndex < paymentProperties.length; propertyIndex += 1) {
      if (paymentProperties[propertyIndex].label === propertyLabel) {
        propertyId = paymentProperties[propertyIndex].id;
        break;
      }
    }
    var status = "Partiel";
    if (amount >= expectedAmount) status = "Payé";
    if (amount === 0) status = "En retard";
    var oldPayment = null;
    var oldPaymentIndex = -1;
    for (var oldIndex = 0; oldIndex < payments.length; oldIndex += 1) {
      if (String(payments[oldIndex].id) === String(editingPaymentId)) {
        oldPayment = payments[oldIndex];
        oldPaymentIndex = oldIndex;
        break;
      }
    }
    var nextId = getNextReceiptId();
    if (oldPayment) nextId = oldPayment.id;
    var newReceipt = {
      id: nextId,
      tenantId: oldPayment && !oldPayment.tenantId ? "" : selectedTenant.id,
      tenant: selectedTenant.name,
      propertyId,
      property: propertyLabel,
      month,
      amount,
      expectedAmount,
      dueAmount: Math.max(expectedAmount - amount, 0),
      status,
      dueDate: document.getElementById('field-due-date').value,
      date: oldPayment ? oldPayment.date : new Date().toLocaleDateString("fr-FR"),
      method: oldPayment ? oldPayment.method : 'Carte sans contact (TPE)'
    };
    if (oldPayment) payments[oldPaymentIndex] = newReceipt;
    else payments.unshift(newReceipt);
    // Sauvegarde la nouvelle liste après un paiement.
    localStorage.setItem('payments', JSON.stringify(payments));
    var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    if (status === "Payé") {
      notifications.unshift({
        type: "success",
        title: selectedTenant.name + " a payé " + formatMoney(amount),
        detail: "Loyer reçu pour " + month,
        date: new Date().toISOString()
      });
    } else {
      notifications.unshift({
        type: "reminder",
        title: "Paiement de loyer partiel : " + selectedTenant.name,
        detail: "Reste " + formatMoney(newReceipt.dueAmount) + " · échéance " +
          newReceipt.dueDate,
        date: new Date().toISOString()
      });
    }
    localStorage.setItem("notifications", JSON.stringify(notifications));

    // Mise à jour animée du total KPI
    var oldTotal = totalCollected;
    totalCollected = 0;
    for (var totalIndex = 0; totalIndex < payments.length; totalIndex += 1) {
      totalCollected += Number(payments[totalIndex].amount || 0);
    }
    animateCounter('kpi-amount', oldTotal, totalCollected, 900);
    renderCollectedSummary();
    document.getElementById('new-payment-form').reset();
    paymentFormError.textContent = "";
    closePaymentModal();
    editingPaymentId = null;
    currentPage = 1;
    renderPaymentCards();
    if (oldPayment) showToast("Paiement " + nextId + " modifié.");
    else showToast("Paiement " + nextId + " (" + formatMoney(amount) + ") enregistré !");
  });

  // Fermeture Modale Quittance
  document.getElementById('close-receipt-modal').addEventListener('click', function () {
    document.getElementById('receipt-modal').classList.remove('is-open');
  });
  document.getElementById('receipt-modal').addEventListener('click', function (e) {
    if (e.target.id === 'receipt-modal') {
      document.getElementById('receipt-modal').classList.remove('is-open');
    }
  });
}
function openPaymentModal() {
  editingPaymentId = null;
  loadPaymentOptions();
  var paymentFormError = document.getElementById("payment-form-error");
  paymentFormError.textContent = "";
  document.getElementById("new-payment-form").reset();
  var now = new Date();
  var monthNumber = String(now.getMonth() + 1);
  if (monthNumber.length < 2) monthNumber = "0" + monthNumber;
  document.getElementById("field-month").value = now.getFullYear() + "-" + monthNumber;
  document.getElementById("field-property").innerHTML =
    '<option value="">Choisir un locataire d’abord</option>';
  document.getElementById("field-property").disabled = true;
  if (paymentTenants.length === 0) {
    paymentFormError.textContent = "Ajoutez d’abord un locataire dans la page Locataire.";
  } else if (paymentProperties.length === 0) {
    paymentFormError.textContent = "Ajoutez d’abord un bien dans la page Résidences.";
  }
  var nextCode = getNextReceiptId();
  document.getElementById('next-receipt-number').textContent = "REÇU " + nextCode;
  document.getElementById("field-due-date").value = "";
  document.getElementById('payment-modal').classList.add('is-open');
  document.getElementById("payment-modal-title").textContent = "Enregistrer un paiement";
  document.getElementById("save-payment-button").textContent = "Valider l'encaissement";
  setTimeout(function () {
    return document.getElementById('field-tenant').focus();
  }, 120);
}
function openEditPayment(paymentId) {
  var payment = null;
  for (var i = 0; i < payments.length; i += 1) {
    if (String(payments[i].id) === String(paymentId)) payment = payments[i];
  }
  if (!payment) return;
  openPaymentModal();
  editingPaymentId = payment.id;
  var tenantSelect = document.getElementById("field-tenant");
  var tenantId = String(payment.tenantId || "");
  var tenantFound = false;
  for (var tenantIndex = 0; tenantIndex < paymentTenants.length; tenantIndex += 1) {
    if (paymentTenants[tenantIndex].id === tenantId ||
        (!tenantId && paymentTenants[tenantIndex].name === payment.tenant)) {
      tenantId = paymentTenants[tenantIndex].id;
      tenantFound = true;
      break;
    }
  }
  if (!tenantFound) {
    tenantId = String(payment.tenantId || "historique-" + payment.id);
    paymentTenants.push({
      id: tenantId,
      name: payment.tenant,
      residence: payment.property,
      rent: payment.expectedAmount,
      rentDueDay: payment.rentDueDay || 5
    });
    var tenantOption = document.createElement("option");
    tenantOption.value = tenantId;
    tenantOption.textContent = payment.tenant + " (historique)";
    tenantSelect.appendChild(tenantOption);
    addPaymentProperty(payment.propertyId, payment.property, payment.expectedAmount, payment.rentDueDay || 5);
  }
  tenantSelect.value = tenantId;
  var selectedTenant = null;
  for (var selectedIndex = 0; selectedIndex < paymentTenants.length; selectedIndex += 1) {
    if (paymentTenants[selectedIndex].id === tenantId) selectedTenant = paymentTenants[selectedIndex];
  }
  showTenantPaymentProperty(selectedTenant);
  var propertySelect = document.getElementById("field-property");
  var existingPropertyOption = null;
  for (var propertyIndex = 0; propertyIndex < propertySelect.options.length; propertyIndex += 1) {
    if (propertySelect.options[propertyIndex].value === payment.property) {
      existingPropertyOption = propertySelect.options[propertyIndex];
    }
  }
  if (!existingPropertyOption) {
    existingPropertyOption = document.createElement("option");
    existingPropertyOption.value = payment.property;
    existingPropertyOption.textContent = payment.property;
    propertySelect.appendChild(existingPropertyOption);
  }
  propertySelect.disabled = false;
  propertySelect.value = payment.property;
  document.getElementById("field-amount").value = payment.amount;
  document.getElementById("field-month").value = getPaymentMonthInput(payment.month);
  if (payment.dueDate) document.getElementById("field-due-date").value = payment.dueDate;
  else setDefaultPaymentDueDate();
  document.getElementById("payment-modal-title").textContent = "Modifier le paiement";
  document.getElementById("save-payment-button").textContent = "Enregistrer les modifications";
  document.getElementById("next-receipt-number").textContent = "REÇU " + payment.id;
}
function getPaymentMonthInput(monthText) {
  var names = ["jan", "fév", "fev", "mar", "avr", "mai", "jun", "jui", "aoû", "aou", "sep", "oct", "nov", "déc", "dec"];
  var numbers = [1, 2, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 12];
  var normalized = String(monthText || "").toLocaleLowerCase("fr");
  var yearMatch = normalized.match(/\d{4}/);
  if (!yearMatch) return "";
  for (var i = 0; i < names.length; i += 1) {
    if (normalized.indexOf(names[i]) === 0) {
      return yearMatch[0] + "-" + String(numbers[i]).padStart(2, "0");
    }
  }
  return "";
}
function deletePayment(paymentId) {
  var paymentIndex = -1;
  for (var i = 0; i < payments.length; i += 1) {
    if (String(payments[i].id) === String(paymentId)) paymentIndex = i;
  }
  if (paymentIndex < 0) return;
  if (!window.confirm("Supprimer définitivement le paiement " + paymentId + " ?")) return;
  payments.splice(paymentIndex, 1);
  localStorage.setItem("payments", JSON.stringify(payments));
  totalCollected = 0;
  for (var totalIndex = 0; totalIndex < payments.length; totalIndex += 1) {
    totalCollected += Number(payments[totalIndex].amount || 0);
  }
  animateCounter("kpi-amount", Number(document.getElementById("kpi-amount").textContent.replace(/[^\d]/g, "")), totalCollected, 700);
  renderCollectedSummary();
  renderPaymentCards();
  showToast("Paiement supprimé.");
}
function closePaymentModal() {
  document.getElementById('payment-modal').classList.remove('is-open');
}

// 10. APERÇU & TÉLÉCHARGEMENT DE QUITTANCE
function openReceiptPreview(receiptId) {
  var item = null;
  for (var i = 0; i < payments.length; i += 1) {
    if (payments[i].id === receiptId) {
      item = payments[i];
      break;
    }
  }
  if (!item || item.amount <= 0) return;
  document.getElementById('receipt-modal-kicker').textContent = "QUITTANCE " + item.id + " • " + item.date;
  var isPartial = item.status === 'Partiel';
  var balanceText = function () {
    if (Number.isFinite(item.dueAmount)) {
      return formatMoney(item.dueAmount);
    } else {
      return 'à préciser';
    }
  }();
  var statusClass = "";
  var statusLabel = "Acquitté";
  var receiptNote = "Ce document atteste la réception du loyer indiqué pour la période concernée.";
  if (isPartial) {
    statusClass = "is-partial";
    statusLabel = "Paiement partiel";
    receiptNote = "Ce document atteste un paiement partiel. Solde restant à régler : " + balanceText + ".";
  }
  var receiptHtml = "\n                <article class=\"receipt-document\">\n                    <header class=\"receipt-document-header\">\n                        <div class=\"receipt-brand\">\n                            <img src=\"images/logo.png\" alt=\"Logo\" class=\"receipt-brand-mark\" />\n                            <div>\n                                <strong class=\"receipt-brand-name\">Propify</strong>\n                                <span class=\"receipt-brand-caption\">GESTION IMMOBILIÈRE</span>\n                            </div>\n                        </div>\n                        <span class=\"receipt-status-stamp " + statusClass + "\">" + statusLabel + "</span>\n                    </header>\n\n                    <div class=\"receipt-document-title\">\n                        <span>JUSTIFICATIF DE PAIEMENT</span>\n                        <h2>Quittance de loyer</h2>\n                        <p class=\"receipt-document-reference\">Référence " + escapeHTML(item.id) + "</p>\n                    </div>\n\n                    <div class=\"receipt-detail-grid\">\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Locataire</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.tenant) + "</strong>\n                        </div>\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Bien loué</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.property) + "</strong>\n                        </div>\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Période concernée</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.month) + "</strong>\n                        </div>\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Mode de règlement</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.method) + "</strong>\n                        </div>\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Date d'émission</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.date) + "</strong>\n                        </div>\n                        <div class=\"receipt-detail\">\n                            <span class=\"receipt-detail-label\">Statut</span>\n                            <strong class=\"receipt-detail-value\">" + escapeHTML(item.status) + "</strong>\n                        </div>\n                    </div>\n\n                    <div class=\"receipt-total-row\">\n                        <div>\n                            <span class=\"receipt-total-label\">Montant encaissé</span>\n                            <span class=\"receipt-total-period\">" + escapeHTML(item.month) + "</span>\n                        </div>\n                        <strong class=\"receipt-total-amount\">" + formatMoney(item.amount) + "</strong>\n                    </div>\n\n                    <p class=\"receipt-document-note\">\n                        " + receiptNote + "\n                    </p>\n\n                    <footer class=\"receipt-document-footer\">\n                        <span>Document généré par Propify · " + escapeHTML(item.date) + "</span>\n                        <span class=\"receipt-signature\">Signature / cachet</span>\n                    </footer>\n                </article>\n            ";
  document.getElementById('receipt-sheet-content').innerHTML = receiptHtml;
  document.getElementById('modal-download-receipt').onclick = function () {
    return downloadReceiptFile(item.id);
  };
  document.getElementById('receipt-modal').classList.add('is-open');
}
function downloadReceiptFile(receiptId, btnElement) {
  var item = null;
  for (var i = 0; i < payments.length; i += 1) {
    if (payments[i].id === receiptId) {
      item = payments[i];
      break;
    }
  }
  if (!item) return;
  var lines = [
    '==============================================',
    '             QUITTANCE DE LOYER               ',
    '==============================================',
    'Numéro de reçu   : ' + item.id,
    "Date d'émission  : " + item.date,
    'Locataire        : ' + item.tenant,
    'Bien immobilier  : ' + item.property,
    'Mois concerné    : ' + item.month,
    'Montant réglé    : ' + formatMoney(item.amount),
    'Statut           : ' + item.status,
    'Mode de règlement: ' + item.method
  ];
  if (item.status === 'Partiel') {
    var dueText = 'À préciser';
    if (Number.isFinite(item.dueAmount)) dueText = formatMoney(item.dueAmount);
    lines.push('Solde restant    : ' + dueText);
  }
  lines.push('==============================================', 'Document généré par Propify.');
  var textContent = lines.join('\n');
  var blob = new Blob([textContent], {
    type: 'text/plain;charset=utf-8'
  });
  var url = URL.createObjectURL(blob);
  var link = document.createElement('a');
  link.href = url;
  link.download = "Quittance_" + item.id + "_" + item.tenant.replace(/\s+/g, '_') + ".txt";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  // Micro-animation coche verte sur le bouton téléchargé
  if (btnElement) {
    var originalHTML = btnElement.innerHTML;
    btnElement.classList.add('is-downloaded');
    btnElement.innerHTML = '✓';
    setTimeout(function () {
      btnElement.classList.remove('is-downloaded');
      btnElement.innerHTML = originalHTML;
    }, 1500);
  }
  showToast("Quittance " + item.id + " téléchargée");
}

// 11. SYSTÈME DE TOASTS ANIMÉS
function showToast(message) {
  var stack = document.getElementById('toast-stack');
  var toast = document.createElement('div');
  toast.className = 'toast-item';
  toast.innerHTML = "\n                <span class=\"toast-badge\">✓</span>\n                <span>" + message + "</span>\n            ";
  stack.appendChild(toast);
  requestAnimationFrame(function () {
    return toast.classList.add('is-shown');
  });
  setTimeout(function () {
    toast.classList.remove('is-shown');
    setTimeout(function () {
      return toast.remove();
    }, 320);
  }, 3000);
}
