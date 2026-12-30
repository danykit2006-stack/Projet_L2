// Prépare les archives locatives, leur consultation et l'impression des documents.
(function () {
  var months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  // Crée les documents d'exemple utilisés pour les années déjà clôturées.
  function makeHistoricalYear(year, includeOpeningFile, includeClosingFile) {
    var records = [];
    if (includeOpeningFile) {
      records.push({
        id: "BAIL-" + year + "-001",
        type: "Contrat de bail",
        date: year + "-01-05",
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Document de démonstration"
      }, {
        id: "EDL-" + year + "-001",
        type: "État des lieux d’entrée",
        date: year + "-01-05",
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Document de démonstration"
      });
    }
    for (var index = 0; index < months.length; index += 1) {
      var month = months[index];
      records.push({
        id: "REC-" + year + "-" + String(index + 1).padStart(3, "0"),
        type: "Quittance de loyer · " + month,
        date: year + "-" + String(index + 1).padStart(2, "0") + "-05",
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: 400,
        status: "Loyer d’exemple"
      });
    }
    if (includeClosingFile) {
      records.push({
        id: "EDL-" + year + "-SORTIE",
        type: "État des lieux de sortie",
        date: year + "-12-31",
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: null,
        status: "Clôture du bail · exemple"
      }, {
        id: "CAUTION-" + year + "-001",
        type: "Décompte de caution",
        date: year + "-12-31",
        tenant: "Didier Ilunga",
        property: "Résidence Les Palmiers — Appt A1",
        amount: 720,
        status: "800 $ versés · 80 $ retenus"
      });
    }
    return {
      year: year,
      label: "Archives locatives",
      totalRent: totalRent(records),
      expectedRent: 4800,
      paidRent: 4800,
      tenants: ["Didier Ilunga"],
      documents: records,
      note: "Données d’exemple à remplacer par vos quittances et justificatifs réels."
    };
  }
  // Additionne uniquement les quittances de l'année.
  function totalRent(records) {
    var total = 0;
    for (var i = 0; i < records.length; i += 1) {
      if (records[i].type.indexOf("Quittance") === 0) total += records[i].amount || 0;
    }
    return total;
  }
  var firstArchiveYear = 2024;
  var archiveCoverImages = ["./images/archive/The Importance of Maintaining Accurate Records.jpg", "./images/archive/Organizing Documents Efficiently.jpg", "./images/archive/téléchargement (2).jpg", "./images/archive/téléchargement (1).jpg"];
  // Les archives 2026 utilisent les paiements enregistrés dans la page Paiements.
  // Lit les paiements enregistrés dans la page Paiements.
  var savedPayments = localStorage.getItem("payments");
  var defaultPayments = [{
    id: "REC-2026-001",
    tenant: "Jonathan Mbala",
    property: "Les Palmiers — Appt A1",
    amount: 400,
    expectedAmount: 400,
    dueAmount: 0,
    status: "Payé",
    date: "03 Déc. 2026"
  }, {
    id: "REC-2026-002",
    tenant: "Sarah Mbuyi",
    property: "Les Palmiers — Appt A2",
    amount: 200,
    expectedAmount: 350,
    dueAmount: 150,
    status: "Partiel",
    date: "05 Déc. 2026"
  }, {
    id: "DUE-2026-003",
    tenant: "Hervé Lumumba",
    property: "Appt 3B",
    amount: 0,
    expectedAmount: 600,
    dueAmount: 600,
    status: "En retard",
    date: "10 Déc. 2026"
  }];
  var currentPayments = defaultPayments;
  if (savedPayments) currentPayments = JSON.parse(savedPayments);
  var currentRent = 0;
  var expectedRent = 0;
  var currentTenants = [];
  var currentDocuments = [];
  // Transforme les paiements en documents à présenter dans l'archive de l'année.
  for (var paymentIndex = 0; paymentIndex < currentPayments.length; paymentIndex += 1) {
    var payment = currentPayments[paymentIndex];
    currentRent += payment.amount || 0;
    expectedRent += payment.expectedAmount || 0;
    currentTenants.push(payment.tenant);
    var type = "Avis d’échéance";
    if (payment.amount > 0) type = "Quittance de loyer";
    currentDocuments.push({
      id: payment.id,
      type: type,
      date: payment.date,
      tenant: payment.tenant,
      property: payment.property,
      amount: payment.amount,
      status: payment.status
    });
  }
  var defaultArchives = [
    makeHistoricalYear(2024, true, false),
    makeHistoricalYear(2025, false, true),
    {
      year: 2026,
      totalRent: currentRent,
      expectedRent: expectedRent,
      paidRent: currentRent,
      tenants: currentTenants,
      documents: currentDocuments,
      note: "Les données de décembre 2026 reprennent les exemples du tableau de bord des paiements."
    }
  ];

  // Toutes les archives sont enregistrées dans localStorage.
  // Lit les archives enregistrées.
  var savedArchivesText = localStorage.getItem("archives");
  var savedArchives = function () {
    if (savedArchivesText) {
      return JSON.parse(savedArchivesText);
    } else {
      return defaultArchives;
    }
  }();
  if (!savedArchivesText) {
    // Sauvegarde les archives au premier chargement.
    localStorage.setItem("archives", JSON.stringify(savedArchives));
  }
  // Remplace les exemples de l'année actuelle par les données des paiements.
  var currentYear = new Date().getFullYear();
  var livePayments = JSON.parse(localStorage.getItem("payments") || "[]");
  var liveDocuments = [];
  var liveRent = 0;
  var liveExpectedRent = 0;
  var liveTenants = [];
  for (var liveIndex = 0; liveIndex < livePayments.length; liveIndex += 1) {
    var livePayment = livePayments[liveIndex];
    var liveYearText = String(livePayment.month || livePayment.date || "").match(/\d{4}/);
    if (!liveYearText || Number(liveYearText[0]) !== currentYear) continue;
    var liveType = "Avis d’échéance";
    if (Number(livePayment.amount || 0) > 0) liveType = "Quittance de loyer";
    liveDocuments.push({
      id: livePayment.id,
      type: liveType,
      date: livePayment.date,
      tenant: livePayment.tenant,
      property: livePayment.property,
      amount: Number(livePayment.amount || 0),
      status: livePayment.status
    });
    liveRent += Number(livePayment.amount || 0);
    liveExpectedRent += Number(livePayment.expectedAmount || 0);
    if (livePayment.tenant && liveTenants.indexOf(livePayment.tenant) === -1) {
      liveTenants.push(livePayment.tenant);
    }
  }
  var currentArchive = {
    year: currentYear,
    label: "Archives locatives",
    totalRent: liveRent,
    expectedRent: liveExpectedRent,
    paidRent: liveRent,
    tenants: liveTenants,
    documents: liveDocuments,
    note: "Les documents de l’année en cours reprennent les paiements actuellement enregistrés."
  };
  var currentArchiveFound = false;
  for (var currentArchiveIndex = 0; currentArchiveIndex < savedArchives.length; currentArchiveIndex += 1) {
    if (savedArchives[currentArchiveIndex].year === currentYear) {
      savedArchives[currentArchiveIndex] = currentArchive;
      currentArchiveFound = true;
    }
  }
  if (!currentArchiveFound) savedArchives.push(currentArchive);
  localStorage.setItem("archives", JSON.stringify(savedArchives));
  window.addEventListener("storage", function (event) {
    if (event.key === "payments" || event.key === "tenants" || event.key === "residences") {
      window.location.reload();
    }
  });
  // Cherche les données enregistrées pour une année donnée.
  function getSavedArchive(year) {
    for (var archiveIndex = 0; archiveIndex < savedArchives.length; archiveIndex += 1) {
      if (savedArchives[archiveIndex].year === year) return savedArchives[archiveIndex];
    }
    return null;
  }
  // Fournit une archive vide quand une année n'a pas encore de documents.
  function createEmptyYear(year) {
    return {
      year,
      totalRent: 0,
      expectedRent: 0,
      paidRent: 0,
      tenants: [],
      documents: [],
      note: "L’année " + year + " a été créée automatiquement. Aucun document n’est encore enregistré."
    };
  }
  // Construit la liste continue des années à afficher dans le carrousel.
  function buildArchiveYears(year) {
    var years = [];
    for (var archiveYear = firstArchiveYear; archiveYear <= year; archiveYear += 1) {
      var sourceArchive = getSavedArchive(archiveYear);
      if (!sourceArchive) sourceArchive = createEmptyYear(archiveYear);
      var label = "Archives locatives";
      if (archiveYear === year) label = "Année en cours";
      years.push({
        year: sourceArchive.year,
        totalRent: sourceArchive.totalRent,
        expectedRent: sourceArchive.expectedRent,
        paidRent: sourceArchive.paidRent,
        tenants: sourceArchive.tenants,
        documents: sourceArchive.documents,
        note: sourceArchive.note,
        label: label,
        isCurrent: archiveYear === year
      });
    }
    return years;
  }
  var archiveYears = buildArchiveYears(currentYear);
  var state = {
    activeIndex: archiveYears.length - 1,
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
  var elements = {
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
    printSheet: document.getElementById("archivePrintSheet"),
    toast: document.getElementById("archiveToast")
  };
  document.getElementById("archiveYearCount").textContent = String(archiveYears.length).padStart(2, "0");
  // Formate les montants et les dates utilisés dans les archives.
  function formatMoney(amount) {
    if (amount === null || amount === undefined) {
      return "—";
    }
    return new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 0
    }).format(amount) + " $";
  }
  function formatDate(value) {
    var date = new Date(value + "T12:00:00");
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(date);
  }
  // Crée une carte d'année avec son accès au dossier.
  function createYearCard(archive, index) {
    var card = document.createElement("article");
    card.className = "archive-year-card";
    card.dataset.index = String(index);
    card.dataset.year = String(archive.year);
    card.dataset.current = String(archive.isCurrent);
    card.style.setProperty("--card-delay", (220 + index * 70) + "ms");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Ouvrir les archives de " + archive.year);
    var cover = document.createElement("div");
    cover.className = "archive-year-card__cover";
    var coverImage = document.createElement("img");
    coverImage.className = "archive-year-card__image";
    coverImage.src = archiveCoverImages[(archive.year - firstArchiveYear) % archiveCoverImages.length];
    coverImage.alt = "";
    coverImage.setAttribute("aria-hidden", "true");
    var year = document.createElement("span");
    year.className = "archive-year-card__year";
    year.textContent = String(archive.year);
    var ornament = document.createElement("span");
    ornament.className = "archive-year-card__ornament";
    ornament.setAttribute("aria-hidden", "true");
    ornament.textContent = "✦";
    var caption = document.createElement("span");
    caption.className = "archive-year-card__cover-caption";
    caption.textContent = function () {
      if (archive.isCurrent) {
        return "EN COURS";
      } else {
        return "DOSSIER CLÔTURÉ";
      }
    }();
    cover.append(coverImage, ornament, year, caption);
    var details = document.createElement("div");
    details.className = "archive-year-card__details";
    var title = document.createElement("h2");
    title.className = "archive-year-card__title";
    title.textContent = archive.label;
    var meta = document.createElement("div");
    meta.className = "archive-year-card__meta";
    var documentTotal = document.createElement("span");
    documentTotal.textContent = archive.documents.length + " documents";
    var rentTotal = document.createElement("strong");
    rentTotal.textContent = formatMoney(archive.totalRent);
    meta.append(documentTotal, rentTotal);
    var open = document.createElement("div");
    open.className = "archive-year-card__open";
    var openLabel = document.createElement("span");
    openLabel.textContent = "CONSULTER LE DOSSIER";
    var arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    open.append(openLabel, arrow);
    details.append(title, meta, open);
    card.append(cover, details);
    card.addEventListener("click", function () {
      if (index === state.activeIndex) {
        openArchive(archive);
      } else {
        goToYear(index);
      }
    });
    card.addEventListener("keydown", function (event) {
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
  // Reconstruit les cartes affichées dans le carrousel.
  function renderCards() {
    var fragment = document.createDocumentFragment();
    (function () {
      var _source0 = archiveYears;
      for (var _index0 = 0; _index0 < _source0.length; _index0++) {
        var _item0 = _source0[_index0];
        var _index0 = _index0;
        var _source0 = _source0;
        (function () {
          var archive = _item0;
          var index = _index0;
          (function () {
            return fragment.append(createYearCard(archive, index));
          })();
        })();
      }
    })();
    elements.track.replaceChildren(fragment);
  }
  // Aligne les cartes et les indicateurs sur l'année active.
  function syncCarousel() {
    var current = archiveYears[state.activeIndex];
    (function () {
      var _source1 = elements.track.querySelectorAll(".archive-year-card");
      for (var _index1 = 0; _index1 < _source1.length; _index1++) {
        var _item1 = _source1[_index1];
        var _index1 = _index1;
        var _source1 = _source1;
        (function () {
          var card = _item1;
          var index = _index1;
          (function () {
            var offset = index - state.activeIndex;
            var half = Math.floor(archiveYears.length / 2);
            if (offset > half) offset -= archiveYears.length;
            if (offset < -half) offset += archiveYears.length;
            card.dataset.offset = String(offset);
            card.setAttribute("aria-current", function () {
              if (offset === 0) {
                return "true";
              } else {
                return "false";
              }
            }());
          })();
        })();
      }
    })();
    elements.activeYear.textContent = String(current.year);
    elements.activeLabel.textContent = current.label;
    elements.position.textContent = String(state.activeIndex + 1).padStart(2, "0") + " / " + String(archiveYears.length).padStart(2, "0");
    if (!state.isAutoplay) {
      elements.progress.style.width = ((state.activeIndex + 1) / archiveYears.length * 100) + "%";
    }
  }
  // Change d'année et met à jour le carrousel.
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
  // Vérifie au retour sur la page si une nouvelle année a commencé.
  function checkAnnualRollover() {
    var year = new Date().getFullYear();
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
    var item = document.createElement("div");
    item.className = "archive-summary__item";
    var itemLabel = document.createElement("span");
    itemLabel.textContent = label;
    var itemValue = document.createElement("strong");
    itemValue.textContent = value;
    item.append(itemLabel, itemValue);
    elements.dialogSummary.append(item);
  }
  // Filtre les documents du dossier ouvert puis les affiche.
  function renderDocuments() {
    var archive = state.dialogYear;
    if (!archive) return;
    var query = elements.search.value.trim().toLocaleLowerCase("fr");
    var records = [];
    for (var recordIndex = 0; recordIndex < archive.documents.length; recordIndex += 1) {
      var searchableRecord = archive.documents[recordIndex];
      var searchableText = (searchableRecord.id + " " + searchableRecord.type + " " + searchableRecord.tenant + " " +
        searchableRecord.property + " " + searchableRecord.status).toLocaleLowerCase("fr");
      if (searchableText.indexOf(query) !== -1) records.push(searchableRecord);
    }
    elements.documentList.replaceChildren();
    (function () {
      var _source11 = records;
      for (var _index11 = 0; _index11 < _source11.length; _index11++) {
        var _item11 = _source11[_index11];
        var _index11 = _index11;
        var _source11 = _source11;
        (function () {
          var record = _item11;
          (function () {
            var row = document.createElement("article");
            row.className = "archive-document";
            var date = document.createElement("time");
            date.className = "archive-document__date";
            date.dateTime = record.date;
            date.textContent = formatDate(record.date);
            var main = document.createElement("div");
            main.className = "archive-document__main";
            var title = document.createElement("span");
            title.className = "archive-document__title";
            title.textContent = record.type;
            var detail = document.createElement("span");
            detail.className = "archive-document__detail";
            detail.textContent = record.tenant + " · " + record.property + " · " + record.status;
            main.append(title, detail);
            var amount = document.createElement("strong");
            amount.className = "archive-document__amount";
            amount.textContent = formatMoney(record.amount);
            var print = document.createElement("button");
            print.type = "button";
            print.className = "archive-document__print";
            print.textContent = "Imprimer / PDF";
            print.setAttribute("aria-label", "Imprimer " + record.type + " " + record.id);
            print.addEventListener("click", function () {
              return printDocument(archive.year, record);
            });
            row.append(date, main, amount, print);
            elements.documentList.append(row);
          })();
        })();
      }
    })();
    elements.documentCount.textContent = records.length + " document";
    if (records.length !== 1) elements.documentCount.textContent += "s";
    elements.empty.hidden = records.length > 0;
  }
  // Ouvre le dossier choisi et affiche son résumé.
  function openArchive(archive) {
    state.dialogYear = archive;
    elements.dialogTitle.textContent = "Archives " + archive.year;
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
  // Prépare une quittance ou un avis dans la feuille d'impression.
  function printDocument(year, record) {
    var article = document.createElement("article");
    article.className = "archive-print-document";
    var brand = document.createElement("p");
    brand.className = "archive-print-document__brand";
    brand.textContent = "PROPIFY · ARCHIVES LOCATIVES";
    var title = document.createElement("h1");
    title.textContent = record.type;
    var reference = document.createElement("p");
    reference.className = "archive-print-document__reference";
    reference.textContent = "Référence " + record.id + " · Archives " + year;
    article.append(brand, title, reference);

    var details = [
      ["Date", formatDate(record.date)],
      ["Locataire", record.tenant],
      ["Logement", record.property],
      ["Montant", formatMoney(record.amount)],
      ["Statut", record.status]
    ];
    for (var detailIndex = 0; detailIndex < details.length; detailIndex += 1) {
      var row = document.createElement("div");
      row.className = "archive-print-document__row";
      var label = document.createElement("span");
      label.textContent = details[detailIndex][0];
      var value = document.createElement("strong");
      value.textContent = details[detailIndex][1];
      row.append(label, value);
      article.appendChild(row);
    }

    var footer = document.createElement("p");
    footer.className = "archive-print-document__footer";
    footer.textContent = "Document généré depuis les archives de Propify.";
    article.appendChild(footer);
    elements.printSheet.replaceChildren(article);
    window.print();
  }
  var toastTimer;
  // Affiche un court message temporaire à l'écran.
  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      return elements.toast.classList.remove("is-visible");
    }, 2800);
  }
  // Active ou met en pause le passage automatique des années.
  function toggleAutoplay() {
    state.isAutoplay = !state.isAutoplay;
    state.autoplayProgress = 0;
    elements.playIcon.hidden = state.isAutoplay;
    elements.pauseIcon.hidden = !state.isAutoplay;
    elements.autoplay.classList.toggle("is-active", state.isAutoplay);
    elements.autoplay.setAttribute("aria-pressed", String(state.isAutoplay));
    elements.autoplay.setAttribute("aria-label", function () {
      if (state.isAutoplay) {
        return "Mettre en pause le défilement automatique";
      } else {
        return "Lancer le défilement automatique";
      }
    }());
    syncCarousel();
  }
  // Fait avancer l'animation du carrousel et sa barre de progression.
  function tickAutoplay(timestamp) {
    if (state.lastFrameTime === null) {
      state.lastFrameTime = timestamp;
    }
    var elapsed = timestamp - state.lastFrameTime;
    state.lastFrameTime = timestamp;
    if (state.isAutoplay && !state.isDialogOpen && !state.isDragging) {
      state.autoplayProgress += elapsed;
      var progress = Math.min(state.autoplayProgress / state.autoplayDurationMs, 1);
      elements.progress.style.width = (progress * 100) + "%";
      if (progress >= 1) {
        state.autoplayProgress = 0;
        goNext();
      }
    }
    window.requestAnimationFrame(tickAutoplay);
  }
  // Relie les boutons, le clavier et la recherche aux fonctions des archives.
  function attachListeners() {
    elements.sidePrev.addEventListener("click", goPrevious);
    elements.sideNext.addEventListener("click", goNext);
    elements.dockPrev.addEventListener("click", goPrevious);
    elements.dockNext.addEventListener("click", goNext);
    elements.autoplay.addEventListener("click", toggleAutoplay);
    document.getElementById("closeArchiveDialog").addEventListener("click", closeArchive);
    elements.dialog.addEventListener("close", function () {
      state.isDialogOpen = false;
    });
    elements.dialog.addEventListener("click", function (event) {
      if (event.target === elements.dialog) {
        closeArchive();
      }
    });
    elements.search.addEventListener("input", renderDocuments);
    window.addEventListener("focus", checkAnnualRollover);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) checkAnnualRollover();
    });
    window.addEventListener("keydown", function (event) {
      if (state.isDialogOpen || event.target.matches("input, textarea, select, [contenteditable='true']")) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    });
    elements.stage.addEventListener("pointerdown", function (event) {
      if (event.target.closest("button")) return;
      state.isDragging = true;
      state.dragStartX = event.clientX;
    });
    window.addEventListener("pointerup", function (event) {
      if (!state.isDragging) return;
      var deltaX = event.clientX - state.dragStartX;
      state.isDragging = false;
      if (Math.abs(deltaX) > 40) {
        (function () {
          if (deltaX < 0) {
            return goNext();
          } else {
            return goPrevious();
          }
        })();
      }
    });
    elements.stage.addEventListener("wheel", function (event) {
      if (state.isDialogOpen) return;
      var delta = function () {
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
          return event.deltaX;
        } else {
          return event.deltaY;
        }
      }();
      if (Math.abs(delta) < 22 || state.wheelLock) return;
      event.preventDefault();
      state.wheelLock = true;
      (function () {
        if (delta > 0) {
          return goNext();
        } else {
          return goPrevious();
        }
      })();
      window.setTimeout(function () {
        state.wheelLock = false;
      }, 320);
    }, {
      passive: false
    });
  }
  renderCards();
  syncCarousel();
  attachListeners();
  window.setInterval(checkAnnualRollover, 60_000);
  window.requestAnimationFrame(tickAutoplay);
})();
