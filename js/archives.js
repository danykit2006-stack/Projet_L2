(() => {
  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  function makeHistoricalYear(year, includeOpeningFile, includeClosingFile) {
    const records = [];
    if (includeOpeningFile) {
      records.push({
        id: `BAIL-${year}-001`,
        type: "Contrat de bail",
        date: `${year}-01-05`,
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Document de démonstration"
      }, {
        id: `EDL-${year}-001`,
        type: "État des lieux d’entrée",
        date: `${year}-01-05`,
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Document de démonstration"
      });
    }

    months.forEach((month, index) => {
      records.push({
        id: `REC-${year}-${String(index + 1).padStart(3, "0")}`,
        type: `Quittance de loyer · ${month}`,
        date: `${year}-${String(index + 1).padStart(2, "0")}-05`,
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: 400,
        status: "Loyer d’exemple"
      });
    });

    if (includeClosingFile) {
      records.push({
        id: `EDL-${year}-SORTIE`,
        type: "État des lieux de sortie",
        date: `${year}-12-31`,
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Clôture du bail · exemple"
      }, {
        id: `CAUTION-${year}-001`,
        type: "Décompte de caution",
        date: `${year}-12-31`,
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: 720,
        status: "800 $ versés · 80 $ retenus"
      });
    }

    return {
      year,
      label: "Archives locatives",
      totalRent: records.filter(record => record.type.startsWith("Quittance")).reduce((total, record) => total + record.amount, 0),
      expectedRent: 4800,
      paidRent: 4800,
      tenants: ["Didier Ilunga"],
      documents: records,
      note: "Données d’exemple à remplacer par vos quittances et justificatifs réels."
    };
  }

  const firstArchiveYear = 2024;
  const archiveCoverImages = [
    "./images/archive/The Importance of Maintaining Accurate Records.jpg",
    "./images/archive/Organizing Documents Efficiently.jpg",
    "./images/archive/téléchargement (2).jpg",
    "./images/archive/téléchargement (1).jpg"
  ];
  const historicalArchives = new Map([
    [2024, makeHistoricalYear(2024, true, false)],
    [2025, makeHistoricalYear(2025, false, true)],
    [2026, {
      year: 2026,
      totalRent: 600,
      expectedRent: 1350,
      paidRent: 600,
      tenants: ["Jonathan Mbala", "Sarah Mbuyi", "Hervé Lumumba"],
      documents: [
        { id: "REC-2026-001", type: "Quittance · Décembre 2026", date: "2026-12-03", tenant: "Jonathan Mbala", property: "Les Palmiers — Appt A1", amount: 400, status: "Payé" },
        { id: "REC-2026-002", type: "Quittance partielle · Décembre 2026", date: "2026-12-05", tenant: "Sarah Mbuyi", property: "Les Palmiers — Appt A2", amount: 200, status: "Partiel · 150 $ restant" },
        { id: "DUE-2026-003", type: "Avis d’échéance · Décembre 2026", date: "2026-12-10", tenant: "Hervé Lumumba", property: "Immeuble Étoile — Appt 3B", amount: 600, status: "À encaisser" }
      ],
      note: "Les données de décembre 2026 reprennent les exemples du tableau de bord des paiements."
    }]
  ]);

  function createEmptyYear(year) {
    return {
      year,
      totalRent: 0,
      expectedRent: 0,
      paidRent: 0,
      tenants: [],
      documents: [],
      note: `L’année ${year} a été créée automatiquement. Aucun document n’est encore enregistré.`
    };
  }

  function buildArchiveYears(year) {
    const years = [];
    for (let archiveYear = firstArchiveYear; archiveYear <= year; archiveYear += 1) {
      const archive = historicalArchives.get(archiveYear) || createEmptyYear(archiveYear);
      years.push({
        ...archive,
        label: archiveYear === year ? "Année en cours" : "Archives locatives",
        isCurrent: archiveYear === year
      });
    }
    return years;
  }

  let currentYear = new Date().getFullYear();
  let archiveYears = buildArchiveYears(currentYear);

  const state = {
    activeIndex: Math.max(0, archiveYears.findIndex(archive => archive.isCurrent)),
    isAutoplay: false,
    isDialogOpen: false,
    autoplayProgress: 0,
    autoplayDurationMs: 6500,
    lastFrameTime: null,
    dragStartX: 0,
    isDragging: false,
    wheelLock: false,
    dialogYear: null
  };

  const elements = {
    carousel: document.getElementById("archiveCarousel"),
    stage: document.getElementById("archiveStage"),
    track: document.getElementById("archiveTrack"),
    sidePrev: document.getElementById("archivePrev"),
    sideNext: document.getElementById("archiveNext"),
    dockPrev: document.getElementById("dockArchivePrev"),
    dockNext: document.getElementById("dockArchiveNext"),
    autoplay: document.getElementById("archiveAutoplay"),
    playIcon: document.getElementById("archivePlayIcon"),
    pauseIcon: document.getElementById("archivePauseIcon"),
    activeYear: document.getElementById("activeYear"),
    activeLabel: document.getElementById("activeYearLabel"),
    progress: document.getElementById("archiveProgress"),
    position: document.getElementById("archivePosition"),
    dialog: document.getElementById("archiveDialog"),
    dialogTitle: document.getElementById("archiveDialogTitle"),
    dialogSummary: document.getElementById("archiveSummary"),
    documentList: document.getElementById("archiveDocumentList"),
    documentCount: document.getElementById("archiveDocumentCount"),
    empty: document.getElementById("archiveEmpty"),
    note: document.getElementById("archiveDialogNote"),
    search: document.getElementById("archiveSearch"),
    toast: document.getElementById("archiveToast")
  };
  document.getElementById("archiveYearCount").textContent = String(archiveYears.length).padStart(2, "0");

  function formatMoney(amount) {
    if (amount === null || amount === undefined) {
      return "—";
    }
    return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount)} $`;
  }

  function formatDate(value) {
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(date);
  }

  function createYearCard(archive, index) {
    const card = document.createElement("article");
    card.className = "archive-year-card";
    card.dataset.index = String(index);
    card.dataset.year = String(archive.year);
    card.dataset.current = String(archive.isCurrent);
    card.style.setProperty("--card-delay", `${220 + index * 70}ms`);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Ouvrir les archives de ${archive.year}`);

    const cover = document.createElement("div");
    cover.className = "archive-year-card__cover";
    const coverImage = document.createElement("img");
    coverImage.className = "archive-year-card__image";
    coverImage.src = archiveCoverImages[(archive.year - firstArchiveYear) % archiveCoverImages.length];
    coverImage.alt = "";
    coverImage.setAttribute("aria-hidden", "true");
    const year = document.createElement("span");
    year.className = "archive-year-card__year";
    year.textContent = String(archive.year);
    const ornament = document.createElement("span");
    ornament.className = "archive-year-card__ornament";
    ornament.setAttribute("aria-hidden", "true");
    ornament.textContent = "✦";
    const caption = document.createElement("span");
    caption.className = "archive-year-card__cover-caption";
    caption.textContent = archive.isCurrent ? "EN COURS" : "DOSSIER CLÔTURÉ";
    cover.append(coverImage, ornament, year, caption);

    const details = document.createElement("div");
    details.className = "archive-year-card__details";
    const title = document.createElement("h2");
    title.className = "archive-year-card__title";
    title.textContent = archive.label;
    const meta = document.createElement("div");
    meta.className = "archive-year-card__meta";
    const documentTotal = document.createElement("span");
    documentTotal.textContent = `${archive.documents.length} documents`;
    const rentTotal = document.createElement("strong");
    rentTotal.textContent = formatMoney(archive.totalRent);
    meta.append(documentTotal, rentTotal);
    const open = document.createElement("div");
    open.className = "archive-year-card__open";
    const openLabel = document.createElement("span");
    openLabel.textContent = "CONSULTER LE DOSSIER";
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    open.append(openLabel, arrow);
    details.append(title, meta, open);
    card.append(cover, details);

    card.addEventListener("click", () => {
      if (index === state.activeIndex) {
        openArchive(archive);
      } else {
        goToYear(index);
      }
    });
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (index === state.activeIndex) {
          openArchive(archive);
        } else {
          goToYear(index);
        }
      }
    });
    return card;
  }

  function renderCards() {
    const fragment = document.createDocumentFragment();
    archiveYears.forEach((archive, index) => fragment.append(createYearCard(archive, index)));
    elements.track.replaceChildren(fragment);
  }

  function syncCarousel() {
    const current = archiveYears[state.activeIndex];
    elements.track.querySelectorAll(".archive-year-card").forEach((card, index) => {
      let offset = index - state.activeIndex;
      const half = Math.floor(archiveYears.length / 2);
      if (offset > half) offset -= archiveYears.length;
      if (offset < -half) offset += archiveYears.length;
      card.dataset.offset = String(offset);
      card.setAttribute("aria-current", offset === 0 ? "true" : "false");
    });
    elements.activeYear.textContent = String(current.year);
    elements.activeLabel.textContent = current.label;
    elements.position.textContent = `${String(state.activeIndex + 1).padStart(2, "0")} / ${String(archiveYears.length).padStart(2, "0")}`;
    if (!state.isAutoplay) {
      elements.progress.style.width = `${((state.activeIndex + 1) / archiveYears.length) * 100}%`;
    }
  }

  function goToYear(index) {
    state.activeIndex = (index + archiveYears.length) % archiveYears.length;
    state.autoplayProgress = 0;
    if (state.isAutoplay) {
      elements.progress.style.width = "0%";
    }
    syncCarousel();
  }

  function goNext() {
    goToYear(state.activeIndex + 1);
  }

  function goPrevious() {
    goToYear(state.activeIndex - 1);
  }

  function checkAnnualRollover() {
    const year = new Date().getFullYear();
    if (year === currentYear) return;

    currentYear = year;
    archiveYears = buildArchiveYears(currentYear);
    state.activeIndex = archiveYears.length - 1;
    state.autoplayProgress = 0;
    if (elements.dialog.open) {
      elements.dialog.close();
    }
    state.isDialogOpen = false;
    document.getElementById("archiveYearCount").textContent = String(archiveYears.length).padStart(2, "0");
    renderCards();
    syncCarousel();
  }

  function appendSummaryItem(label, value) {
    const item = document.createElement("div");
    item.className = "archive-summary__item";
    const itemLabel = document.createElement("span");
    itemLabel.textContent = label;
    const itemValue = document.createElement("strong");
    itemValue.textContent = value;
    item.append(itemLabel, itemValue);
    elements.dialogSummary.append(item);
  }

  function renderDocuments() {
    const archive = state.dialogYear;
    if (!archive) return;
    const query = elements.search.value.trim().toLocaleLowerCase("fr");
    const records = archive.documents.filter(record =>
      `${record.id} ${record.type} ${record.tenant} ${record.property} ${record.status}`.toLocaleLowerCase("fr").includes(query)
    );
    elements.documentList.replaceChildren();
    records.forEach(record => {
      const row = document.createElement("article");
      row.className = "archive-document";
      const date = document.createElement("time");
      date.className = "archive-document__date";
      date.dateTime = record.date;
      date.textContent = formatDate(record.date);

      const main = document.createElement("div");
      main.className = "archive-document__main";
      const title = document.createElement("span");
      title.className = "archive-document__title";
      title.textContent = record.type;
      const detail = document.createElement("span");
      detail.className = "archive-document__detail";
      detail.textContent = `${record.tenant} · ${record.property} · ${record.status}`;
      main.append(title, detail);

      const amount = document.createElement("strong");
      amount.className = "archive-document__amount";
      amount.textContent = formatMoney(record.amount);
      const download = document.createElement("button");
      download.type = "button";
      download.className = "archive-document__download";
      download.textContent = "Télécharger";
      download.setAttribute("aria-label", `Télécharger ${record.type} ${record.id}`);
      download.addEventListener("click", () => downloadDocument(archive.year, record));
      row.append(date, main, amount, download);
      elements.documentList.append(row);
    });

    elements.documentCount.textContent = `${records.length} document${records.length === 1 ? "" : "s"}`;
    elements.empty.hidden = records.length > 0;
  }

  function openArchive(archive) {
    state.dialogYear = archive;
    elements.dialogTitle.textContent = `Archives ${archive.year}`;
    elements.dialogSummary.replaceChildren();
    appendSummaryItem("Loyers encaissés", formatMoney(archive.paidRent));
    appendSummaryItem("Loyers attendus", formatMoney(archive.expectedRent));
    appendSummaryItem("Locataires archivés", String(archive.tenants.length));
    elements.note.textContent = archive.note;
    elements.search.value = "";
    renderDocuments();
    state.isDialogOpen = true;
    elements.dialog.showModal();
  }

  function closeArchive() {
    if (elements.dialog.open) {
      elements.dialog.close();
    }
    state.isDialogOpen = false;
  }

  function downloadDocument(year, record) {
    const content = [
      "ARCHIVES LOCATIVES — IMMOGEST",
      `Année : ${year}`,
      `Document : ${record.type}`,
      `Référence : ${record.id}`,
      `Date : ${formatDate(record.date)}`,
      `Locataire : ${record.tenant}`,
      `Logement : ${record.property}`,
      `Montant : ${formatMoney(record.amount)}`,
      `Statut : ${record.status}`,
      "",
      "Document généré depuis les archives du tableau de bord."
    ].join("\r\n");
    const file = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${record.id.toLowerCase()}.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Document ${record.id} téléchargé.`);
  }

  let toastTimer;
  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
  }

  function toggleAutoplay() {
    state.isAutoplay = !state.isAutoplay;
    state.autoplayProgress = 0;
    elements.playIcon.hidden = state.isAutoplay;
    elements.pauseIcon.hidden = !state.isAutoplay;
    elements.autoplay.classList.toggle("is-active", state.isAutoplay);
    elements.autoplay.setAttribute("aria-pressed", String(state.isAutoplay));
    elements.autoplay.setAttribute("aria-label", state.isAutoplay ? "Mettre en pause le défilement automatique" : "Lancer le défilement automatique");
    syncCarousel();
  }

  function tickAutoplay(timestamp) {
    if (state.lastFrameTime === null) {
      state.lastFrameTime = timestamp;
    }
    const elapsed = timestamp - state.lastFrameTime;
    state.lastFrameTime = timestamp;
    if (state.isAutoplay && !state.isDialogOpen && !state.isDragging) {
      state.autoplayProgress += elapsed;
      const progress = Math.min(state.autoplayProgress / state.autoplayDurationMs, 1);
      elements.progress.style.width = `${progress * 100}%`;
      if (progress >= 1) {
        state.autoplayProgress = 0;
        goNext();
      }
    }
    window.requestAnimationFrame(tickAutoplay);
  }

  function attachListeners() {
    elements.sidePrev.addEventListener("click", goPrevious);
    elements.sideNext.addEventListener("click", goNext);
    elements.dockPrev.addEventListener("click", goPrevious);
    elements.dockNext.addEventListener("click", goNext);
    elements.autoplay.addEventListener("click", toggleAutoplay);
    document.getElementById("closeArchiveDialog").addEventListener("click", closeArchive);
    elements.dialog.addEventListener("close", () => {
      state.isDialogOpen = false;
    });
    elements.dialog.addEventListener("click", event => {
      if (event.target === elements.dialog) {
        closeArchive();
      }
    });
    elements.search.addEventListener("input", renderDocuments);
    window.addEventListener("focus", checkAnnualRollover);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkAnnualRollover();
    });

    window.addEventListener("keydown", event => {
      if (state.isDialogOpen || event.target.matches("input, textarea, select, [contenteditable='true']")) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    });

    elements.stage.addEventListener("pointerdown", event => {
      if (event.target.closest("button")) return;
      state.isDragging = true;
      state.dragStartX = event.clientX;
    });
    window.addEventListener("pointerup", event => {
      if (!state.isDragging) return;
      const deltaX = event.clientX - state.dragStartX;
      state.isDragging = false;
      if (Math.abs(deltaX) > 40) {
        deltaX < 0 ? goNext() : goPrevious();
      }
    });
    elements.stage.addEventListener("wheel", event => {
      if (state.isDialogOpen) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 22 || state.wheelLock) return;
      event.preventDefault();
      state.wheelLock = true;
      delta > 0 ? goNext() : goPrevious();
      window.setTimeout(() => {
        state.wheelLock = false;
      }, 320);
    }, { passive: false });
  }

  renderCards();
  syncCarousel();
  attachListeners();
  window.setInterval(checkAnnualRollover, 60_000);
  window.requestAnimationFrame(tickAutoplay);
})();
