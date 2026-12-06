 document.addEventListener('DOMContentLoaded', () => {
    // 1. Gestion des onglets du haut
    const onglets = document.querySelectorAll('.bouton-onglet');
    onglets.forEach(onglet => {
        onglet.addEventListener('click', () => {
            onglets.forEach(o => o.classList.remove('bouton-onglet--actif'));
            onglet.classList.add('bouton-onglet--actif');
        });
    });

    // 2. Gestion de la barre latérale gauche
    const boutonsLateraux = document.querySelectorAll('.bouton-lateral');
    boutonsLateraux.forEach(btn => {
        btn.addEventListener('click', () => {
            boutonsLateraux.forEach(b => b.classList.remove('bouton-lateral--actif'));
            btn.classList.add('bouton-lateral--actif');
        });
    });

    // 3. Modale interactive pour ajouter un prestataire ou une intervention
    const modale = document.getElementById('modale-ajout');
    const titreModale = document.getElementById('titre-modale');
    const boutonsActionRapide = document.querySelectorAll('.bouton-action-rapide');
    const btnFermerModale = document.getElementById('btn-fermer-modale');
    const formulaireAjout = document.getElementById('formulaire-ajout');

    let modeAjout = 'intervention';

    boutonsActionRapide.forEach(btn => {
        btn.addEventListener('click', () => {
            modeAjout = btn.dataset.type;
            if (modeAjout === 'prestataire') {
                titreModale.textContent = 'Nouveau Prestataire';
                document.getElementById('label-champ-1').textContent = 'Nom complet';
                document.getElementById('input-champ-1').placeholder = 'Ex: Marc Ilunga';
                document.getElementById('label-champ-2').textContent = 'Spécialité';
                document.getElementById('input-champ-2').placeholder = 'Ex: Climatisation';
                document.getElementById('label-champ-3').textContent = 'Téléphone';
                document.getElementById('input-champ-3').placeholder = 'Ex: 081 234 5678';
            } else {
                titreModale.textContent = 'Nouvelle Intervention';
                document.getElementById('label-champ-1').textContent = 'Résidence';
                document.getElementById('input-champ-1').placeholder = 'Ex: Résidence C';
                document.getElementById('label-champ-2').textContent = 'Date';
                document.getElementById('input-champ-2').placeholder = 'Ex: 05 Déc';
                document.getElementById('label-champ-3').textContent = 'Statut';
                document.getElementById('input-champ-3').placeholder = 'Ex: En cours';
            }
            modale.classList.add('active');
        });
    });

    btnFermerModale.addEventListener('click', () => {
        modale.classList.remove('active');
    });

    // Ajout dynamique dans les tableaux + recalcul automatique du total
    formulaireAjout.addEventListener('submit', (e) => {
        e.preventDefault();

        const val1 = document.getElementById('input-champ-1').value.trim();
        const val2 = document.getElementById('input-champ-2').value.trim();
        const val3 = document.getElementById('input-champ-3').value.trim();
        const montant = parseFloat(document.getElementById('input-montant').value) || 0;

        if (modeAjout === 'prestataire') {
            const tbody = document.getElementById('corps-liste-prestataires');
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="texte-gras">${val1}</td>
                <td>${val2}</td>
                <td>${val3}</td>
                <td class="texte-gras">${montant}$</td>
            `;
            tbody.appendChild(tr);

            // Mise à jour du compteur de prestataires
            const compteur = document.getElementById('compteur-prestataires');
            const nouveauTotal = parseInt(compteur.textContent) + 1;
            compteur.textContent = nouveauTotal;
            document.querySelector('.sous-texte-prestataires').textContent = `${nouveauTotal} prestataires actifs`;
        } else {
            const tbody = document.getElementById('corps-interventions');
            const estTerminee = val3.toLowerCase().includes('termin');
            const classeStatut = estTerminee ? 'terminee' : 'en-cours';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${val1}</td>
                <td>${val2}</td>
                <td class="texte-gras">${montant}$</td>
                <td><span class="badge-statut ${classeStatut}">${val3}</span></td>
            `;
            tbody.appendChild(tr);

            // Recalcul du montant total sur la carte sombre
            const elTotal = document.getElementById('montant-total');
            const elEnCours = document.getElementById('montant-en-cours');
            const elTermine = document.getElementById('montant-termine');

            const totalActuel = parseFloat(elTotal.textContent) || 0;
            elTotal.textContent = `${totalActuel + montant}$`;

            if (estTerminee) {
                const termineActuel = parseFloat(elTermine.textContent) || 0;
                elTermine.textContent = `${termineActuel + montant}$`;
            } else {
                const enCoursActuel = parseFloat(elEnCours.textContent) || 0;
                elEnCours.textContent = `${enCoursActuel + montant}$`;
            }
        }

        formulaireAjout.reset();
        modale.classList.remove('active');
    });
});