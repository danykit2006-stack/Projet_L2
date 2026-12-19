 // Données des locataires issues des deux maquettes
    const tenants = [
      {
        initials: "MJ",
        contractNumber: "CTR-001",
        shortName: "MBALA",
        fullName: "MBALA Kabeya Jonathan",
        residenceClosed: "Les Palmiers — A1 • 400 USD /mois",
        residenceOpen: "Les Palmiers — Appt A1",
        rentSummary: "400 USD / Mensuelle — Bail 1 an — Éch. le 5",
        phone: "+243 812 345 678",
        emergency: "Urgence : Hélène Kabeya",
        cautionClosed: 800,
        cautionOpen: "600 USD",
        idDoc: "Carte électeur • 30981245789",
        idDocSheet: "Carte électeur N° 30981245789",
        incident: "MBALA - Fuite salle de bain • Statut : En cours"
      },
      {
        initials: "MS",
        contractNumber: "CTR-002",
        shortName: "MBUYI",
        fullName: "MBUYI Tshilombo Sarah",
        residenceClosed: "Les Palmiers — A2 • 350 USD /mois",
        residenceOpen: "Les Palmiers — Appt A2",
        rentSummary: "350 USD / Mensuelle — Bail 1 an — Éch. le 10",
        phone: "+243 998 765 432",
        emergency: "Urgence : Patrick Mbuyi",
        cautionClosed: 700,
        cautionOpen: "700 USD",
        idDoc: "Passeport • OP0982341",
        idDocSheet: "Passeport N° OP0982341",
        incident: "MBUYI - Prise électrique • Statut : Ouvert"
      },
      {
        initials: "LH",
        contractNumber: "CTR-003",
        shortName: "LUMUMBA",
        fullName: "LUMUMBA Kanku Hervé",
        residenceClosed: "Immeuble Étoile • 3B • 600 USD /mois",
        residenceOpen: "Immeuble Étoile — Appt 3B",
        rentSummary: "600 USD / Mensuelle — Bail 2 ans — Éch. le 1",
        phone: "+243 824 111 222",
        emergency: "Urgence : Chantal Lumumba",
        cautionClosed: 1200,
        cautionOpen: "1200 USD",
        idDoc: "Carte électeur • A0129834712",
        idDocSheet: "Carte électeur N° A0129834712",
        incident: "LUMUMBA — Immeuble Étoile • Carte électeur • A0129834712"
      }
    ];

    const tenantStorageKey = "locataire_page_tenants";
    const savedTenants = JSON.parse(localStorage.getItem(tenantStorageKey) || "[]");
    if (!Array.isArray(savedTenants)) {
      throw new TypeError("Les locataires enregistrés localement doivent être une liste.");
    }
    tenants.push(...savedTenants);

    const terminatedContractStorageKey = "locataire_page_terminated_contracts";
    const savedTerminatedContracts = JSON.parse(localStorage.getItem(terminatedContractStorageKey) || "[]");
    if (!Array.isArray(savedTerminatedContracts) || savedTerminatedContracts.some((contractNumber) => typeof contractNumber !== "string")) {
      throw new TypeError("Les contrats rompus localement doivent être une liste de numéros de contrat.");
    }
    const terminatedContracts = new Set(savedTerminatedContracts);
    tenants.forEach((tenant) => {
      if (terminatedContracts.has(tenant.contractNumber)) {
        tenant.status = "inactive";
        tenant.contract = { ...tenant.contract, number: tenant.contractNumber, status: "Résilié" };
      }
    });

    let isNotebookOpen = false;
    let activeTenantIndex = 0;
    let tenantSearchQuery = "";
    let tenantStatusFilter = "all";

    const notebookWrapper = document.getElementById("notebookWrapper");
    const closeBookBtn = document.getElementById("closeBookBtn");
    const terminateContractBtn = document.getElementById("terminateContractBtn");
    const resetHomeBtn = document.getElementById("resetHomeBtn");
    const rightSidebar = document.getElementById("rightSidebar");
    const utilityTableBody = document.getElementById("utilityTableBody");
    const notebookYear = document.getElementById("notebookYear");
    const openAddTenantBtn = document.getElementById("openAddTenantBtn");
    const tenantModal = document.getElementById("tenantModal");
    const addTenantForm = document.getElementById("addTenantForm");
    const tenantFormError = document.getElementById("tenantFormError");
    const tenantMatriculeInput = document.getElementById("newTenantMatricule");
    const tenantDetailDialog = document.getElementById("tenantDetailDialog");
    const tenantDetailEyebrow = document.getElementById("tenantDetailEyebrow");
    const tenantDetailTitle = document.getElementById("tenantDetailTitle");
    const tenantDetailContent = document.getElementById("tenantDetailContent");
    const tenantDetailClose = document.getElementById("tenantDetailClose");

    notebookYear.value = new Date().getFullYear();

    // Génération des 12 lignes du carnet, sans champs de signature
    const months = [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];

    months.forEach((month) => {
      const tr = document.createElement("tr");

      const dateCell = tr.insertCell();
      const dateInput = document.createElement("input");
      dateInput.className = "utility-entry";
      dateInput.type = "date";
      dateInput.min = "1";
      dateInput.max = "31";
      dateInput.step = "1";
      dateInput.placeholder = "—";
      dateInput.setAttribute("aria-label", `Jour payé en ${month}`);
      dateCell.appendChild(dateInput);

      const monthCell = tr.insertCell();
      monthCell.textContent = month;

      const amountCell = tr.insertCell();
      const amountInput = document.createElement("input");
      amountInput.className = "utility-entry";
      amountInput.type = "number";
      amountInput.min = "0";
      amountInput.step = "1";
      amountInput.placeholder = "—";
      amountInput.setAttribute("aria-label", `Montant payé en ${month}, en dollars américains`);
      amountCell.appendChild(amountInput);

      utilityTableBody.appendChild(tr);
    });

    const notebookRecords = tenants.map(() => ({
      year: notebookYear.value,
      entries: months.map(() => ({ day: "", amount: "" }))
    }));

    function escapeHTML(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]);
    }

    function formatMoney(amount, currency) {
      return `${Number(amount || 0).toLocaleString("fr-FR")} ${currency}`;
    }

    function normalizeTenantSearch(value) {
      return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("fr")
        .replace(/[^a-z0-9]/g, "");
    }

    function isTenantActive(tenant) {
      return tenant.status !== "inactive";
    }

    function getFilteredTenants() {
      const query = normalizeTenantSearch(tenantSearchQuery);
      return tenants
        .map((tenant, index) => ({ tenant, index }))
        .filter(({ tenant }) => {
          const matchesStatus = tenantStatusFilter === "all"
            || (tenantStatusFilter === "active" && isTenantActive(tenant))
            || (tenantStatusFilter === "inactive" && !isTenantActive(tenant));
          const searchableValues = [
            tenant.fullName,
            tenant.shortName,
            tenant.matricule,
            tenant.contractNumber,
            tenant.phone
          ];
          const matchesQuery = !query || searchableValues.some(
            (value) => normalizeTenantSearch(value).includes(query)
          );
          return matchesStatus && matchesQuery;
        });
    }

    function renderClosedTenantRows() {
      const filteredTenants = getFilteredTenants();
      const tenantList = document.getElementById("closedTenantList");
      const resultCount = document.getElementById("tenantResultCount");
      if (!tenantList || !resultCount) return;

      resultCount.textContent = `${filteredTenants.length} résultat${filteredTenants.length > 1 ? "s" : ""}`;
      tenantList.innerHTML = filteredTenants.length
        ? filteredTenants.map(({ tenant, index }) => `
            <div class="tenant-row" onclick="selectAndOpenTenant(${index})">
              <div class="tenant-left">
                <div class="avatar-circle">${escapeHTML(tenant.initials)}</div>
                <div class="tenant-meta">
                  <div class="tenant-name-line">
                    <div class="tenant-name">${escapeHTML(tenant.fullName)}</div>
                    <span class="tenant-status ${isTenantActive(tenant) ? "tenant-status--active" : "tenant-status--inactive"}">
                      ${isTenantActive(tenant) ? "Actif" : "Inactif"}
                    </span>
                  </div>
                  <div class="tenant-sub">${escapeHTML(tenant.residenceClosed)}</div>
                </div>
              </div>
            </div>
          `).join("")
        : '<p class="tenant-empty-state">Aucun locataire ne correspond à la recherche.</p>';
    }

    function getNextContractNumber() {
      const lastNumber = tenants.reduce((maximum, tenant) => {
        const match = /^CTR-(\d+)$/.exec(tenant.contractNumber || "");
        return match ? Math.max(maximum, Number(match[1])) : maximum;
      }, 0);
      return `CTR-${String(lastNumber + 1).padStart(3, "0")}`;
    }

    function openTenantModal() {
      addTenantForm.reset();
      tenantFormError.textContent = "";
      tenantMatriculeInput.setCustomValidity("");
      document.getElementById("newTenantContractNumber").textContent = getNextContractNumber();
      tenantModal.classList.add("active");
      tenantMatriculeInput.focus();
    }

    function closeTenantModal() {
      tenantModal.classList.remove("active");
      openAddTenantBtn.focus();
    }

    function saveNewTenant(event) {
      event.preventDefault();
      tenantFormError.textContent = "";
      const matricule = tenantMatriculeInput.value.trim();
      const duplicateMatricule = tenants.some(
        (tenant) => (tenant.matricule || "").trim().toLocaleLowerCase("fr") === matricule.toLocaleLowerCase("fr")
      );
      tenantMatriculeInput.setCustomValidity(
        duplicateMatricule ? "Ce matricule est déjà attribué à un locataire." : ""
      );
      if (!addTenantForm.reportValidity()) return;

      const lastName = document.getElementById("newTenantLastName").value.trim();
      const middleName = document.getElementById("newTenantMiddleName").value.trim();
      const firstName = document.getElementById("newTenantFirstName").value.trim();
      const phone = document.getElementById("newTenantPhone").value.trim();
      const profession = document.getElementById("newTenantProfession").value.trim();
      const deposit = Number(document.getElementById("newTenantDeposit").value);
      const currency = document.getElementById("newTenantCurrency").value;
      const contractNumber = getNextContractNumber();
      const newTenant = {
        id: `local-${Date.now()}`,
        matricule,
        status: "active",
        contractNumber,
        contract: { number: contractNumber, status: "Nouveau" },
        initials: `${lastName.charAt(0)}${firstName.charAt(0)}`.toLocaleUpperCase("fr"),
        shortName: lastName.toLocaleUpperCase("fr"),
        fullName: `${lastName} ${middleName} ${firstName}`,
        profession,
        residenceClosed: `${profession} • Contrat ${contractNumber}`,
        residenceOpen: "Résidence non renseignée",
        rentSummary: `Contrat ${contractNumber} — loyer à définir`,
        phone,
        emergency: `Profession : ${profession}`,
        cautionClosed: deposit,
        cautionOpen: formatMoney(deposit, currency),
        depositCurrency: currency,
        idDoc: `Matricule ${matricule}`,
        idDocSheet: `Matricule ${matricule}`,
        incident: "Aucun signalement"
      };

      try {
        localStorage.setItem(tenantStorageKey, JSON.stringify([...savedTenants, newTenant]));
      } catch (error) {
        console.error("Échec de l'enregistrement du locataire.", error);
        tenantFormError.textContent = "Impossible d'enregistrer le locataire dans le stockage local.";
        return;
      }

      savedTenants.push(newTenant);
      tenants.push(newTenant);
      notebookRecords.push({
        year: String(new Date().getFullYear()),
        entries: months.map(() => ({ day: "", amount: "" }))
      });
      addTenantForm.reset();
      closeTenantModal();
      updateNotebookPage(tenants.length - 1);
    }

    function saveActiveNotebook() {
      const record = notebookRecords[activeTenantIndex];
      record.year = notebookYear.value;
      utilityTableBody.querySelectorAll("tr").forEach((row, index) => {
        const inputs = row.querySelectorAll("input");
        record.entries[index] = {
          day: inputs[0].value,
          amount: inputs[1].value
        };
      });
    }

    function loadNotebook(index) {
      const record = notebookRecords[index];
      notebookYear.value = record.year;
      utilityTableBody.querySelectorAll("tr").forEach((row, rowIndex) => {
        const inputs = row.querySelectorAll("input");
        inputs[0].value = record.entries[rowIndex].day;
        inputs[1].value = record.entries[rowIndex].amount;
      });
    }

    // Met à jour la fiche de la page de gauche du carnet
    function updateNotebookPage(index) {
      saveActiveNotebook();
      activeTenantIndex = index;
      const t = tenants[index];
      loadNotebook(index);
      document.getElementById("sheetName").textContent = t.fullName;
      document.getElementById("sheetContact").textContent = `${t.phone} — ${t.emergency}`;
      document.getElementById("sheetResidence").textContent = t.residenceOpen;
      document.getElementById("sheetRent").textContent = t.rentSummary;
      document.getElementById("sheetCaution").textContent = t.cautionOpen;
      document.getElementById("sheetId").textContent = t.idDocSheet;
      syncTerminationButton();
      renderRightSidebar();
    }

    function syncTerminationButton() {
      const tenant = tenants[activeTenantIndex];
      const active = isTenantActive(tenant);
      terminateContractBtn.disabled = !active;
      terminateContractBtn.textContent = active ? "Rompre le contrat" : "Contrat rompu";
      terminateContractBtn.setAttribute(
        "aria-label",
        active ? `Rompre le contrat de ${tenant.fullName}` : `Le contrat de ${tenant.fullName} est rompu`
      );
    }

    // Rendu de la colonne de droite selon l'état du carnet (fermé vs ouvert)
    function renderRightSidebar() {
      const userIcon = '<span class="icon-glyph" aria-hidden="true">♙</span>';
      const shieldIcon = '<span class="icon-glyph" aria-hidden="true">◆</span>';
      const depositTotals = tenants.reduce((totals, tenant) => {
        const currency = tenant.depositCurrency || "USD";
        totals[currency] = (totals[currency] || 0) + Number(tenant.cautionClosed || 0);
        return totals;
      }, {});
      const depositTotalLabel = Object.entries(depositTotals)
        .map(([currency, total]) => escapeHTML(formatMoney(total, currency)))
        .join(" • ");
      const depositBreakdown = tenants
        .map((tenant) => `${escapeHTML(tenant.shortName)} ${escapeHTML(formatMoney(tenant.cautionClosed, tenant.depositCurrency || "USD"))}`)
        .join(" • ");

      if (!isNotebookOpen) {
        // ÉTAT 1 : CARNET FERMÉ (Image 1)
        rightSidebar.innerHTML = `
          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${userIcon}</div>
              <h2 class="card-title">Nombre de locataires</h2>
              <span class="tenant-count" aria-label="${tenants.length} locataires">${tenants.length}</span>
            </div>
            <div class="tenant-search-controls">
              <label class="tenant-search-field">
                <span class="visually-hidden">Rechercher par nom, matricule ou téléphone</span>
                <span class="tenant-search-icon" aria-hidden="true">⌕</span>
                <input id="tenantSearchInput" type="search" value="${escapeHTML(tenantSearchQuery)}" placeholder="Nom, matricule, téléphone..." autocomplete="off" />
              </label>
              <label class="tenant-filter-field">
                <span class="visually-hidden">Filtrer les locataires par statut</span>
                <select id="tenantStatusFilter">
                  <option value="all" ${tenantStatusFilter === "all" ? "selected" : ""}>Tous</option>
                  <option value="active" ${tenantStatusFilter === "active" ? "selected" : ""}>Actifs</option>
                  <option value="inactive" ${tenantStatusFilter === "inactive" ? "selected" : ""}>Inactifs</option>
                </select>
              </label>
            </div>
            <div class="tenant-results-summary"><span id="tenantResultCount"></span></div>
            <div class="tenant-list" id="closedTenantList"></div>
          </div>

          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${userIcon}</div>
              <h2 class="card-title">Signalement locataire</h2>
            </div>
            <div class="tenant-list">
              ${tenants.map((t, idx) => `
                <div class="tenant-row" onclick="selectAndOpenTenant(${idx})">
                  <div class="tenant-left">
                    <div class="avatar-circle">${escapeHTML(t.initials)}</div>
                    <div class="tenant-meta">
                      <div class="tenant-name">${escapeHTML(idx === 2 ? t.shortName : t.incident)}</div>
                      <div class="tenant-sub">${escapeHTML(idx === 2 ? "Immeuble Étoile • Carte électeur • A0129834712" : `${t.phone} • ${t.idDoc}`)}</div>
                    </div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${shieldIcon}</div>
              <h2 class="card-title">Dépôt de garantie Total</h2>
            </div>
            <div class="deposit-total-box">
              <div class="deposit-amount">${depositTotalLabel}</div>
              <div class="deposit-breakdown">${depositBreakdown}</div>
            </div>
          </div>
        `;
        renderClosedTenantRows();
      } else {
        // ÉTAT 2 : CARNET OUVERT (Image 2)
        rightSidebar.innerHTML = `
          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${userIcon}</div>
              <h2 class="card-title">État de loyer</h2>
              <button type="button" class="view-all-tenants-btn" data-open-all-tenants aria-haspopup="dialog">
                Voir tout <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div class="tenant-list">
              ${tenants.map((t, idx) => `
                <div class="tenant-row ${idx === activeTenantIndex ? "selected-tenant" : ""}" onclick="updateNotebookPage(${idx})">
                  <div class="tenant-left">
                    <div class="avatar-circle">${escapeHTML(t.initials)}</div>
                    <div class="tenant-meta">
                      <div class="tenant-name-line">
                        <div class="tenant-name">${escapeHTML(t.fullName)}</div>
                        <span class="tenant-status ${isTenantActive(t) ? "tenant-status--active" : "tenant-status--inactive"}">${isTenantActive(t) ? "Actif" : "Inactif"}</span>
                      </div>
                      <div class="tenant-sub">${escapeHTML(t.residenceClosed)}</div>
                    </div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${userIcon}</div>
              <h2 class="card-title">Signalement Locataire</h2>
            </div>
            <div class="tenant-list">
              ${tenants.map((t, idx) => `
                <div class="tenant-row ${idx === activeTenantIndex ? "selected-tenant" : ""}" onclick="updateNotebookPage(${idx})">
                  <div class="tenant-left">
                    <div class="avatar-circle">${escapeHTML(t.initials)}</div>
                    <div class="tenant-meta">
                      <div class="tenant-name">${escapeHTML(t.shortName)}</div>
                      <div class="tenant-sub">${escapeHTML(`${t.phone} • ${t.idDoc}`)}</div>
                    </div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="info-card">
            <div class="card-header-row">
              <div class="card-header-icon">${shieldIcon}</div>
              <h2 class="card-title">Caution & Actions</h2>
            </div>
            <div class="tenant-list">
              ${tenants.map((t, idx) => `
                <div class="tenant-row ${idx === activeTenantIndex ? "selected-tenant" : ""}">
                  <div class="tenant-left" onclick="updateNotebookPage(${idx})">
                    <div class="avatar-circle">${escapeHTML(t.initials)}</div>
                    <div class="tenant-meta">
                      <div class="tenant-name">${escapeHTML(t.fullName)}</div>
                      <div class="tenant-sub">Caution : ${escapeHTML(t.cautionOpen)}</div>
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="btn-fiche" data-show-tenant-details="${idx}">👁 Fiche</button>
                    <button type="button" class="btn-cloturer" data-open-termination="${idx}" ${isTenantActive(t) ? "" : "disabled"}>${isTenantActive(t) ? "Clôturer" : "Inactif"}</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
    }

    function openTenantDetailView(kicker, title, html) {
      tenantDetailEyebrow.textContent = kicker;
      tenantDetailTitle.textContent = title;
      tenantDetailContent.innerHTML = html;
      tenantDetailDialog.classList.remove("is-closing");
      if (!tenantDetailDialog.open) tenantDetailDialog.showModal();
    }

    function showTenantDetails(index, returnToAll = false) {
      const tenant = tenants[index];
      if (!tenant) return;

      const status = isTenantActive(tenant) ? "Actif" : "Contrat rompu";
      const statusClass = isTenantActive(tenant) ? "tenant-status--active" : "tenant-status--inactive";
      const details = [
        ["Statut du contrat", `<span class="tenant-status ${statusClass}">${status}</span>`],
        ["Numéro de contrat", escapeHTML(tenant.contractNumber || "—")],
        ["Matricule", escapeHTML(tenant.matricule || "—")],
        ["Téléphone", escapeHTML(tenant.phone || "—")],
        ["Résidence", escapeHTML(tenant.residenceOpen || "—")],
        ["Loyer", escapeHTML(tenant.rentSummary || "—")],
        ["Dépôt de garantie", escapeHTML(tenant.cautionOpen || "—")],
        ["Pièce d’identité", escapeHTML(tenant.idDocSheet || tenant.idDoc || "—")]
      ];

      openTenantDetailView(
        "DOSSIER LOCATAIRE",
        tenant.fullName,
        `
          <div class="tenant-detail-overview">
            <div class="tenant-detail-avatar">${escapeHTML(tenant.initials || "♙")}</div>
            <div><p>Fiche du locataire</p><strong>${escapeHTML(tenant.shortName || tenant.fullName)}</strong></div>
          </div>
          <div class="tenant-detail-grid">
            ${details.map(([label, value]) => `<div class="tenant-detail-field"><span>${label}</span><strong>${value}</strong></div>`).join("")}
          </div>
          <div class="tenant-detail-actions">
            ${returnToAll ? '<button type="button" class="tenant-detail-secondary" data-back-to-all>← Tous les locataires</button>' : ""}
            <button type="button" class="tenant-detail-primary" data-open-tenant-book="${index}">Ouvrir dans le carnet <span aria-hidden="true">→</span></button>
          </div>
        `
      );
    }

    function showAllTenants() {
      openTenantDetailView(
        "ÉTAT DE LOYER",
        `Tous les locataires · ${tenants.length}`,
        tenants.length
          ? `
            <div class="tenant-all-list">
              ${tenants.map((tenant, index) => `
                <article class="tenant-all-row">
                  <div class="tenant-all-avatar">${escapeHTML(tenant.initials || "♙")}</div>
                  <div class="tenant-all-meta">
                    <strong>${escapeHTML(tenant.fullName || tenant.shortName || "Locataire")}</strong>
                    <span>${escapeHTML(tenant.residenceClosed || "Résidence non renseignée")}</span>
                  </div>
                  <span class="tenant-status ${isTenantActive(tenant) ? "tenant-status--active" : "tenant-status--inactive"}">${isTenantActive(tenant) ? "Actif" : "Inactif"}</span>
                  <button type="button" class="tenant-all-view-button" data-show-tenant-details="${index}">Voir la fiche <span aria-hidden="true">↗</span></button>
                </article>
              `).join("")}
            </div>
          `
          : '<p class="tenant-dialog-empty">Aucun locataire n’est enregistré pour le moment.</p>'
      );
    }

    function showTerminationConfirmation(index) {
      const tenant = tenants[index];
      if (!tenant || !isTenantActive(tenant)) return;

      openTenantDetailView(
        "GESTION DU CONTRAT",
        "Rompre le contrat ?",
        `
          <div class="tenant-termination-notice">
            <span class="tenant-termination-icon" aria-hidden="true">!</span>
            <div><strong>${escapeHTML(tenant.fullName)}</strong><p>Le contrat sera marqué comme rompu. Le dossier et son historique seront conservés dans les locataires inactifs.</p></div>
          </div>
          <p class="tenant-dialog-error" data-tenant-dialog-error role="alert" hidden></p>
          <div class="tenant-detail-actions">
            <button type="button" class="tenant-detail-secondary" data-close-tenant-detail>Garder le contrat</button>
            <button type="button" class="tenant-termination-button" data-confirm-termination="${index}">Confirmer la rupture</button>
          </div>
        `
      );
    }

    function confirmTenantTermination(index) {
      const tenant = tenants[index];
      const error = tenantDetailContent.querySelector("[data-tenant-dialog-error]");
      if (!tenant || !isTenantActive(tenant)) return;
      if (typeof tenant.contractNumber !== "string" || !tenant.contractNumber.trim()) {
        error.textContent = "Ce dossier ne contient pas de numéro de contrat exploitable.";
        error.hidden = false;
        return;
      }

      try {
        const nextTerminatedContracts = new Set(terminatedContracts);
        nextTerminatedContracts.add(tenant.contractNumber);
        localStorage.setItem(terminatedContractStorageKey, JSON.stringify([...nextTerminatedContracts]));
      } catch (saveError) {
        console.error("Impossible d’enregistrer la rupture du contrat.", saveError);
        error.textContent = "La rupture n’a pas pu être enregistrée. Vérifiez le stockage du navigateur puis réessayez.";
        error.hidden = false;
        return;
      }

      terminatedContracts.add(tenant.contractNumber);
      tenant.status = "inactive";
      tenant.contract = { ...tenant.contract, number: tenant.contractNumber, status: "Résilié" };
      syncTerminationButton();
      renderRightSidebar();
      openTenantDetailView(
        "DOSSIER ARCHIVÉ",
        "Contrat rompu",
        `
          <div class="tenant-termination-success">
            <span aria-hidden="true">✓</span>
            <p>Le contrat de <strong>${escapeHTML(tenant.fullName)}</strong> est rompu. Son dossier reste disponible dans la liste des locataires inactifs.</p>
          </div>
          <div class="tenant-detail-actions">
            <button type="button" class="tenant-detail-secondary" data-close-tenant-detail>Terminé</button>
            <button type="button" class="tenant-detail-primary" data-show-all-tenants>Voir tous les locataires <span aria-hidden="true">→</span></button>
          </div>
        `
      );
    }

    function closeTenantDetailDialog() {
      if (tenantDetailDialog.open) tenantDetailDialog.classList.add("is-closing");
    }

    // Fonctions d'ouverture et de fermeture du carnet
    function openNotebook() {
      if (isNotebookOpen) return;
      isNotebookOpen = true;
      notebookWrapper.classList.remove("is-closing");
      notebookWrapper.classList.add("is-open");
      document.body.classList.add("carnet-ouvert");
      renderRightSidebar();
    }

    function closeNotebook(e) {
      if (e) e.stopPropagation();
      if (!isNotebookOpen) return;
      isNotebookOpen = false;
      notebookWrapper.classList.remove("is-open");
      notebookWrapper.classList.add("is-closing");
      document.body.classList.remove("carnet-ouvert");
      renderRightSidebar();
    }

    function selectAndOpenTenant(idx) {
      updateNotebookPage(idx);
      openNotebook();
    }

    // Écouteurs d'événements
    notebookWrapper.addEventListener("click", () => {
      if (!isNotebookOpen) openNotebook();
    });

    notebookWrapper.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !isNotebookOpen) {
        e.preventDefault();
        openNotebook();
      }
    });

    closeBookBtn.addEventListener("click", closeNotebook);
    resetHomeBtn.addEventListener("click", closeNotebook);
    terminateContractBtn.addEventListener("click", () => showTerminationConfirmation(activeTenantIndex));

    // Onglets du haut
    document.querySelectorAll(".tab-pill[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-pill[data-tab]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    openAddTenantBtn.addEventListener("click", openTenantModal);
    addTenantForm.addEventListener("submit", saveNewTenant);
    tenantMatriculeInput.addEventListener("input", () => {
      tenantMatriculeInput.setCustomValidity("");
    });
    document.getElementById("closeTenantModalBtn").addEventListener("click", closeTenantModal);
    document.getElementById("cancelTenantModalBtn").addEventListener("click", closeTenantModal);
    tenantModal.addEventListener("click", (event) => {
      if (event.target === tenantModal) closeTenantModal();
    });
    rightSidebar.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-open-all-tenants]")) {
        showAllTenants();
        return;
      }

      const detailsButton = event.target.closest("[data-show-tenant-details]");
      if (detailsButton) {
        showTenantDetails(Number(detailsButton.dataset.showTenantDetails));
        return;
      }

      const terminationButton = event.target.closest("[data-open-termination]");
      if (terminationButton) {
        showTerminationConfirmation(Number(terminationButton.dataset.openTermination));
      }
    });
    tenantDetailContent.addEventListener("click", (event) => {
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

      const detailsButton = event.target.closest("[data-show-tenant-details]");
      if (detailsButton) {
        showTenantDetails(Number(detailsButton.dataset.showTenantDetails), true);
        return;
      }

      const notebookButton = event.target.closest("[data-open-tenant-book]");
      if (notebookButton) {
        updateNotebookPage(Number(notebookButton.dataset.openTenantBook));
        openNotebook();
        closeTenantDetailDialog();
        return;
      }

      const terminationButton = event.target.closest("[data-confirm-termination]");
      if (terminationButton) {
        confirmTenantTermination(Number(terminationButton.dataset.confirmTermination));
      }
    });
    tenantDetailClose.addEventListener("click", closeTenantDetailDialog);
    tenantDetailDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeTenantDetailDialog();
    });
    tenantDetailDialog.addEventListener("click", (event) => {
      if (event.target === tenantDetailDialog) closeTenantDetailDialog();
    });
    tenantDetailDialog.addEventListener("animationend", (event) => {
      if (event.target === tenantDetailDialog && event.animationName === "tenant-detail-dialog-out") {
        tenantDetailDialog.close();
        tenantDetailDialog.classList.remove("is-closing");
      }
    });
    rightSidebar.addEventListener("input", (event) => {
      if (event.target.id !== "tenantSearchInput") return;
      tenantSearchQuery = event.target.value;
      renderClosedTenantRows();
    });
    rightSidebar.addEventListener("change", (event) => {
      if (event.target.id !== "tenantStatusFilter") return;
      tenantStatusFilter = event.target.value;
      renderClosedTenantRows();
    });

    // Initialisation
    syncTerminationButton();
    renderRightSidebar();