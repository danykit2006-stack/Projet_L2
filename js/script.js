(() => {
  const dialog = document.getElementById("dashboardDialog");
  const eyebrow = document.getElementById("dashboardDialogEyebrow");
  const title = document.getElementById("dashboardDialogTitle");
  const content = document.getElementById("dashboardDialogContent");
  const closeButton = document.getElementById("dashboardDialogClose");

  const views = {
    occupation: {
      eyebrow: "VUE D’ENSEMBLE",
      title: "Résidences et occupation",
      html: `
        <div class="dashboard-summary-grid">
          <div class="dashboard-summary-card"><span>Résidences suivies</span><strong>2</strong></div>
          <div class="dashboard-summary-card"><span>Locataires</span><strong>3</strong></div>
          <div class="dashboard-summary-card"><span>Logements occupés</span><strong>3</strong></div>
        </div>
        <div class="dashboard-resident-list">
          <p class="dashboard-list-caption">Logements occupés</p>
          <div class="dashboard-resident-row"><span class="dashboard-resident-avatar">MB</span><div><strong>MBALA</strong><small>Bureau</small></div><span class="dashboard-status dashboard-status--occupied">Occupé</span></div>
          <div class="dashboard-resident-row"><span class="dashboard-resident-avatar">ME</span><div><strong>MENZUI</strong><small>Chambre</small></div><span class="dashboard-status dashboard-status--occupied">Occupé</span></div>
          <div class="dashboard-resident-row"><span class="dashboard-resident-avatar">KA</span><div><strong>KAKU</strong><small>Boutique</small></div><span class="dashboard-status dashboard-status--occupied">Occupé</span></div>
        </div>
        <div class="dashboard-dialog__note">
          <span class="dashboard-dialog__note-icon" aria-hidden="true">⌂</span>
          <div><strong>Votre activité en un coup d’œil</strong><p>Retrouvez les fiches des résidences et les informations détaillées depuis votre espace Résidences.</p></div>
        </div>
        <a class="dashboard-primary-link" href="residences.html">Gérer mes résidences <span aria-hidden="true">↗</span></a>
      `
    },
    loyer: {
      eyebrow: "SUIVI FINANCIER",
      title: "Loyers attendus",
      html: `
        <div class="dashboard-summary-grid dashboard-summary-grid--financial">
          <div class="dashboard-summary-card"><span>Total attendu</span><strong>1 350 <small>$</small></strong></div>
          <div class="dashboard-summary-card dashboard-summary-card--green"><span>Total encaissé</span><strong>600 <small>$</small></strong></div>
          <div class="dashboard-summary-card dashboard-summary-card--amber"><span>Non encaissé</span><strong>750 <small>$</small></strong></div>
        </div>
        <div class="dashboard-dialog__note">
          <span class="dashboard-dialog__note-icon" aria-hidden="true">◷</span>
          <div><strong>Des paiements à suivre</strong><p>1 locataire reste à payer et 2 locataires sont en retard ce mois-ci.</p></div>
        </div>
        <button type="button" class="dashboard-secondary-button" data-dashboard-dialog="etat-loyer">Consulter l’état des loyers <span aria-hidden="true">→</span></button>
      `
    },
    "etat-loyer": {
      eyebrow: "SUIVI DES PAIEMENTS",
      title: "État des loyers",
      html: `
        <div class="dashboard-table-wrap">
          <table class="dashboard-detail-table">
            <thead><tr><th>Locataire</th><th>Logement</th><th>Payé</th><th>Reste</th><th>État</th></tr></thead>
            <tbody>
              <tr><td>MBALA</td><td>Bureau</td><td>400 $</td><td>—</td><td><span class="dashboard-status dashboard-status--paid">Payé</span></td></tr>
              <tr><td>MENZUI</td><td>Chambre</td><td>200 $</td><td>45 $</td><td><span class="dashboard-status dashboard-status--pending">À régulariser</span></td></tr>
              <tr><td>KAKU</td><td>Boutique</td><td>0 $</td><td>600 $</td><td><span class="dashboard-status dashboard-status--late">En retard</span></td></tr>
            </tbody>
          </table>
        </div>
        <p class="dashboard-dialog__footnote">Les montants et statuts reprennent les informations affichées sur le tableau de bord.</p>
      `
    },
    notifications: {
      eyebrow: "ACTIVITÉ RÉCENTE",
      title: "Notifications",
      html: `
        <div class="dashboard-notification-list">
          <article class="dashboard-notification dashboard-notification--success"><span class="dashboard-notification__icon" aria-hidden="true">✓</span><div><strong>MBALA a payé 400 $</strong><p>Loyer reçu · Aujourd’hui</p></div><span class="dashboard-notification__dot" aria-hidden="true"></span></article>
          <article class="dashboard-notification dashboard-notification--reminder"><span class="dashboard-notification__icon" aria-hidden="true">!</span><div><strong>MENZUI doit encore 45 $</strong><p>Solde restant · À régulariser</p></div><span class="dashboard-notification__dot" aria-hidden="true"></span></article>
          <article class="dashboard-notification dashboard-notification--late"><span class="dashboard-notification__icon" aria-hidden="true">×</span><div><strong>KAKU n’a pas encore payé</strong><p>Loyer en attente · 600 $</p></div><span class="dashboard-notification__dot" aria-hidden="true"></span></article>
          <article class="dashboard-notification dashboard-notification--reminder"><span class="dashboard-notification__icon" aria-hidden="true">i</span><div><strong>Vérifiez les paiements du mois</strong><p>Rappel de gestion · Ce mois-ci</p></div><span class="dashboard-notification__dot" aria-hidden="true"></span></article>
        </div>
      `
    },
    ajouter: {
      eyebrow: "ACCÈS RAPIDE",
      title: "Que souhaitez-vous ajouter ?",
      html: `
        <div class="dashboard-quick-actions">
          <button type="button" class="dashboard-quick-action" data-add-kind="locataire"><span class="dashboard-quick-action__icon">♙</span><span><strong>Un locataire</strong><small>Créer ou gérer un dossier</small></span><span class="dashboard-quick-action__arrow" aria-hidden="true">↗</span></button>
          <button type="button" class="dashboard-quick-action" data-add-kind="bien"><span class="dashboard-quick-action__icon">⌂</span><span><strong>Un bien immobilier</strong><small>Ajouter une résidence à votre espace</small></span><span class="dashboard-quick-action__arrow" aria-hidden="true">↗</span></button>
        </div>
      `
    }
  };

  const bienValide = (bien) => bien &&
    (bien.id === undefined || typeof bien.id === "string") &&
    typeof bien.name === "string" &&
    typeof bien.type === "string" &&
    typeof bien.commune === "string" &&
    typeof bien.quartier === "string" &&
    Number.isSafeInteger(bien.capacity) &&
    bien.capacity > 0 &&
    typeof bien.address === "string";

  const locataireValide = (locataire) => locataire &&
    typeof locataire.id === "string" &&
    typeof locataire.matricule === "string" &&
    typeof locataire.status === "string" &&
    typeof locataire.contractNumber === "string" &&
    typeof locataire.fullName === "string" &&
    typeof locataire.phone === "string" &&
    typeof locataire.profession === "string" &&
    typeof locataire.depositCurrency === "string" &&
    Number.isFinite(locataire.cautionClosed) &&
    locataire.cautionClosed >= 0;

  function getSavedTenants() {
    const raw = localStorage.getItem("locataire_page_tenants");
    const entries = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(entries) || entries.some((entry) => !locataireValide(entry))) {
      throw new Error("Le format des locataires enregistrés est invalide.");
    }
    return entries;
  }

  function getNextTenantContractNumber() {
    const lastNumber = getSavedTenants().reduce((maximum, tenant) => {
      const match = /^CTR-(\d+)$/.exec(tenant.contractNumber);
      return match ? Math.max(maximum, Number(match[1])) : maximum;
    }, 3);
    return `CTR-${String(lastNumber + 1).padStart(3, "0")}`;
  }

  function setView(view) {
    eyebrow.textContent = view.eyebrow;
    title.textContent = view.title;
    content.innerHTML = view.html;
  }

  function openDashboardDialog(viewName) {
    setView(views[viewName]);
    dialog.classList.remove("is-closing");
    if (!dialog.open) dialog.showModal();
  }

  function openAddForm() {
    setView({
      eyebrow: "NOUVEAU BIEN",
      title: "Ajouter un bien immobilier",
      html: `
        <form class="dashboard-form" data-dashboard-form="bien">
          <label>Nom du bien<input name="name" type="text" maxlength="80" placeholder="Ex. Résidence Les Palmiers" required /></label>
          <div class="dashboard-form__row">
            <label>Type<select name="type" required><option value="Résidence">Résidence</option><option value="Immeuble">Immeuble</option><option value="Maison">Maison</option><option value="Autre">Autre</option></select></label>
            <label>Nombre de logements<input name="capacity" type="number" min="1" step="1" placeholder="Ex. 6" required /></label>
          </div>
          <div class="dashboard-form__row">
            <label>Commune<input name="commune" type="text" maxlength="60" placeholder="Ex. Limete" required /></label>
            <label>Quartier<input name="quartier" type="text" maxlength="60" placeholder="Ex. Résidentiel" required /></label>
          </div>
          <label>Adresse complète<input name="address" type="text" maxlength="160" placeholder="Rue, numéro, repère…" required /></label>
          <p class="dashboard-form__error" data-form-error role="alert" hidden></p>
          <div class="dashboard-form__actions"><button type="button" class="dashboard-text-button" data-add-back>Retour</button><button type="submit" class="dashboard-submit-button">Enregistrer le bien <span aria-hidden="true">→</span></button></div>
        </form>
      `
    });
    if (!dialog.open) dialog.showModal();
    content.querySelector("input")?.focus();
  }

  function openTenantForm() {
    let contractNumber;
    try {
      contractNumber = getNextTenantContractNumber();
    } catch (error) {
      console.error("Impossible de préparer le formulaire du locataire.", error);
      setView({
        eyebrow: "AJOUT D’UN LOCATAIRE",
        title: "Formulaire indisponible",
        html: `
          <div class="dashboard-dialog__note">
            <span class="dashboard-dialog__note-icon" aria-hidden="true">!</span>
            <div><strong>Les données des locataires ne peuvent pas être lues.</strong><p>Vérifiez les données enregistrées dans ce navigateur puis réessayez.</p></div>
          </div>
          <div class="dashboard-form__actions"><button type="button" class="dashboard-text-button" data-add-back>Retour</button></div>
        `
      });
      if (!dialog.open) dialog.showModal();
      return;
    }

    setView({
      eyebrow: "NOUVEAU DOSSIER",
      title: "Ajouter un locataire",
      html: `
        <form class="dashboard-form" data-dashboard-form="locataire">
          <div class="dashboard-form__row">
            <label>Matricule<input name="matricule" type="text" maxlength="40" autocomplete="off" placeholder="Ex. LOC-2026-004" required /></label>
            <label>Téléphone<input name="phone" type="tel" autocomplete="tel" placeholder="Ex. +243 812 345 678" required /></label>
          </div>
          <div class="dashboard-form__row">
            <label>Nom<input name="lastName" type="text" maxlength="60" autocomplete="family-name" required /></label>
            <label>Postnom<input name="middleName" type="text" maxlength="60" required /></label>
          </div>
          <div class="dashboard-form__row">
            <label>Prénom<input name="firstName" type="text" maxlength="60" autocomplete="given-name" required /></label>
            <label>Profession<input name="profession" type="text" maxlength="80" required /></label>
          </div>
          <label>Montant de la garantie versée
            <span class="dashboard-deposit-row">
              <input name="deposit" type="number" min="0" step="0.01" placeholder="Ex. 800" required />
              <select name="currency" aria-label="Devise de la garantie">
                <option value="USD">USD</option>
                <option value="CDF">CDF (FC)</option>
              </select>
            </span>
          </label>
          <p class="dashboard-form__contract">Nouveau contrat à compléter : <strong>${contractNumber}</strong></p>
          <p class="dashboard-form__error" data-form-error role="alert" hidden></p>
          <div class="dashboard-form__actions">
            <button type="button" class="dashboard-text-button" data-add-back>Retour</button>
            <button type="submit" class="dashboard-submit-button">Ajouter le locataire <span aria-hidden="true">→</span></button>
          </div>
        </form>
      `
    });
    if (!dialog.open) dialog.showModal();
    content.querySelector("input")?.focus();
  }

  function showSuccess() {
    eyebrow.textContent = "ENREGISTREMENT TERMINÉ";
    title.textContent = "Bien immobilier ajouté";
    content.innerHTML = `
      <div class="dashboard-success">
        <span class="dashboard-success__icon" aria-hidden="true">✓</span>
        <p>Le bien est enregistré et pourra être retrouvé dans votre espace Résidences.</p>
        <div class="dashboard-form__actions">
          <button type="button" class="dashboard-text-button" data-close-dashboard>Fermer</button>
          <a class="dashboard-submit-button" href="residences.html">Voir les résidences <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    `;
  }

  function showTenantSuccess() {
    eyebrow.textContent = "ENREGISTREMENT TERMINÉ";
    title.textContent = "Locataire ajouté";
    content.innerHTML = `
      <div class="dashboard-success">
        <span class="dashboard-success__icon" aria-hidden="true">✓</span>
        <p>Le dossier du locataire a été enregistré. Vous pouvez le retrouver dans la page Locataire.</p>
        <div class="dashboard-form__actions">
          <button type="button" class="dashboard-text-button" data-close-dashboard>Fermer</button>
          <a class="dashboard-submit-button" href="locataire.html">Voir les locataires <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    `;
  }

  function saveEntry(key, entry, isValid) {
    const raw = localStorage.getItem(key);
    const entries = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(entries) || entries.some((item) => !isValid(item))) {
      throw new Error(`Le format des données ${key} est invalide.`);
    }
    localStorage.setItem(key, JSON.stringify([...entries, entry]));
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const dialogTrigger = event.target.closest("[data-dashboard-dialog]");
    if (dialogTrigger) {
      event.preventDefault();
      openDashboardDialog(dialogTrigger.dataset.dashboardDialog);
      return;
    }

    const addTrigger = event.target.closest("[data-add-kind]");
    if (addTrigger) {
      event.preventDefault();
      const kind = addTrigger.dataset.addKind;
      if (kind === "locataire") {
        openTenantForm();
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

  content.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-dashboard-form]")) return;
    event.preventDefault();

    const formData = new FormData(form);
    const field = (name) => String(formData.get(name) || "").trim();
    const error = form.querySelector("[data-form-error]");

    if (form.dataset.dashboardForm === "locataire") {
      const matricule = field("matricule");
      const lastName = field("lastName");
      const middleName = field("middleName");
      const firstName = field("firstName");
      const phone = field("phone");
      const profession = field("profession");
      const deposit = Number(formData.get("deposit"));
      const currency = field("currency");
      const matriculeInput = form.elements.namedItem("matricule");
      try {
        const savedTenants = getSavedTenants();
        const isDuplicate = savedTenants.some(
          (tenant) => tenant.matricule.trim().toLocaleLowerCase("fr") === matricule.toLocaleLowerCase("fr")
        );
        matriculeInput.setCustomValidity(isDuplicate ? "Ce matricule est déjà attribué à un locataire." : "");
        if (!form.reportValidity()) return;

        const contractNumber = getNextTenantContractNumber();
        const fullName = `${lastName} ${middleName} ${firstName}`;
        const newTenant = {
          id: `local-${Date.now()}`,
          matricule,
          status: "active",
          contractNumber,
          contract: { number: contractNumber, status: "Nouveau" },
          initials: `${lastName.charAt(0)}${firstName.charAt(0)}`.toLocaleUpperCase("fr"),
          shortName: lastName.toLocaleUpperCase("fr"),
          fullName,
          profession,
          residenceClosed: `${profession} • Contrat ${contractNumber}`,
          residenceOpen: "Résidence non renseignée",
          rentSummary: `Contrat ${contractNumber} — loyer à définir`,
          phone,
          emergency: `Profession : ${profession}`,
          cautionClosed: deposit,
          cautionOpen: `${deposit.toLocaleString("fr-FR")} ${currency}`,
          depositCurrency: currency,
          idDoc: `Matricule ${matricule}`,
          idDocSheet: `Matricule ${matricule}`,
          incident: "Aucun signalement"
        };
        if (!locataireValide(newTenant)) {
          throw new Error("Les informations du locataire sont invalides.");
        }
        saveEntry("locataire_page_tenants", newTenant, locataireValide);
        showTenantSuccess();
      } catch (saveError) {
        console.error("Impossible d’enregistrer le locataire depuis le tableau de bord.", saveError);
        error.textContent = saveError instanceof SyntaxError
          ? "Les données enregistrées des locataires sont illisibles. Corrigez-les puis réessayez."
          : "L’enregistrement a échoué. Vérifiez les informations et le stockage du navigateur.";
        error.hidden = false;
      }
      return;
    }

    try {
      const bien = {
        id: `bien-${Date.now()}`,
        name: field("name"),
        type: field("type"),
        commune: field("commune"),
        quartier: field("quartier"),
        capacity: Number(formData.get("capacity")),
        address: field("address")
      };
      if (!bienValide(bien)) throw new Error("Les informations du bien immobilier sont invalides.");
      saveEntry("immogest_biens_residence_v1", bien, bienValide);
      showSuccess();
    } catch (saveError) {
      console.error("Impossible d’enregistrer les informations du tableau de bord.", saveError);
      error.textContent = "L’enregistrement a échoué. Vérifiez le stockage du navigateur et réessayez.";
      error.hidden = false;
    }
  });

  content.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === "matricule") {
      event.target.setCustomValidity("");
    }
  });

  closeButton.addEventListener("click", () => dialog.classList.add("is-closing"));
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.classList.add("is-closing");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) {
      event.preventDefault();
      dialog.classList.add("is-closing");
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.classList.add("is-closing");
  });
  dialog.addEventListener("animationend", (event) => {
    if (event.target === dialog && event.animationName === "dashboard-dialog-out") {
      dialog.close();
      dialog.classList.remove("is-closing");
    }
  });
})();