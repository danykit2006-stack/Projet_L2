 // 1. DONNÉES INITIALES alignées sur le tableau de bord et les dossiers locataires
        let payments = [
            {
                id: 'REC-2026-001',
                tenant: 'Jonathan Mbala',
                property: 'Les Palmiers — Appt A1',
                month: 'Déc. 2026',
                amount: 400,
                expectedAmount: 400,
                dueAmount: 0,
                status: 'Payé',
                date: '03 Déc. 2026',
                method: 'Virement bancaire'
            },
            {
                id: 'REC-2026-002',
                tenant: 'Sarah Mbuyi',
                property: 'Les Palmiers — Appt A2',
                month: 'Déc. 2026',
                amount: 200,
                expectedAmount: 350,
                dueAmount: 150,
                status: 'Partiel',
                date: '05 Déc. 2026',
                method: 'Mobile Money'
            },
            {
                id: 'DUE-2026-003',
                tenant: 'Hervé Lumumba',
                property: 'Appt 3B',
                month: 'Déc. 2026',
                amount: 0,
                expectedAmount: 600,
                dueAmount: 600,
                status: 'En retard',
                date: '10 Déc. 2026',
                method: ''
            }
        ];

        let totalCollected = payments.reduce((total, payment) => total + payment.amount, 0);

        // État de l'interface
        let searchQuery = '';
        let activeStatusFilter = 'Tous';
        let sortField = null;
        let sortDirection = 'asc';
        let currentPage = 1;
        const rowsPerPage = 3; // Affiche trois cartes de paiement par page

        // 2. INITIALISATION AU CHARGEMENT DU DOM
        document.addEventListener('DOMContentLoaded', () => {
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
        function animateCounter(elementId, start, end, duration = 850) {
            const el = document.getElementById(elementId);
            if (!el) return;
            const startTime = performance.now();

            function step(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeOut = 1 - Math.pow(1 - progress, 4);
                const current = Math.round(start + (end - start) * easeOut);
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
            return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' $';
        }

        function escapeHTML(value) {
            return String(value).replace(/[&<>"']/g, character => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[character]);
        }

        function getNextReceiptId() {
            const receiptCount = payments.filter(payment => payment.id.startsWith('REC-2026-')).length;
            return `REC-2026-${String(receiptCount + 1).padStart(3, '0')}`;
        }

        function renderCollectedSummary() {
            const expectedRent = payments.reduce((sum, payment) => sum + (payment.expectedAmount || 0), 0);
            const paidTenants = payments.filter(payment => payment.status === 'Payé').length;
            const lateTenants = payments.filter(payment => payment.status === 'Partiel' || payment.status === 'En retard').length;

            document.getElementById('expected-rent-amount').textContent = formatMoney(expectedRent);
            document.getElementById('outstanding-rent-amount').textContent = formatMoney(Math.max(expectedRent - totalCollected, 0));
            document.getElementById('paid-tenant-count').textContent = `${paidTenants} locataire${paidTenants === 1 ? '' : 's'}`;
            document.getElementById('late-tenant-count').textContent = `${lateTenants} locataire${lateTenants === 1 ? '' : 's'}`;
        }

        // 4. RENDU DES CARTES (RECHERCHE, FILTRE, TRI & PAGINATION)
        function renderPaymentCards() {
            const grid = document.getElementById('payments-grid');
            const infoEl = document.getElementById('pagination-info');

            // Filtrage
            let filtered = payments.filter(item => {
                const q = searchQuery.toLowerCase();
                const matchesQuery =
                    item.id.toLowerCase().includes(q) ||
                    item.tenant.toLowerCase().includes(q) ||
                    item.property.toLowerCase().includes(q) ||
                    item.month.toLowerCase().includes(q);
                const matchesStatus =
                    activeStatusFilter === 'Tous' || item.status === activeStatusFilter;
                return matchesQuery && matchesStatus;
            });

            // Tri par colonne
            if (sortField) {
                filtered.sort((a, b) => {
                    let valA = a[sortField];
                    let valB = b[sortField];
                    if (typeof valA === 'string') {
                        valA = valA.toLowerCase();
                        valB = valB.toLowerCase();
                    }
                    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
                    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
                    return 0;
                });
            }

            // Calcul pagination
            const totalResults = filtered.length;
            const totalPages = Math.max(1, Math.ceil(totalResults / rowsPerPage));
            if (currentPage > totalPages) currentPage = totalPages;

            const startIdx = (currentPage - 1) * rowsPerPage;
            const endIdx = Math.min(startIdx + rowsPerPage, totalResults);
            const visibleRows = filtered.slice(startIdx, endIdx);

            // Cartes de paiement de la page courante
            if (visibleRows.length === 0) {
                grid.innerHTML = '<div class="carte-interface payment-cards-empty" role="status">Aucun reçu trouvé pour ces critères.</div>';
            } else {
                grid.innerHTML = visibleRows.map(row => {
                    const badgeMarkup = row.status === 'Payé'
                        ? `<span class="status-pill status-pill--paid">
                               <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                               Payé
                           </span>`
                        : row.status === 'Partiel'
                        ? `<span class="status-pill status-pill--partial">
                               <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                               Partiel
                           </span>`
                        : `<span class="status-pill status-pill--overdue">
                               <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                               En retard
                           </span>`;
                    const expectedAmount = Number.isFinite(row.expectedAmount) ? formatMoney(row.expectedAmount) : 'À préciser';
                    const dueAmount = Number.isFinite(row.dueAmount) ? formatMoney(row.dueAmount) : 'À préciser';
                    const balanceText = row.dueAmount > 0
                        ? `Reste à payer · ${dueAmount}`
                        : Number.isFinite(row.dueAmount) ? 'Solde réglé' : 'Solde à préciser';
                    const actionsMarkup = row.amount > 0
                        ? `<div class="actions-cell">
                               <button type="button" class="action-icon-btn" onclick="openReceiptPreview('${row.id}')" aria-label="Aperçu de la quittance ${row.id}" title="Aperçu de la quittance">
                                   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                       <circle cx="12" cy="12" r="3"/>
                                   </svg>
                               </button>
                               <button type="button" class="action-icon-btn" id="dl-btn-${row.id}" onclick="downloadReceiptFile('${row.id}', this)" aria-label="Télécharger le reçu ${row.id}" title="Télécharger le reçu">
                                   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                       <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                       <polyline points="7 10 12 15 17 10"/>
                                       <line x1="12" y1="15" x2="12" y2="3"/>
                                   </svg>
                               </button>
                           </div>`
                        : '<span class="payment-entry-no-receipt">Quittance en attente</span>';

                    return `
                        <article class="carte-interface payment-entry-card">
                            <div class="payment-entry-header">
                                <div class="payment-entry-reference">
                                    <span class="payment-entry-eyebrow">${row.amount > 0 ? 'Quittance' : 'Échéance'}</span>
                                    <strong class="payment-entry-id">${escapeHTML(row.id)}</strong>
                                </div>
                                ${badgeMarkup}
                            </div>

                            <div>
                                <span class="payment-entry-eyebrow">Locataire</span>
                                <h3 class="payment-entry-tenant">${escapeHTML(row.tenant)}</h3>
                                <p class="payment-entry-property">${escapeHTML(row.property)}</p>
                            </div>

                            <div class="payment-entry-details">
                                <div class="payment-entry-detail">
                                    <span class="payment-entry-detail-label">Loyer mensuel</span>
                                    <strong class="payment-entry-detail-value">${expectedAmount}</strong>
                                </div>
                                <div class="payment-entry-detail payment-entry-detail--amount">
                                    <span class="payment-entry-detail-label">Encaissé</span>
                                    <strong class="payment-entry-detail-value cell-amount">${formatMoney(row.amount)}</strong>
                                </div>
                            </div>

                            <div class="payment-entry-balance ${row.dueAmount > 0 ? 'is-due' : ''}">
                                <span>${balanceText}</span>
                                <span class="payment-entry-month">${escapeHTML(row.month)}</span>
                            </div>

                            <div class="payment-entry-footer">
                                <span class="payment-entry-date">${row.amount > 0 ? 'Reçu le' : 'Échéance le'} ${escapeHTML(row.date)}</span>
                                ${actionsMarkup}
                            </div>
                        </article>
                    `;
                }).join('');
            }

            // Texte compteur résultats
            if (totalResults === 0) {
                infoEl.textContent = 'Affichage de 0 sur 0 résultat';
            } else {
                infoEl.textContent = `Affichage de ${startIdx + 1} à ${endIdx} sur ${totalResults} résultat${totalResults > 1 ? 's' : ''}`;
            }

            renderPaginationControls(totalPages);
        }

        function renderPaginationControls(totalPages) {
            const container = document.getElementById('pagination-controls');
            let html = `
                <button type="button" class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})" aria-label="Page précédente">
                    &lsaquo;
                </button>
            `;

            for (let p = 1; p <= totalPages; p++) {
                html += `
                    <button type="button" class="page-btn ${p === currentPage ? 'is-active' : ''}" onclick="goToPage(${p})">
                        ${p}
                    </button>
                `;
            }

            html += `
                <button type="button" class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})" aria-label="Page suivante">
                    &rsaquo;
                </button>
            `;
            container.innerHTML = html;
        }

        function goToPage(page) {
            currentPage = page;
            renderPaymentCards();
        }

        // 5. EFFET PARALLAXE / INCLINAISON 3D SUR LA CARTE PHOTO CENTRALE
        function initHeroTilt3D() {
            const card = document.getElementById('hero-photo-card');
            if (!card) return;

            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const normX = (e.clientX - rect.left) / rect.width - 0.5;
                const normY = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `rotateY(${normX * 8}deg) rotateX(${-normY * 8}deg) scale(1.015)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
            });
        }

        // 8. EFFET RIPPLE (ONDE TACTILE) SUR LES BOUTONS
        function initRippleEffects() {
            document.addEventListener('click', e => {
                const host = e.target.closest('.ripple-host');
                if (!host) return;

                const circle = document.createElement('span');
                const diameter = Math.max(host.clientWidth, host.clientHeight);
                const radius = diameter / 2;
                const rect = host.getBoundingClientRect();

                circle.style.width = circle.style.height = `${diameter}px`;
                circle.style.left = `${e.clientX - rect.left - radius}px`;
                circle.style.top = `${e.clientY - rect.top - radius}px`;
                circle.classList.add('ripple-wave');

                const existing = host.querySelector('.ripple-wave');
                if (existing) existing.remove();

                host.appendChild(circle);
                setTimeout(() => circle.remove(), 650);
            });
        }

        // 9. MODALES, RECHERCHE, TRI & FILTRES
        function initModalsAndDropdowns() {
            document.getElementById('btn-show-payment-history').addEventListener('click', () => {
                document.getElementById('history-card-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });

            // Recherche temps réel
            document.getElementById('search-input').addEventListener('input', e => {
                searchQuery = e.target.value.trim();
                currentPage = 1;
                renderPaymentCards();
            });

            // Tri colonnes
            document.querySelectorAll('.th-sortable').forEach(button => {
                button.addEventListener('click', () => {
                    const field = button.dataset.sort;
                    if (sortField === field) {
                        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
                    } else {
                        sortField = field;
                        sortDirection = 'asc';
                    }
                    document.querySelectorAll('.th-sortable').forEach(sortButton => {
                        sortButton.classList.remove('is-sorted');
                        sortButton.setAttribute('aria-pressed', 'false');
                    });
                    button.classList.add('is-sorted');
                    button.setAttribute('aria-pressed', 'true');
                    document.querySelectorAll('.sort-arrow').forEach(el => el.textContent = '↕');
                    const indicator = document.getElementById(`sort-${field}`);
                    if (indicator) indicator.textContent = sortDirection === 'asc' ? '↑' : '↓';
                    renderPaymentCards();
                });
            });

            // Menu déroulant filtre statut
            const filterBtn = document.getElementById('filter-toggle-btn');
            const filterMenu = document.getElementById('filter-menu');

            filterBtn.addEventListener('click', e => {
                e.stopPropagation();
                filterMenu.classList.toggle('is-open');
            });

            document.querySelectorAll('.filter-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    activeStatusFilter = opt.dataset.status;
                    document.getElementById('filter-current-label').textContent = activeStatusFilter;
                    document.querySelectorAll('.filter-option').forEach(o => {
                        o.classList.remove('is-selected');
                        o.innerHTML = o.textContent.replace(' ✓', '');
                    });
                    opt.classList.add('is-selected');
                    opt.innerHTML = `${opt.textContent} <span>✓</span>`;
                    filterMenu.classList.remove('is-open');
                    currentPage = 1;
                    renderPaymentCards();
                });
            });

            // Menu déroulant profil
            const avatarBtn = document.getElementById('avatar-menu-btn');
            const profileDrop = document.getElementById('profile-dropdown');

            if (avatarBtn && profileDrop) {
                avatarBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    const opened = profileDrop.classList.toggle('is-open');
                    avatarBtn.setAttribute('aria-expanded', opened);
                });
            }

            // Fermeture des menus au clic extérieur
            document.addEventListener('click', () => {
                filterMenu.classList.remove('is-open');
                if (profileDrop) profileDrop.classList.remove('is-open');
            });

            // Ouverture / Fermeture Modale Nouveau Paiement
            document.getElementById('btn-open-payment').addEventListener('click', openPaymentModal);
            document.getElementById('close-payment-modal').addEventListener('click', closePaymentModal);
            document.getElementById('cancel-payment-modal').addEventListener('click', closePaymentModal);

            document.getElementById('payment-modal').addEventListener('click', e => {
                if (e.target.id === 'payment-modal') closePaymentModal();
            });

            // Soumission du formulaire Nouveau Paiement
            document.getElementById('new-payment-form').addEventListener('submit', e => {
                e.preventDefault();
                const tenant = document.getElementById('field-tenant').value.trim();
                const property = document.getElementById('field-property').value.trim();
                const month = document.getElementById('field-month').value;
                const amount = parseInt(document.getElementById('field-amount').value, 10);
                const status = document.getElementById('field-status').value;

                if (!tenant || !property || isNaN(amount) || amount <= 0) return;

                const nextId = getNextReceiptId();
                const newReceipt = {
                    id: nextId,
                    tenant,
                    property,
                    month,
                    amount,
                    expectedAmount: status === 'Payé' ? amount : null,
                    dueAmount: status === 'Payé' ? 0 : null,
                    status,
                    date: '13 Déc. 2026',
                    method: 'Carte sans contact (TPE)'
                };

                payments.unshift(newReceipt);

                // Mise à jour animée du total KPI
                const oldTotal = totalCollected;
                totalCollected += amount;
                animateCounter('kpi-amount', oldTotal, totalCollected, 900);
                renderCollectedSummary();

                document.getElementById('new-payment-form').reset();
                closePaymentModal();
                currentPage = 1;
                renderPaymentCards();
                showToast(`Paiement ${nextId} (${formatMoney(amount)}) enregistré !`);
            });

            // Fermeture Modale Quittance
            document.getElementById('close-receipt-modal').addEventListener('click', () => {
                document.getElementById('receipt-modal').classList.remove('is-open');
            });
            document.getElementById('receipt-modal').addEventListener('click', e => {
                if (e.target.id === 'receipt-modal') {
                    document.getElementById('receipt-modal').classList.remove('is-open');
                }
            });
        }

        function openPaymentModal() {
            const nextCode = getNextReceiptId();
            document.getElementById('next-receipt-number').textContent = `REÇU ${nextCode}`;
            document.getElementById('payment-modal').classList.add('is-open');
            setTimeout(() => document.getElementById('field-tenant').focus(), 120);
        }

        function closePaymentModal() {
            document.getElementById('payment-modal').classList.remove('is-open');
        }

        // 10. APERÇU & TÉLÉCHARGEMENT DE QUITTANCE
        function openReceiptPreview(receiptId) {
            const item = payments.find(p => p.id === receiptId);
            if (!item || item.amount <= 0) return;

            document.getElementById('receipt-modal-kicker').textContent = `QUITTANCE ${item.id} • ${item.date}`;
            const isPartial = item.status === 'Partiel';
            const balanceText = Number.isFinite(item.dueAmount) ? formatMoney(item.dueAmount) : 'à préciser';
            document.getElementById('receipt-sheet-content').innerHTML = `
                <article class="receipt-document">
                    <header class="receipt-document-header">
                        <div class="receipt-brand">
                            <span class="receipt-brand-mark" aria-hidden="true">IG</span>
                            <div>
                                <strong class="receipt-brand-name">ImmoGest Pro</strong>
                                <span class="receipt-brand-caption">GESTION IMMOBILIÈRE</span>
                            </div>
                        </div>
                        <span class="receipt-status-stamp ${isPartial ? 'is-partial' : ''}">${isPartial ? 'Paiement partiel' : 'Acquitté'}</span>
                    </header>

                    <div class="receipt-document-title">
                        <span>JUSTIFICATIF DE PAIEMENT</span>
                        <h2>Quittance de loyer</h2>
                        <p class="receipt-document-reference">Référence ${escapeHTML(item.id)}</p>
                    </div>

                    <div class="receipt-detail-grid">
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Locataire</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.tenant)}</strong>
                        </div>
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Bien loué</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.property)}</strong>
                        </div>
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Période concernée</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.month)}</strong>
                        </div>
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Mode de règlement</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.method)}</strong>
                        </div>
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Date d'émission</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.date)}</strong>
                        </div>
                        <div class="receipt-detail">
                            <span class="receipt-detail-label">Statut</span>
                            <strong class="receipt-detail-value">${escapeHTML(item.status)}</strong>
                        </div>
                    </div>

                    <div class="receipt-total-row">
                        <div>
                            <span class="receipt-total-label">Montant encaissé</span>
                            <span class="receipt-total-period">${escapeHTML(item.month)}</span>
                        </div>
                        <strong class="receipt-total-amount">${formatMoney(item.amount)}</strong>
                    </div>

                    <p class="receipt-document-note">
                        ${isPartial
                            ? `Ce document atteste un paiement partiel. Solde restant à régler : ${balanceText}.`
                            : 'Ce document atteste la réception du loyer indiqué pour la période concernée.'}
                    </p>

                    <footer class="receipt-document-footer">
                        <span>Document généré par ImmoGest Pro · ${escapeHTML(item.date)}</span>
                        <span class="receipt-signature">Signature / cachet</span>
                    </footer>
                </article>
            `;

            document.getElementById('modal-download-receipt').onclick = () => downloadReceiptFile(item.id);
            document.getElementById('receipt-modal').classList.add('is-open');
        }

        function downloadReceiptFile(receiptId, btnElement = null) {
            const item = payments.find(p => p.id === receiptId);
            if (!item) return;

            const textContent = [
                '==============================================',
                '             QUITTANCE DE LOYER               ',
                '==============================================',
                `Numéro de reçu   : ${item.id}`,
                `Date d'émission  : ${item.date}`,
                `Locataire        : ${item.tenant}`,
                `Bien immobilier  : ${item.property}`,
                `Mois concerné    : ${item.month}`,
                `Montant réglé    : ${formatMoney(item.amount)}`,
                `Statut           : ${item.status}`,
                `Mode de règlement: ${item.method}`,
                item.status === 'Partiel' ? `Solde restant    : ${Number.isFinite(item.dueAmount) ? formatMoney(item.dueAmount) : 'À préciser'}` : '',
                '==============================================',
                'Document généré par ImmoGest Pro.'
            ].filter(Boolean).join('\n');

            const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Quittance_${item.id}_${item.tenant.replace(/\s+/g, '_')}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            // Micro-animation coche verte sur le bouton téléchargé
            if (btnElement) {
                const originalHTML = btnElement.innerHTML;
                btnElement.classList.add('is-downloaded');
                btnElement.innerHTML = '✓';
                setTimeout(() => {
                    btnElement.classList.remove('is-downloaded');
                    btnElement.innerHTML = originalHTML;
                }, 1500);
            }

            showToast(`Quittance ${item.id} téléchargée`);
        }

        // 11. SYSTÈME DE TOASTS ANIMÉS
        function showToast(message) {
            const stack = document.getElementById('toast-stack');
            const toast = document.createElement('div');
            toast.className = 'toast-item';
            toast.innerHTML = `
                <span class="toast-badge">✓</span>
                <span>${message}</span>
            `;
            stack.appendChild(toast);

            requestAnimationFrame(() => toast.classList.add('is-shown'));

            setTimeout(() => {
                toast.classList.remove('is-shown');
                setTimeout(() => toast.remove(), 320);
            }, 3000);
        }