(() => {
  const storageKey = "compteur_page_invoices";
  const rawInvoices = localStorage.getItem(storageKey);
  const parsedInvoices = rawInvoices === null ? [] : JSON.parse(rawInvoices);
  const validStatuses = ["paid", "unpaid"];

  if (!Array.isArray(parsedInvoices) || parsedInvoices.some(invoice =>
    !invoice ||
    typeof invoice.id !== "string" ||
    !["SNEL", "REGIDESO"].includes(invoice.provider) ||
    !["Résidence Les Palmiers", "Immeuble Étoile"].includes(invoice.residence) ||
    typeof invoice.period !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(invoice.period) ||
    !Number.isFinite(invoice.amount) ||
    invoice.amount <= 0 ||
    !validStatuses.includes(invoice.status)
  )) {
    throw new Error("Les factures enregistrées sont invalides.");
  }

  let invoices = parsedInvoices;
  let activeProvider = "SNEL";
  let toastTimer;

  const rows = document.getElementById("invoiceRows");
  const search = document.getElementById("invoiceSearch");
  const dialog = document.getElementById("invoiceDialog");
  const form = document.getElementById("invoiceForm");
  const providerSelect = document.getElementById("invoiceProvider");
  const residenceSelect = document.getElementById("invoiceResidence");
  const periodInput = document.getElementById("invoicePeriod");
  const amountInput = document.getElementById("invoiceAmount");
  const statusSelect = document.getElementById("invoiceStatus");
  const errorMessage = document.getElementById("invoiceError");
  const toast = document.getElementById("compteurToast");

  function formatMoney(amount) {
    return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(amount)} $`;
  }

  function formatPeriod(value) {
    const date = new Date(`${value}-01T12:00:00`);
    return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(date);
  }

  function saveInvoices() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(invoices));
      return true;
    } catch (error) {
      console.error("Impossible d’enregistrer les factures dans ce navigateur.", error);
      return false;
    }
  }

  function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  }

  function renderInvoices() {
    const query = search.value.trim().toLocaleLowerCase("fr");
    const visibleInvoices = invoices
      .filter(invoice => invoice.provider === activeProvider)
      .filter(invoice =>
        `${invoice.provider} ${invoice.residence} ${invoice.period} ${invoice.status}`
          .toLocaleLowerCase("fr")
          .includes(query)
      )
      .sort((a, b) => b.period.localeCompare(a.period));

    rows.replaceChildren();
    visibleInvoices.forEach(invoice => {
      const row = document.createElement("tr");
      row.append(
        createCell(invoice.provider),
        createCell(formatPeriod(invoice.period)),
        createCell(invoice.residence),
        createCell(formatMoney(invoice.amount))
      );

      const statusCell = document.createElement("td");
      const status = document.createElement("button");
      status.type = "button";
      status.className = `facture-statut facture-statut--${invoice.status}`;
      status.textContent = invoice.status === "paid" ? "Payée" : "À payer";
      status.setAttribute("aria-pressed", String(invoice.status === "paid"));
      status.setAttribute(
        "aria-label",
        invoice.status === "paid"
          ? `Marquer la facture ${invoice.provider} ${formatPeriod(invoice.period)} comme à payer`
          : `Marquer la facture ${invoice.provider} ${formatPeriod(invoice.period)} comme payée`
      );
      status.addEventListener("click", () => {
        const previousStatus = invoice.status;
        invoice.status = previousStatus === "paid" ? "unpaid" : "paid";
        if (!saveInvoices()) {
          invoice.status = previousStatus;
          showToast("Impossible de mettre à jour le statut de la facture.");
        }
        renderInvoices();
        renderSummary();
      });
      statusCell.append(status);
      row.append(statusCell);
      rows.append(row);
    });

    const hasInvoicesForProvider = invoices.some(invoice => invoice.provider === activeProvider);
    const emptyMessage = document.getElementById("emptyInvoices");
    emptyMessage.textContent = query
      ? "Aucune facture ne correspond à cette recherche."
      : hasInvoicesForProvider
        ? "Aucune facture pour ce service."
        : `Aucune facture ${activeProvider} enregistrée. Ajoutez votre première charge.`;
    emptyMessage.hidden = visibleInvoices.length > 0;
  }

  function renderSummary() {
    const totals = { SNEL: 0, REGIDESO: 0 };
    let totalAmount = 0;
    let unpaidAmount = 0;
    let paidCount = 0;

    invoices.forEach(invoice => {
      totals[invoice.provider] += invoice.amount;
      totalAmount += invoice.amount;
      if (invoice.status === "unpaid") {
        unpaidAmount += invoice.amount;
      } else {
        paidCount += 1;
      }
    });

    document.querySelector('[data-total="SNEL"]').textContent = formatMoney(totals.SNEL);
    document.querySelector('[data-total="REGIDESO"]').textContent = formatMoney(totals.REGIDESO);
    document.getElementById("totalAmount").textContent = formatMoney(totalAmount);
    document.getElementById("unpaidAmount").textContent = formatMoney(unpaidAmount);
    document.getElementById("paidCount").textContent = `${paidCount} facture${paidCount === 1 ? "" : "s"}`;
  }

  function selectProvider(provider) {
    activeProvider = provider;
    document.querySelectorAll(".service-card").forEach(card => {
      const selected = card.dataset.provider === provider;
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    });
    renderInvoices();
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function openDialog() {
    errorMessage.textContent = "";
    form.reset();
    providerSelect.value = activeProvider;
    const now = new Date();
    periodInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    statusSelect.value = "unpaid";
    dialog.showModal();
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    errorMessage.textContent = "";
  }

  document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("click", () => selectProvider(card.dataset.provider));
  });
  search.addEventListener("input", renderInvoices);
  document.getElementById("openInvoiceDialog").addEventListener("click", openDialog);
  document.getElementById("openInvoiceDialogAside").addEventListener("click", openDialog);
  document.getElementById("closeInvoiceDialog").addEventListener("click", closeDialog);
  document.getElementById("cancelInvoiceDialog").addEventListener("click", closeDialog);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const amount = Number(amountInput.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      errorMessage.textContent = "Saisissez un montant de facture valide.";
      amountInput.focus();
      return;
    }

    invoices.push({
      id: `invoice-${Date.now()}`,
      provider: providerSelect.value,
      residence: residenceSelect.value,
      period: periodInput.value,
      amount,
      status: statusSelect.value
    });
    if (!saveInvoices()) {
      invoices.pop();
      errorMessage.textContent = "La facture n’a pas pu être enregistrée dans ce navigateur.";
      return;
    }

    const provider = providerSelect.value;
    closeDialog();
    selectProvider(provider);
    renderSummary();
    showToast(`Facture ${provider} enregistrée.`);
  });

  selectProvider(activeProvider);
  renderSummary();
})();
