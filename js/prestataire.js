// Gère les prestataires, leurs interventions et les fenêtres de cette page.
// Ce fichier utilise seulement des fonctions, des boucles et des if simples.
document.addEventListener("DOMContentLoaded", function () {
    var onglets = document.querySelectorAll(".bouton-onglet");
    var i;

    // Change l'onglet actif.
    for (i = 0; i < onglets.length; i = i + 1) {
        onglets[i].addEventListener("click", function () {
            var j;
            for (j = 0; j < onglets.length; j = j + 1) {
                onglets[j].classList.remove("bouton-onglet--actif");
            }
            this.classList.add("bouton-onglet--actif");
        });
    }

    // Change le bouton latéral actif.
    var boutonsLateraux = document.querySelectorAll(".bouton-lateral");
    for (i = 0; i < boutonsLateraux.length; i = i + 1) {
        boutonsLateraux[i].addEventListener("click", function () {
            var j;
            for (j = 0; j < boutonsLateraux.length; j = j + 1) {
                boutonsLateraux[j].classList.remove("bouton-lateral--actif");
            }
            this.classList.add("bouton-lateral--actif");
        });
    }

    var viewDialog = document.getElementById("prestataire-view-dialog");
    var viewEyebrow = document.getElementById("prestataire-view-eyebrow");
    var viewTitle = document.getElementById("prestataire-view-title");
    var viewDescription = document.getElementById("prestataire-view-description");
    var viewContent = document.getElementById("prestataire-view-content");
    var viewClose = document.getElementById("prestataire-view-close");
    var viewTriggers = document.querySelectorAll("[data-open-prestataire-dialog]");
    var addDialog = document.getElementById("modale-ajout");
    var addTitle = document.getElementById("titre-modale");
    var addForm = document.getElementById("formulaire-ajout");
    var addClose = document.getElementById("btn-fermer-modale");
    var addMode = "intervention";
    var editingProviderIndex = -1;
    var editingInterventionIndex = -1;
    var closeViewTimer;
    window.addEventListener("storage", function (event) {
        if (event.key === "prestataires" || event.key === "interventions" ||
            event.key === "residences" || event.key === "biens") {
            window.location.reload();
        }
    });

    // Affiche un montant avec un espace avant le dollar.
    function formatMoney(amount) {
        return amount.toLocaleString("fr-FR") + " $";
    }

    function formatDate(dateText) {
        var dateParts = dateText.split("-");
        return dateParts[2] + "/" + dateParts[1] + "/" + dateParts[0];
    }

    // Lit une table HTML et transforme ses lignes en liste.
    function readTable(tableId) {
        var table = document.getElementById(tableId);
        var rows = table.querySelectorAll("tr");
        var result = [];
        var rowIndex;

        for (rowIndex = 0; rowIndex < rows.length; rowIndex = rowIndex + 1) {
            var row = rows[rowIndex];
            var cells = row.cells;
            var line = [];
            var cellIndex;

            for (cellIndex = 0; cellIndex < cells.length; cellIndex = cellIndex + 1) {
                if (cells[cellIndex].dataset.actions === "true") continue;
                if (cells[cellIndex].dataset.date) {
                    line.push(cells[cellIndex].dataset.date);
                } else {
                    line.push(cells[cellIndex].textContent.trim());
                }
            }
            result.push(line);
        }

        return result;
    }

    // Crée un élément HTML simple.
    function createElement(tagName, className, text) {
        var element = document.createElement(tagName);

        if (className) {
            element.className = className;
        }
        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    // Affiche les prestataires dans le tableau.
    function renderPrestataires(rows) {
        var body = document.getElementById("corps-liste-prestataires");
        body.innerHTML = "";

        var rowIndex;
        for (rowIndex = 0; rowIndex < rows.length; rowIndex = rowIndex + 1) {
            var row = document.createElement("tr");
            var values = rows[rowIndex];
            var cellIndex;

            for (cellIndex = 0; cellIndex < values.length; cellIndex = cellIndex + 1) {
                var cell = document.createElement("td");
                cell.textContent = values[cellIndex];
                if (cellIndex === 3) {
                    cell.className = "texte-gras";
                }
                row.append(cell);
            }
            var actionsCell = document.createElement("td");
            actionsCell.dataset.actions = "true";
            var editButton = createElement("button", "prestataire-row-action", "Modifier");
            editButton.type = "button";
            editButton.dataset.editProvider = String(rowIndex);
            var deleteButton = createElement("button", "prestataire-row-action", "Supprimer");
            deleteButton.type = "button";
            deleteButton.dataset.deleteProvider = String(rowIndex);
            actionsCell.append(editButton, deleteButton);
            row.append(actionsCell);
            body.append(row);
        }
        var counter = document.getElementById("compteur-prestataires");
        counter.textContent = String(rows.length);
        document.querySelector(".sous-texte-prestataires").textContent =
            rows.length + " prestataires enregistrés";
    }

    // Affiche les interventions dans le tableau.
    function renderInterventionsTable(rows) {
        var body = document.getElementById("corps-interventions");
        body.innerHTML = "";

        var rowIndex;
        for (rowIndex = 0; rowIndex < rows.length; rowIndex = rowIndex + 1) {
            var row = document.createElement("tr");
            var values = rows[rowIndex];
            var oldStatus = "";
            if (values[3]) {
                oldStatus = values[3].toLowerCase();
            }
            if (oldStatus.indexOf("termin") !== -1 || oldStatus.indexOf("cours") !== -1) {
                values = [
                    values[0],
                    "Travaux non précisés",
                    "Prestataire non attribué",
                    values[1],
                    values[2],
                    values[3],
                    values[4] || "—",
                    values[5] || "—"
                ];
                rows[rowIndex] = values;
            }
            while (values.length < 8) {
                values.push("—");
            }
            var cellIndex;

            for (cellIndex = 0; cellIndex < values.length; cellIndex = cellIndex + 1) {
                var cell = document.createElement("td");

                if (cellIndex === 5) {
                    var badge = document.createElement("span");
                    badge.textContent = values[cellIndex];
                    badge.className = "badge-statut en-cours";

                    if (values[cellIndex].toLowerCase().indexOf("termin") !== -1) {
                        badge.className = "badge-statut terminee";
                    }

                    cell.append(badge);
                } else if (cellIndex === 7 && values[cellIndex] !== "—") {
                    var paymentButton = document.createElement("button");
                    paymentButton.type = "button";
                    paymentButton.className = "etat-paiement-intervention";
                    paymentButton.textContent = values[cellIndex];
                    if (values[cellIndex] === "Payé") {
                        paymentButton.classList.add("is-paid");
                    }
                    paymentButton.setAttribute(
                        "aria-label",
                        "Changer l'état de paiement pour " + values[0]
                    );
                    paymentButton.addEventListener("click", function () {
                        var interventionRow = this.closest("tr");
                        var nextStatus = "Payé";
                        var notificationType = "success";
                        if (this.textContent.trim() === "Payé") {
                            nextStatus = "À payer";
                            notificationType = "reminder";
                        }
                        this.textContent = nextStatus;
                        this.classList.toggle("is-paid", nextStatus === "Payé");
                        interventions = readTable("corps-interventions");
                        localStorage.setItem(
                            "interventions",
                            JSON.stringify(interventions)
                        );
                        // Lit puis met à jour la liste des notifications.
                        var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
                        notifications.unshift({
                            type: notificationType,
                            title: "Paiement de réparation " + nextStatus.toLowerCase(),
                            detail: interventionRow.cells[0].textContent.trim() +
                                " · échéance " +
                                (interventionRow.cells[6].dataset.date ||
                                    interventionRow.cells[6].textContent.trim()),
                            date: new Date().toISOString()
                        });
                        localStorage.setItem("notifications", JSON.stringify(notifications));
                    });
                    cell.append(paymentButton);
                } else if ((cellIndex === 3 || cellIndex === 6) &&
                    /^\d{4}-\d{2}-\d{2}$/.test(values[cellIndex])) {
                    cell.dataset.date = values[cellIndex];
                    cell.textContent = formatDate(values[cellIndex]);
                } else {
                    cell.textContent = values[cellIndex];
                }

                if (cellIndex === 4) {
                    cell.className = "texte-gras";
                }
                row.append(cell);
            }
            var actionsCell = document.createElement("td");
            actionsCell.dataset.actions = "true";
            var editButton = createElement("button", "prestataire-row-action", "Modifier");
            editButton.type = "button";
            editButton.dataset.editIntervention = String(rowIndex);
            var deleteButton = createElement("button", "prestataire-row-action", "Supprimer");
            deleteButton.type = "button";
            deleteButton.dataset.deleteIntervention = String(rowIndex);
            actionsCell.append(editButton, deleteButton);
            row.append(actionsCell);
            body.append(row);
        }
        updateInterventionSummary();
        interventions = rows;
        localStorage.setItem("interventions", JSON.stringify(readTable("corps-interventions")));
    }

        // Calcule les montants totaux, en cours et terminés des interventions.
        function updateInterventionSummary() {
            var rows = document.querySelectorAll("#corps-interventions tr");
            var total = 0;
            var inProgress = 0;
            var completed = 0;
            var rowIndex;

            for (rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
                var amount = parseFloat(rows[rowIndex].cells[4].textContent.replace(/[^\d,.-]/g, "").replace(",", "."));
                if (!amount) amount = 0;
                total += amount;
                if (rows[rowIndex].cells[5].textContent.toLowerCase().indexOf("termin") !== -1) {
                    completed += amount;
                } else {
                    inProgress += amount;
                }
            }

            document.getElementById("montant-total").textContent = formatMoney(total);
            document.getElementById("montant-en-cours").textContent = formatMoney(inProgress);
            document.getElementById("montant-termine").textContent = formatMoney(completed);
    }

    // Lit les données enregistrées.
    var savedPrestataires = localStorage.getItem("prestataires");
    var savedInterventions = localStorage.getItem("interventions");
    var prestataires;
    var interventions;

    if (savedPrestataires) {
        prestataires = JSON.parse(savedPrestataires);
    } else {
        prestataires = readTable("corps-liste-prestataires");
        localStorage.setItem("prestataires", JSON.stringify(prestataires));
    }

    if (savedInterventions) {
        interventions = JSON.parse(savedInterventions);
    } else {
        interventions = readTable("corps-interventions");
        localStorage.setItem("interventions", JSON.stringify(interventions));
    }

    renderPrestataires(prestataires);
    renderInterventionsTable(interventions);

    // Ferme la fenêtre avec une petite animation.
    function closeViewDialog(immediate) {
        if (!viewDialog.open) {
            return;
        }

        window.clearTimeout(closeViewTimer);

        if (immediate) {
            viewDialog.classList.remove("is-closing");
            viewDialog.close();
            return;
        }

        viewDialog.classList.add("is-closing");
        closeViewTimer = window.setTimeout(function () {
            viewDialog.close();
            viewDialog.classList.remove("is-closing");
        }, 220);
    }

    // Affiche les deux choix d'ajout.
    function renderAddChoices() {
        var choices = createElement("div", "prestataire-choice-grid", "");
        var choicesData = [
            {
                type: "prestataire",
                icon: "fa-house-user",
                title: "Prestataire",
                text: "Ajouter un membre à votre équipe"
            },
            {
                type: "intervention",
                icon: "fa-screwdriver-wrench",
                title: "Intervention",
                text: "Enregistrer une nouvelle intervention"
            }
        ];

        var choiceIndex;
        for (choiceIndex = 0; choiceIndex < choicesData.length; choiceIndex = choiceIndex + 1) {
            var choice = choicesData[choiceIndex];
            var button = createElement("button", "prestataire-choice", "");
            button.type = "button";
            button.dataset.type = choice.type;

            var icon = createElement("span", "prestataire-choice__icon", "");
            var iconElement = createElement("i", "fa-solid " + choice.icon, "");
            iconElement.setAttribute("aria-hidden", "true");
            icon.append(iconElement);

            var copy = createElement("span", "prestataire-choice__copy", "");
            copy.append(
                createElement("strong", "", choice.title),
                createElement("span", "", choice.text)
            );

            var arrow = createElement("span", "prestataire-choice__arrow", "→");
            button.append(icon, copy, arrow);

            button.addEventListener("click", function () {
                openAddForm(this.dataset.type);
            });

            choices.append(button);
        }

        viewContent.innerHTML = "";
        viewContent.append(choices);
    }

    // Affiche les interventions dans la fenêtre.
    function renderInterventions() {
        var sourceRows = document.querySelectorAll("#corps-interventions tr");
        var interventionList = [];
        var completeCount = 0;
        var totalAmount = 0;
        var rowIndex;

        for (rowIndex = 0; rowIndex < sourceRows.length; rowIndex = rowIndex + 1) {
            var row = sourceRows[rowIndex];
            var cells = row.cells;
            var status = "En cours";
            var amountText = "";
            var residence = "Résidence";
            var description = "Travaux non précisés";
            var provider = "Prestataire non attribué";
            var date = "Date à préciser";

            if (cells[0]) {
                residence = cells[0].textContent.trim();
            }
            if (cells[1]) {
                description = cells[1].textContent.trim();
            }
            if (cells[2]) {
                provider = cells[2].textContent.trim();
            }
            if (cells[3]) {
                date = cells[3].textContent.trim();
            }
            if (cells[4]) {
                amountText = cells[4].textContent;
            }
            if (cells[5]) {
                status = cells[5].textContent.trim();
            }

            var amount = parseFloat(amountText.replace(/[^\d,.-]/g, "").replace(",", "."));
            if (!amount) {
                amount = 0;
            }

            var complete = false;
            if (status.toLowerCase().indexOf("termin") !== -1) {
                complete = true;
                completeCount = completeCount + 1;
            }

            totalAmount = totalAmount + amount;
            var paymentDate = "—";
            var paymentStatus = "—";
            if (cells[6]) {
                paymentDate = cells[6].dataset.date || cells[6].textContent.trim();
            }
            if (cells[7]) {
                paymentStatus = cells[7].textContent.trim();
            }
            interventionList.push({
                residence: residence,
                description: description,
                provider: provider,
                date: date,
                amount: amount,
                status: status,
                paymentDate: paymentDate,
                paymentStatus: paymentStatus,
                complete: complete
            });
        }

        var metrics = createElement("div", "prestataire-modal-metrics", "");
        var metricsData = [
            { icon: "fa-list-check", label: "Interventions", value: String(interventionList.length) },
            { icon: "fa-circle-check", label: "Terminées", value: String(completeCount) },
            { icon: "fa-coins", label: "Montant cumulé", value: formatMoney(totalAmount) }
        ];

        var metricIndex;
        for (metricIndex = 0; metricIndex < metricsData.length; metricIndex = metricIndex + 1) {
            var metric = metricsData[metricIndex];
            var card = createElement("article", "prestataire-modal-metric", "");
            var icon = createElement("span", "prestataire-modal-metric__icon", "");
            var iconElement = createElement("i", "fa-solid " + metric.icon, "");
            iconElement.setAttribute("aria-hidden", "true");
            icon.append(iconElement);

            var copy = createElement("div", "", "");
            copy.append(
                createElement("span", "prestataire-modal-metric__label", metric.label),
                createElement("strong", "prestataire-modal-metric__value", metric.value)
            );
            card.append(icon, copy);
            metrics.append(card);
        }

        var list = createElement("div", "prestataire-intervention-list", "");

        if (interventionList.length === 0) {
            list.append(createElement("p", "prestataire-modal-empty", "Aucune intervention enregistrée pour le moment."));
        } else {
            var itemIndex;
            for (itemIndex = 0; itemIndex < interventionList.length; itemIndex = itemIndex + 1) {
                var item = interventionList[itemIndex];
                var itemRow = createElement("article", "prestataire-intervention-row", "");
                itemRow.style.setProperty("--row-index", itemIndex);

                var itemIcon = createElement("span", "prestataire-intervention-row__icon", "");
                var itemIconElement = createElement("i", "fa-solid fa-screwdriver-wrench", "");
                if (item.complete) {
                    itemIconElement.className = "fa-solid fa-check";
                }
                itemIconElement.setAttribute("aria-hidden", "true");
                itemIcon.append(itemIconElement);

                var details = createElement("div", "prestataire-intervention-row__details", "");
                details.append(
                    createElement("strong", "", item.residence),
                    createElement("span", "", item.description + " · " + item.date),
                    createElement("span", "", "Prestataire : " + item.provider),
                    createElement("span", "", "Paiement : " + item.paymentStatus +
                        " · " + item.paymentDate)
                );

                var amount = createElement("strong", "prestataire-intervention-row__amount", formatMoney(item.amount));
                var statusClass = "prestataire-intervention-status is-progress";
                if (item.complete) {
                    statusClass = "prestataire-intervention-status is-complete";
                }
                var itemStatus = createElement("span", statusClass, item.status);

                itemRow.append(itemIcon, details, amount, itemStatus);
                list.append(itemRow);
            }
        }

        viewContent.innerHTML = "";
        viewContent.append(metrics, list);
    }

    // Ouvre la fenêtre principale.
    function openViewDialog(mode) {
        window.clearTimeout(closeViewTimer);
        viewDialog.classList.remove("is-closing");

        if (mode === "ajout") {
            viewEyebrow.textContent = "Gestion de votre équipe";
            viewTitle.textContent = "Que souhaitez-vous ajouter ?";
            viewDescription.textContent = "Choisissez le type d’élément à enregistrer.";
            renderAddChoices();
        } else {
            viewEyebrow.textContent = "Suivi des réparations";
            viewTitle.textContent = "Toutes les interventions";
            viewDescription.textContent = "Retrouvez les interventions enregistrées et leur état d’avancement.";
            renderInterventions();
        }

        if (!viewDialog.open) {
            viewDialog.showModal();
        }
    }

    // Charge les logements existants dans le formulaire d'intervention.
    function loadInterventionProperties() {
        var select = document.getElementById("select-intervention-property");
        var savedResidences = JSON.parse(localStorage.getItem("residences") || "[]");
        var savedProperties = JSON.parse(localStorage.getItem("biens") || "[]");
        var usedIds = [];
        select.innerHTML = '<option value="">Choisir un logement</option>';

        function addOption(id, label) {
            if (!id || !label || usedIds.indexOf(String(id)) !== -1) return;
            usedIds.push(String(id));
            var option = document.createElement("option");
            option.value = label;
            option.textContent = label;
            select.appendChild(option);
        }

        if (Array.isArray(savedResidences)) {
            for (var i = 0; i < savedResidences.length; i += 1) {
                var residence = savedResidences[i];
                if (!residence || !residence.propertyId || !residence.title) continue;
                var label = residence.title;
                if (!residence.apartment && residence.residenceId) {
                    var hasApartment = false;
                    for (var childIndex = 0; childIndex < savedResidences.length; childIndex += 1) {
                        if (savedResidences[childIndex].residenceId === residence.residenceId &&
                            savedResidences[childIndex].apartment) hasApartment = true;
                    }
                    if (hasApartment) label += " · parties communes";
                }
                addOption(residence.propertyId, label);
            }
        }
        if (Array.isArray(savedProperties)) {
            for (var propertyIndex = 0; propertyIndex < savedProperties.length; propertyIndex += 1) {
                var property = savedProperties[propertyIndex];
                if (property) addOption(property.id, property.name);
            }
        }
    }

    // Charge les noms des prestataires déjà enregistrés.
    function loadInterventionProviders() {
        var select = document.getElementById("intervention-provider");
        var rows = document.querySelectorAll("#corps-liste-prestataires tr");
        select.innerHTML = '<option value="">Choisir un prestataire</option>';
        for (var i = 0; i < rows.length; i += 1) {
            var name = rows[i].cells[0].textContent.trim();
            if (!name) continue;
            var option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        }
    }

    for (i = 0; i < viewTriggers.length; i = i + 1) {
        viewTriggers[i].addEventListener("click", function () {
            openViewDialog(this.dataset.openPrestataireDialog);
        });
    }

    viewClose.addEventListener("click", function () {
        closeViewDialog();
    });

    viewDialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        closeViewDialog();
    });

    viewDialog.addEventListener("click", function (event) {
        if (event.target === viewDialog) {
            closeViewDialog();
        }
    });

    // Change les textes du formulaire selon le choix.
    function configureAddForm(mode) {
        addMode = mode;
        addForm.reset();

        if (mode === "prestataire") {
            document.getElementById("input-champ-1").parentElement.hidden = false;
            document.getElementById("groupe-intervention-property").hidden = true;
            document.getElementById("input-champ-3").parentElement.hidden = false;
            document.getElementById("groupe-intervention-status").hidden = true;
            document.getElementById("groupe-intervention-detail").hidden = true;
            document.getElementById("groupe-intervention-provider").hidden = true;
            document.getElementById("input-champ-1").required = true;
            document.getElementById("input-champ-2").required = true;
            document.getElementById("input-champ-3").required = true;
            document.getElementById("select-intervention-property").required = false;
            document.getElementById("select-intervention-status").required = false;
            document.getElementById("intervention-detail").required = false;
            document.getElementById("intervention-provider").required = false;
            addTitle.textContent = "Nouveau prestataire";
            document.getElementById("label-champ-1").textContent = "Nom complet";
            document.getElementById("input-champ-1").placeholder = "Ex. : Marc Ilunga";
            document.getElementById("label-champ-2").textContent = "Spécialité";
            document.getElementById("input-champ-2").placeholder = "Ex. : Climatisation";
            document.getElementById("label-champ-3").textContent = "Téléphone";
            document.getElementById("input-champ-3").placeholder = "Ex. : 081 234 5678";
            document.getElementById("input-champ-2").type = "text";
            document.getElementById("groupe-champ-4").hidden = true;
            document.getElementById("groupe-champ-5").hidden = true;
            document.getElementById("input-champ-4").required = false;
            document.getElementById("input-champ-5").required = false;
        } else {
            document.getElementById("input-champ-1").parentElement.hidden = true;
            document.getElementById("groupe-intervention-property").hidden = false;
            document.getElementById("input-champ-3").parentElement.hidden = true;
            document.getElementById("groupe-intervention-status").hidden = false;
            document.getElementById("groupe-intervention-detail").hidden = false;
            document.getElementById("groupe-intervention-provider").hidden = false;
            document.getElementById("input-champ-1").required = false;
            document.getElementById("input-champ-2").required = true;
            document.getElementById("input-champ-3").required = false;
            document.getElementById("select-intervention-property").required = true;
            document.getElementById("select-intervention-status").required = true;
            document.getElementById("intervention-detail").required = true;
            document.getElementById("intervention-provider").required = true;
            addTitle.textContent = "Nouvelle intervention";
            document.getElementById("label-champ-2").textContent = "Date";
            document.getElementById("input-champ-2").type = "date";
            document.getElementById("label-champ-4").textContent = "Date prévue du paiement";
            document.getElementById("groupe-champ-4").hidden = false;
            document.getElementById("groupe-champ-5").hidden = false;
            document.getElementById("input-champ-4").required = true;
            document.getElementById("input-champ-5").required = true;
            document.getElementById("input-champ-4").value = "";
            document.getElementById("input-montant").required = true;
            loadInterventionProperties();
            loadInterventionProviders();
            document.getElementById("input-champ-2").value = new Date().toISOString().slice(0, 10);
        }
    }

    // Ouvre le formulaire adapté au prestataire ou à l'intervention choisie.
    function openAddForm(mode) {
        closeViewDialog(true);
        configureAddForm(mode);
        addDialog.classList.add("active");
        if (mode === "intervention") {
            document.getElementById("select-intervention-property").focus();
        } else {
            document.getElementById("input-champ-1").focus();
        }
    }

    function closeAddForm() {
        addDialog.classList.remove("active");
        editingProviderIndex = -1;
        editingInterventionIndex = -1;
    }

    var quickButtons = document.querySelectorAll(".bouton-action-rapide");
    for (i = 0; i < quickButtons.length; i = i + 1) {
        quickButtons[i].addEventListener("click", function () {
            openAddForm(this.dataset.type);
        });
    }

    addClose.addEventListener("click", function () {
        closeAddForm();
    });

    addDialog.addEventListener("click", function (event) {
        if (event.target === addDialog) {
            closeAddForm();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            if (viewDialog.open) {
                event.preventDefault();
                closeViewDialog();
            } else if (addDialog.classList.contains("active")) {
                event.preventDefault();
                closeAddForm();
            }
        }
    });

    // Ajoute une cellule dans une ligne.
    function appendCell(row, value, isStrong) {
        var cell = document.createElement("td");
        if (isStrong) {
            cell.className = "texte-gras";
        }
        cell.textContent = value;
        row.append(cell);
    }

    // Enregistre un nouveau prestataire ou une nouvelle intervention.
    addForm.addEventListener("submit", function (event) {
        event.preventDefault();

        var value1 = document.getElementById("input-champ-1").value.trim();
        var value2 = document.getElementById("input-champ-2").value.trim();
        var value3 = document.getElementById("input-champ-3").value.trim();
        var amount = parseFloat(document.getElementById("input-montant").value);

        if (!amount) {
            amount = 0;
        }

        if (addMode === "prestataire") {
            var oldProviderName = "";
            if (editingProviderIndex >= 0 && prestataires[editingProviderIndex]) {
                oldProviderName = prestataires[editingProviderIndex][0];
                prestataires[editingProviderIndex] = [value1, value2, value3, formatMoney(amount)];
            } else {
                prestataires.push([value1, value2, value3, formatMoney(amount)]);
            }
            var prestataireRows = prestataires;
            localStorage.setItem("prestataires", JSON.stringify(prestataireRows));
            renderPrestataires(prestataireRows);
            if (oldProviderName) {
                for (var linkedIndex = 0; linkedIndex < interventions.length; linkedIndex += 1) {
                    if (interventions[linkedIndex][2] === oldProviderName) {
                        interventions[linkedIndex][2] = value1;
                    }
                }
                renderInterventionsTable(interventions);
            }
            var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
            notifications.unshift({
                type: "success",
                title: oldProviderName ? "Prestataire modifié : " + value1 : "Nouveau prestataire : " + value1,
                detail: "Spécialité : " + value2,
                date: new Date().toISOString()
            });
            localStorage.setItem("notifications", JSON.stringify(notifications));
        } else {
            var property = document.getElementById("select-intervention-property").value;
            var statusValue = document.getElementById("select-intervention-status").value;
            var description = document.getElementById("intervention-detail").value.trim();
            var provider = document.getElementById("intervention-provider").value;
            var interventionDate = document.getElementById("input-champ-2").value;
            var paymentDate = document.getElementById("input-champ-4").value;
            var paymentStatus = document.getElementById("input-champ-5").value;

            if (editingInterventionIndex >= 0) {
                var oldIntervention = interventions[editingInterventionIndex];
                if (!interventionDate) interventionDate = oldIntervention[3];
                if (!paymentDate) paymentDate = oldIntervention[6];
                if (!paymentStatus) paymentStatus = oldIntervention[7];
            }

            var interventionRecord = [
                property,
                description,
                provider,
                interventionDate,
                formatMoney(amount),
                statusValue,
                paymentDate,
                paymentStatus
            ];
            if (editingInterventionIndex >= 0) interventions[editingInterventionIndex] = interventionRecord;
            else interventions.push(interventionRecord);
            renderInterventionsTable(interventions);
            var interventionTitle = "Réparation enregistrée : ";
            if (editingInterventionIndex >= 0) interventionTitle = "Réparation modifiée : ";
            var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
            notifications.unshift({
                type: "reminder",
                title: interventionTitle + description,
                detail: property + " · " + provider + " · Intervention le " + interventionDate +
                    " · Paiement prévu le " + paymentDate,
                date: new Date().toISOString()
            });
            localStorage.setItem("notifications", JSON.stringify(notifications));
        }

        addForm.reset();
        editingProviderIndex = -1;
        editingInterventionIndex = -1;
        closeAddForm();
    });

    document.getElementById("corps-liste-prestataires").addEventListener("click", function (event) {
        var editButton = event.target.closest("[data-edit-provider]");
        if (editButton) {
            editingProviderIndex = Number(editButton.dataset.editProvider);
            var provider = prestataires[editingProviderIndex];
            if (!provider) return;
            openAddForm("prestataire");
            document.getElementById("input-champ-1").value = provider[0];
            document.getElementById("input-champ-2").value = provider[1];
            document.getElementById("input-champ-3").value = provider[2];
            document.getElementById("input-montant").value =
                parseFloat(String(provider[3]).replace(/[^\d,.-]/g, "").replace(",", "."));
            addTitle.textContent = "Modifier le prestataire";
            return;
        }
        var deleteButton = event.target.closest("[data-delete-provider]");
        if (deleteButton) {
            var providerIndex = Number(deleteButton.dataset.deleteProvider);
            if (!prestataires[providerIndex] ||
                !window.confirm("Supprimer le prestataire " + prestataires[providerIndex][0] + " ?")) return;
            prestataires.splice(providerIndex, 1);
            localStorage.setItem("prestataires", JSON.stringify(prestataires));
            renderPrestataires(prestataires);
        }
    });

    document.getElementById("corps-interventions").addEventListener("click", function (event) {
        var editButton = event.target.closest("[data-edit-intervention]");
        if (editButton) {
            editingInterventionIndex = Number(editButton.dataset.editIntervention);
            var intervention = interventions[editingInterventionIndex];
            if (!intervention) return;
            openAddForm("intervention");
            var propertySelect = document.getElementById("select-intervention-property");
            propertySelect.value = intervention[0];
            if (propertySelect.value === "" && intervention[0]) {
                var oldProperty = document.createElement("option");
                oldProperty.value = intervention[0];
                oldProperty.textContent = intervention[0] + " (historique)";
                propertySelect.appendChild(oldProperty);
                propertySelect.value = intervention[0];
            }
            document.getElementById("intervention-detail").value = intervention[1];
            var providerSelect = document.getElementById("intervention-provider");
            providerSelect.value = intervention[2];
            if (providerSelect.value === "" && intervention[2]) {
                var oldProvider = document.createElement("option");
                oldProvider.value = intervention[2];
                oldProvider.textContent = intervention[2] + " (historique)";
                providerSelect.appendChild(oldProvider);
                providerSelect.value = intervention[2];
            }
            var interventionDateInput = document.getElementById("input-champ-2");
            if (/^\d{4}-\d{2}-\d{2}$/.test(intervention[3] || "")) {
                interventionDateInput.value = intervention[3];
            } else {
                interventionDateInput.value = "";
                interventionDateInput.required = false;
            }
            document.getElementById("input-montant").value =
                parseFloat(String(intervention[4]).replace(/[^\d,.-]/g, "").replace(",", "."));
            document.getElementById("select-intervention-status").value = intervention[5];
            var paymentDateInput = document.getElementById("input-champ-4");
            if (/^\d{4}-\d{2}-\d{2}$/.test(intervention[6] || "")) {
                paymentDateInput.value = intervention[6];
            } else {
                paymentDateInput.value = "";
                paymentDateInput.required = false;
            }
            var paymentStatusInput = document.getElementById("input-champ-5");
            paymentStatusInput.value = intervention[7];
            if (paymentStatusInput.value === "" && intervention[7]) {
                var oldPaymentStatus = document.createElement("option");
                oldPaymentStatus.value = intervention[7];
                oldPaymentStatus.textContent = intervention[7] + " (historique)";
                paymentStatusInput.appendChild(oldPaymentStatus);
                paymentStatusInput.value = intervention[7];
            }
            addTitle.textContent = "Modifier l’intervention";
            return;
        }
        var deleteButton = event.target.closest("[data-delete-intervention]");
        if (deleteButton) {
            var interventionIndex = Number(deleteButton.dataset.deleteIntervention);
            if (!interventions[interventionIndex] ||
                !window.confirm("Supprimer définitivement cette intervention ?")) return;
            interventions.splice(interventionIndex, 1);
            renderInterventionsTable(interventions);
        }
    });
});
