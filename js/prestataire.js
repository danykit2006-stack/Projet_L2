document.addEventListener('DOMContentLoaded', () => {
    const onglets = document.querySelectorAll('.bouton-onglet');
    onglets.forEach(onglet => {
        onglet.addEventListener('click', () => {
            onglets.forEach(item => item.classList.remove('bouton-onglet--actif'));
            onglet.classList.add('bouton-onglet--actif');
        });
    });

    const boutonsLateraux = document.querySelectorAll('.bouton-lateral');
    boutonsLateraux.forEach(btn => {
        btn.addEventListener('click', () => {
            boutonsLateraux.forEach(item => item.classList.remove('bouton-lateral--actif'));
            btn.classList.add('bouton-lateral--actif');
        });
    });

    const viewDialog = document.getElementById('prestataire-view-dialog');
    const viewEyebrow = document.getElementById('prestataire-view-eyebrow');
    const viewTitle = document.getElementById('prestataire-view-title');
    const viewDescription = document.getElementById('prestataire-view-description');
    const viewContent = document.getElementById('prestataire-view-content');
    const viewClose = document.getElementById('prestataire-view-close');
    const viewTriggers = document.querySelectorAll('[data-open-prestataire-dialog]');
    const addDialog = document.getElementById('modale-ajout');
    const addTitle = document.getElementById('titre-modale');
    const addForm = document.getElementById('formulaire-ajout');
    const addClose = document.getElementById('btn-fermer-modale');
    let addMode = 'intervention';
    let closeViewTimer;

    function closeViewDialog(immediate) {
        if (!viewDialog.open) return;
        window.clearTimeout(closeViewTimer);
        if (immediate) {
            viewDialog.classList.remove('is-closing');
            viewDialog.close();
            return;
        }
        viewDialog.classList.add('is-closing');
        closeViewTimer = window.setTimeout(() => {
            viewDialog.close();
            viewDialog.classList.remove('is-closing');
        }, 220);
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function renderAddChoices() {
        const choices = createElement('div', 'prestataire-choice-grid');
        [
            { type: 'prestataire', icon: 'fa-house-user', title: 'Prestataire', text: 'Ajouter un membre à votre équipe' },
            { type: 'intervention', icon: 'fa-screwdriver-wrench', title: 'Intervention', text: 'Enregistrer une nouvelle intervention' }
        ].forEach(choice => {
            const button = createElement('button', 'prestataire-choice');
            button.type = 'button';
            button.dataset.type = choice.type;
            const icon = createElement('span', 'prestataire-choice__icon');
            const iconElement = createElement('i');
            iconElement.className = `fa-solid ${choice.icon}`;
            iconElement.setAttribute('aria-hidden', 'true');
            icon.append(iconElement);
            const copy = createElement('span', 'prestataire-choice__copy');
            copy.append(createElement('strong', '', choice.title), createElement('span', '', choice.text));
            const arrow = createElement('span', 'prestataire-choice__arrow', '→');
            button.append(icon, copy, arrow);
            button.addEventListener('click', () => openAddForm(choice.type));
            choices.append(button);
        });
        viewContent.replaceChildren(choices);
    }

    function renderInterventions() {
        const sourceRows = [...document.querySelectorAll('#corps-interventions tr')];
        const interventions = sourceRows.map(row => {
            const cells = [...row.cells];
            const status = cells[3]?.textContent.trim() || 'En cours';
            const amount = Number.parseFloat((cells[2]?.textContent || '').replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;
            return {
                residence: cells[0]?.textContent.trim() || 'Résidence',
                date: cells[1]?.textContent.trim() || 'Date à préciser',
                amount,
                status,
                complete: status.toLowerCase().includes('termin')
            };
        });
        const completeCount = interventions.filter(item => item.complete).length;
        const totalAmount = interventions.reduce((sum, item) => sum + item.amount, 0);
        const metrics = createElement('div', 'prestataire-modal-metrics');
        [
            { icon: 'fa-list-check', label: 'Interventions', value: String(interventions.length) },
            { icon: 'fa-circle-check', label: 'Terminées', value: String(completeCount) },
            { icon: 'fa-coins', label: 'Montant cumulé', value: `${totalAmount}$` }
        ].forEach(metric => {
            const card = createElement('article', 'prestataire-modal-metric');
            const icon = createElement('span', 'prestataire-modal-metric__icon');
            const iconElement = createElement('i');
            iconElement.className = `fa-solid ${metric.icon}`;
            iconElement.setAttribute('aria-hidden', 'true');
            icon.append(iconElement);
            const copy = createElement('div');
            copy.append(createElement('span', 'prestataire-modal-metric__label', metric.label));
            copy.append(createElement('strong', 'prestataire-modal-metric__value', metric.value));
            card.append(icon, copy);
            metrics.append(card);
        });
        const list = createElement('div', 'prestataire-intervention-list');
        if (!interventions.length) {
            list.append(createElement('p', 'prestataire-modal-empty', 'Aucune intervention enregistrée pour le moment.'));
        } else {
            interventions.forEach((item, index) => {
                const row = createElement('article', 'prestataire-intervention-row');
                row.style.setProperty('--row-index', index);
                const icon = createElement('span', 'prestataire-intervention-row__icon');
                const iconElement = createElement('i');
                iconElement.className = `fa-solid ${item.complete ? 'fa-check' : 'fa-screwdriver-wrench'}`;
                iconElement.setAttribute('aria-hidden', 'true');
                icon.append(iconElement);
                const details = createElement('div', 'prestataire-intervention-row__details');
                details.append(createElement('strong', '', item.residence));
                details.append(createElement('span', '', `Intervention · ${item.date}`));
                const amount = createElement('strong', 'prestataire-intervention-row__amount', `${item.amount}$`);
                const status = createElement('span', `prestataire-intervention-status ${item.complete ? 'is-complete' : 'is-progress'}`, item.status);
                row.append(icon, details, amount, status);
                list.append(row);
            });
        }
        viewContent.replaceChildren(metrics, list);
    }

    function openViewDialog(mode) {
        window.clearTimeout(closeViewTimer);
        viewDialog.classList.remove('is-closing');
        if (mode === 'ajout') {
            viewEyebrow.textContent = 'Gestion de votre équipe';
            viewTitle.textContent = 'Que souhaitez-vous ajouter ?';
            viewDescription.textContent = 'Choisissez le type d’élément à enregistrer.';
            renderAddChoices();
        } else {
            viewEyebrow.textContent = 'Suivi des réparations';
            viewTitle.textContent = 'Toutes les interventions';
            viewDescription.textContent = 'Retrouvez les interventions enregistrées et leur état d’avancement.';
            renderInterventions();
        }
        if (!viewDialog.open) viewDialog.showModal();
    }

    viewTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => openViewDialog(trigger.dataset.openPrestataireDialog));
    });
    viewClose.addEventListener('click', () => closeViewDialog());
    viewDialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeViewDialog();
    });
    viewDialog.addEventListener('click', event => {
        if (event.target === viewDialog) closeViewDialog();
    });

    function configureAddForm(mode) {
        addMode = mode;
        if (mode === 'prestataire') {
            addTitle.textContent = 'Nouveau prestataire';
            document.getElementById('label-champ-1').textContent = 'Nom complet';
            document.getElementById('input-champ-1').placeholder = 'Ex. : Marc Ilunga';
            document.getElementById('label-champ-2').textContent = 'Spécialité';
            document.getElementById('input-champ-2').placeholder = 'Ex. : Climatisation';
            document.getElementById('label-champ-3').textContent = 'Téléphone';
            document.getElementById('input-champ-3').placeholder = 'Ex. : 081 234 5678';
        } else {
            addTitle.textContent = 'Nouvelle intervention';
            document.getElementById('label-champ-1').textContent = 'Résidence';
            document.getElementById('input-champ-1').placeholder = 'Ex. : Résidence C';
            document.getElementById('label-champ-2').textContent = 'Date';
            document.getElementById('input-champ-2').placeholder = 'Ex. : 05 Déc';
            document.getElementById('label-champ-3').textContent = 'Statut';
            document.getElementById('input-champ-3').placeholder = 'Ex. : En cours';
        }
    }

    function openAddForm(mode) {
        closeViewDialog(true);
        configureAddForm(mode);
        addDialog.classList.add('active');
        document.getElementById('input-champ-1').focus();
    }

    function closeAddForm() {
        addDialog.classList.remove('active');
    }

    document.querySelectorAll('.bouton-action-rapide').forEach(button => {
        button.addEventListener('click', () => openAddForm(button.dataset.type));
    });
    addClose.addEventListener('click', closeAddForm);
    addDialog.addEventListener('click', event => {
        if (event.target === addDialog) closeAddForm();
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (viewDialog.open) {
            event.preventDefault();
            closeViewDialog();
        } else if (addDialog.classList.contains('active')) {
            event.preventDefault();
            closeAddForm();
        }
    });

    function appendCell(row, value, isStrong) {
        const cell = document.createElement('td');
        if (isStrong) cell.className = 'texte-gras';
        cell.textContent = value;
        row.append(cell);
    }

    addForm.addEventListener('submit', event => {
        event.preventDefault();
        const value1 = document.getElementById('input-champ-1').value.trim();
        const value2 = document.getElementById('input-champ-2').value.trim();
        const value3 = document.getElementById('input-champ-3').value.trim();
        const amount = Number.parseFloat(document.getElementById('input-montant').value) || 0;

        if (addMode === 'prestataire') {
            const row = document.createElement('tr');
            appendCell(row, value1, true);
            appendCell(row, value2, false);
            appendCell(row, value3, false);
            appendCell(row, `${amount}$`, true);
            document.getElementById('corps-liste-prestataires').append(row);

            const counter = document.getElementById('compteur-prestataires');
            const newTotal = Number.parseInt(counter.textContent, 10) + 1;
            counter.textContent = String(newTotal);
            document.querySelector('.sous-texte-prestataires').textContent = `${newTotal} prestataires actifs`;
        } else {
            const isComplete = value3.toLowerCase().includes('termin');
            const row = document.createElement('tr');
            appendCell(row, value1, false);
            appendCell(row, value2, false);
            appendCell(row, `${amount}$`, true);
            const statusCell = document.createElement('td');
            const status = createElement('span', `badge-statut ${isComplete ? 'terminee' : 'en-cours'}`, value3);
            statusCell.append(status);
            row.append(statusCell);
            document.getElementById('corps-interventions').append(row);

            const total = document.getElementById('montant-total');
            const inProgress = document.getElementById('montant-en-cours');
            const completed = document.getElementById('montant-termine');
            const parseAmount = element => Number.parseFloat(element.textContent) || 0;
            total.textContent = `${parseAmount(total) + amount}$`;
            if (isComplete) {
                completed.textContent = `${parseAmount(completed) + amount}$`;
            } else {
                inProgress.textContent = `${parseAmount(inProgress) + amount}$`;
            }
        }

        addForm.reset();
        closeAddForm();
    });
});
