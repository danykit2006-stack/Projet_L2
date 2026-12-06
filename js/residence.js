// Chaque objet décrit un logement ou une résidence affichée dans le carrousel.
    const destinations = [
  {
    region: "Limete · Kinshasa",
    title: "RÉSIDENCE LES PALMIERS — A1",
    desc: "Appartement A1 occupé dans la Résidence Les Palmiers.",
    tip: "Loyer mensuel : 400 USD",
    propertyId: "unit-101-a1",
    residenceId: 101,
    apartment: "Appt A1",
    capacity: 1,
    image: "images/maison/Copilot_20260326_030548.png",
    fallback: "images/maison/vecteezy_a-modern-house-with-white-walls-has-a-staircase-in-a_28217477.jpg"
  },
  {
    region: "Limete · Kinshasa",
    title: "RÉSIDENCE LES PALMIERS — A2",
    desc: "Appartement A2 occupé dans la Résidence Les Palmiers.",
    tip: "Loyer mensuel : 350 USD",
    propertyId: "unit-101-a2",
    residenceId: 101,
    apartment: "Appt A2",
    capacity: 1,
    image: "images/maison/VillaAvecPiscine.webp",
    fallback: "images/maison/maisonElegante.jpg"
  },
  {
    region: "Gombe · Kinshasa",
    title: "IMMEUBLE ÉTOILE — 3B",
    desc: "Appartement 3B occupé dans l'Immeuble Étoile.",
    tip: "Loyer mensuel : 600 USD",
    propertyId: "unit-102-3b",
    residenceId: 102,
    apartment: "Appt 3B",
    capacity: 1,
    image: "images/maison/maisonElegante.jpg",
    fallback: "images/maison/maisonSpacieuse.jpg"
  },
  {
    region: "Limete · Kinshasa",
    title: "RÉSIDENCE LES PALMIERS",
    desc: "Résidence située à Limete, avec une capacité de 6 logements.",
    tip: "Adresse : 12ème Rue Résidentiel, N°45",
    propertyId: "residence-101",
    residenceId: 101,
    capacity: 6,
    image: "images/maison/Copilot_20260611_233426.png",
    fallback: "images/maison/Gemini_Generated_Image_b80mi2b80mi2b80m.png"
  },
  {
    region: "Gombe · Kinshasa",
    title: "IMMEUBLE ÉTOILE",
    desc: "Immeuble résidentiel situé à Gombe, avec une capacité de 4 logements.",
    tip: "Adresse : Av. Colonel Ebeya, N°18",
    propertyId: "residence-102",
    residenceId: 102,
    capacity: 4,
    image: "images/maison/studioCosy.webp",
    fallback: "images/maison/maisonSpacieuse.jpg"
  },
  {
    region: "Limete · Kinshasa",
    title: "RÉSIDENCE LES PALMIERS",
    desc: "Résidence Les Palmiers et ses appartements à Limete.",
    tip: "Capacité : 6 logements",
    propertyId: "residence-101",
    residenceId: 101,
    capacity: 6,
    image: "images/maison/maisonSpacieuse.jpg",
    fallback: "images/maison/Copilot_20260611_233426.png"
  }
];

const cleAssociationsLocataires = "immogest_residence_affectations_v1";
// Locataires utilisés lorsque le navigateur n'a pas encore de données enregistrées.
const locatairesParDefaut = [
  { id: "1", name: "Jonathan Mbala", residenceId: 101, apartment: "Appt A1", rent: 400, currency: "USD", familyMembers: 2 },
  { id: "2", name: "Sarah Mbuyi", residenceId: 101, apartment: "Appt A2", rent: 350, currency: "USD", familyMembers: 4 },
  { id: "3", name: "Hervé Lumumba", residenceId: 102, apartment: "Appt 3B", rent: 600, currency: "USD", familyMembers: 3 }
];
let locatairesDisponibles = locatairesParDefaut;
let signalements = [
  { tenantId: "2", description: "Remplacement serrure porte principale", status: "En cours" }
];
// Ces données sont remplacées par celles du stockage local si elles existent.
let associationsLocataires = {};
let erreurAssociation = "";

// Charge les locataires, les signalements et leurs associations.
try {
  const baseEnregistree = localStorage.getItem("immogest_v3_db");
  if (baseEnregistree) {
    const base = JSON.parse(baseEnregistree);
    if (!base || !Array.isArray(base.tenants) || !Array.isArray(base.tickets)) {
      throw new Error("La base de gestion des locataires est invalide.");
    }

    locatairesDisponibles = base.tenants.map((tenant) => {
      if (!tenant) {
        throw new Error("Un locataire enregistré ne possède pas d'identité valide.");
      }
      const nom = typeof tenant.fullName === "string"
        ? tenant.fullName
        : [tenant.firstName, tenant.middleName, tenant.lastName].filter(Boolean).join(" ");
      if (tenant.id === undefined || !nom.trim()) {
        throw new Error("Un locataire enregistré ne possède pas d'identité valide.");
      }

      return {
        id: String(tenant.id),
        name: nom.trim(),
        residenceId: Number.isSafeInteger(tenant.residenceId) ? tenant.residenceId : null,
        apartment: typeof tenant.apartment === "string" ? tenant.apartment : "",
        rent: Number.isFinite(tenant.rent) && tenant.rent >= 0 ? tenant.rent : null,
        currency: typeof tenant.currency === "string" && tenant.currency.trim() ? tenant.currency : null,
        familyMembers: Number.isSafeInteger(tenant.occupants) && tenant.occupants >= 0
          ? tenant.occupants
          : null
      };
    });

    signalements = base.tickets.map((ticket) => {
      const description = ticket.desc || ticket.description;
      if (!ticket || ticket.tenantId === undefined || typeof description !== "string") {
        throw new Error("Un signalement enregistré ne possède pas de données valides.");
      }

      return {
        tenantId: String(ticket.tenantId),
        description,
        status: typeof ticket.status === "string" ? ticket.status : "À traiter"
      };
    });
  }

  const locatairesAjoutes = localStorage.getItem("locataire_page_tenants");
  if (locatairesAjoutes) {
    const locataires = JSON.parse(locatairesAjoutes);
    if (!Array.isArray(locataires)) {
      throw new Error("La liste des locataires ajoutés est invalide.");
    }

    locataires.forEach((tenant) => {
      if (!tenant || typeof tenant.fullName !== "string" || tenant.id === undefined) {
        throw new Error("Un locataire ajouté ne possède pas d'identité valide.");
      }

      const id = String(tenant.id);
      if (!locatairesDisponibles.some((existant) => existant.id === id)) {
        locatairesDisponibles.push({
          id,
          name: tenant.fullName,
          residenceId: null,
          apartment: "",
          rent: null,
          currency: null,
          familyMembers: null
        });
      }

      if (
        typeof tenant.incident === "string" &&
        tenant.incident.trim() &&
        !/^aucun signalement$/i.test(tenant.incident.trim()) &&
        !signalements.some((signalement) =>
          signalement.tenantId === id && signalement.description === tenant.incident
        )
      ) {
        signalements.push({
          tenantId: id,
          description: tenant.incident,
          status: "À traiter"
        });
      }
    });
  }

  const associationsEnregistrees = localStorage.getItem(cleAssociationsLocataires);
  if (associationsEnregistrees) {
    const associations = JSON.parse(associationsEnregistrees);
    if (!associations || Array.isArray(associations) || typeof associations !== "object") {
      throw new Error("Les associations de locataires sont invalides.");
    }

    Object.entries(associations).forEach(([propertyId, tenantIds]) => {
      if (
        !Array.isArray(tenantIds) ||
        tenantIds.some((id) =>
          typeof id !== "string" ||
          !locatairesDisponibles.some((locataire) => locataire.id === id)
        )
      ) {
        throw new Error("Une association enregistrée ne possède pas de liste valide.");
      }
      associationsLocataires[propertyId] = tenantIds;
    });
  }
} catch (error) {
  console.error("Impossible de charger les données d'occupation et de signalement.", error);
  erreurAssociation = "Les données des locataires n'ont pas pu être chargées. Vérifiez le stockage du navigateur.";
}

// Charge les biens ajoutés et les prépare pour le carrousel.
const cleBiensAjoutes = "immogest_biens_residence_v1";
const imageBienDefaut = destinations[0];
let biensAjoutes = [];
let erreurChargementBiens = "";

// Vérifie qu'un bien sauvegardé contient les informations nécessaires.
function estBienEnregistre(bien) {
  return bien &&
    (bien.id === undefined || typeof bien.id === "string") &&
    typeof bien.name === "string" &&
    typeof bien.type === "string" &&
    typeof bien.commune === "string" &&
    typeof bien.quartier === "string" &&
    Number.isSafeInteger(bien.capacity) &&
    bien.capacity > 0 &&
    typeof bien.address === "string";
}

// Convertit un bien ajouté en élément que le carrousel peut afficher.
function creerDiapositiveBien(bien, index) {
  return {
    region: `${bien.commune} · ${bien.quartier}`,
    title: bien.name,
    desc: `${bien.type} de ${bien.capacity} logement${bien.capacity > 1 ? "s" : ""} à ${bien.quartier}, ${bien.commune}.`,
    tip: `Adresse complète : ${bien.address}`,
    propertyId: typeof bien.id === "string" ? bien.id : `bien-ajoute-${index}`,
    capacity: bien.capacity,
    image: imageBienDefaut.image,
    fallback: imageBienDefaut.fallback
  };
}

try {
  const biensEnregistres = localStorage.getItem(cleBiensAjoutes);
  if (biensEnregistres) {
    const biens = JSON.parse(biensEnregistres);
    if (!Array.isArray(biens) || biens.some((bien) => !estBienEnregistre(bien))) {
      throw new Error("Le format des biens enregistrés est invalide.");
    }

    biensAjoutes = biens;
    biensAjoutes.forEach((bien, index) => destinations.push(creerDiapositiveBien(bien, index)));
  }
} catch (error) {
  console.error("Impossible de charger les biens enregistrés.", error);
  erreurChargementBiens = "Les biens enregistrés n'ont pas pu être lus. Vérifiez le stockage du navigateur.";
}

// État actuel du carrousel.
let currentIndex = 0;
let isAnimating = false;
let isLanding = true;
const savedIndexes = new Set();

// Récupère les éléments HTML utilisés par les fonctions ci-dessous.
const bgCurrent = document.getElementById("bgCurrent");
const expandingCard = document.getElementById("expandingCard");
const expandingImg = document.getElementById("expandingImg");
const infoPanel = document.getElementById("infoPanel");
const regionText = document.getElementById("regionText");
const titleText = document.getElementById("titleText");
const descText = document.getElementById("descText");
const cardsTrack = document.getElementById("cardsTrack");
const slideCounter = document.getElementById("slideCounter");
const topProgress = document.getElementById("topProgress");
const bookmarkBtn = document.getElementById("bookmarkBtn");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const discoverBtn = document.getElementById("discoverBtn");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");

const searchBtn = document.getElementById("searchBtn");
const searchBar = document.getElementById("searchBar");
const searchInput = document.getElementById("searchInput");
const searchGo = document.getElementById("searchGo");
const ouvrirAjoutBienBtn = document.getElementById("ouvrirAjoutBien");
const ajoutBienModal = document.getElementById("ajoutBienModal");
const fermerAjoutBienBtn = document.getElementById("fermerAjoutBien");
const annulerAjoutBienBtn = document.getElementById("annulerAjoutBien");
const formAjoutBien = document.getElementById("formAjoutBien");
const erreurAjoutBien = document.getElementById("erreurAjoutBien");
const enregistrerAjoutBienBtn = formAjoutBien.querySelector('button[type="submit"]');
const associationLocataireModal = document.getElementById("associationLocataireModal");
const fermerAssociationLocataireBtn = document.getElementById("fermerAssociationLocataire");
const annulerAssociationLocataireBtn = document.getElementById("annulerAssociationLocataire");
const formAssociationLocataire = document.getElementById("formAssociationLocataire");
const selectAssociationLocataire = document.getElementById("selectAssociationLocataire");
const associationLocataireIntro = document.getElementById("associationLocataireIntro");
const erreurAssociationLocataire = document.getElementById("erreurAssociationLocataire");
const validerAssociationLocataireBtn = document.getElementById("validerAssociationLocataire");
const voirResidenceALaUneBtn = document.getElementById("voirResidenceALaUne");
// Bien choisi dans la fenêtre d'association.
let bienPourAssociation = null;

// Ouvre la fenêtre permettant d'ajouter un bien.
function ouvrirModalAjoutBien() {
  erreurAjoutBien.textContent = erreurChargementBiens;
  enregistrerAjoutBienBtn.disabled = Boolean(erreurChargementBiens);
  ajoutBienModal.classList.add("open");
  ajoutBienModal.setAttribute("aria-hidden", "false");
  formAjoutBien.elements.namedItem("nom").focus();
}

function fermerModalAjoutBien() {
  ajoutBienModal.classList.remove("open");
  ajoutBienModal.setAttribute("aria-hidden", "true");
  ouvrirAjoutBienBtn.focus();
}

// Prépare la liste des locataires qui peuvent être associés au bien sélectionné.
function ouvrirModalAssociationLocataire() {
  bienPourAssociation = destinations[currentIndex];
  const locatairesActuels = obtenirLocatairesDuBien(bienPourAssociation);
  const locatairesEligibles = locatairesDisponibles.filter((locataire) =>
    !locatairesActuels.includes(locataire.id)
  );
  const optionVide = document.createElement("option");
  optionVide.value = "";
  optionVide.textContent = "Sélectionner un locataire";
  selectAssociationLocataire.replaceChildren(optionVide);
  locatairesEligibles.forEach((locataire) => {
    const option = document.createElement("option");
    option.value = locataire.id;
    option.textContent = locataire.name;
    selectAssociationLocataire.appendChild(option);
  });

  associationLocataireIntro.textContent =
    `Choisissez un locataire à associer à ${bienPourAssociation.title}. Un locataire déjà associé à un autre bien sera déplacé.`;
  erreurAssociationLocataire.textContent = erreurAssociation ||
    (locatairesEligibles.length ? "" : "Aucun locataire disponible à associer. Ajoutez-en depuis la page de gestion des locataires.");
  validerAssociationLocataireBtn.disabled = Boolean(erreurAssociation) || !locatairesEligibles.length;
  associationLocataireModal.classList.add("open");
  associationLocataireModal.setAttribute("aria-hidden", "false");
  selectAssociationLocataire.focus();
}

function fermerModalAssociationLocataire() {
  associationLocataireModal.classList.remove("open");
  associationLocataireModal.setAttribute("aria-hidden", "true");
  bienPourAssociation = null;
  document.getElementById("associerLocataireBtn").focus();
}

// Compare les noms d'appartement même s'ils sont écrits différemment.
function normaliserAppartement(appartement) {
  return String(appartement || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^(appartement|appt|apt)\s*/, "")
    .trim();
}

// Retourne les locataires déjà liés à un logement ou à une résidence.
function obtenirLocatairesDuBien(bien) {
  if (Array.isArray(associationsLocataires[bien.propertyId])) {
    return associationsLocataires[bien.propertyId];
  }
  if (!Number.isSafeInteger(bien.residenceId)) return [];

  return locatairesDisponibles
    .filter((locataire) => {
      if (locataire.residenceId !== bien.residenceId) return false;
      if (!bien.apartment) return true;
      return normaliserAppartement(locataire.apartment) === normaliserAppartement(bien.apartment);
    })
    .map((locataire) => locataire.id);
}

// Affiche les personnes actuellement associées aux biens.
function mettreAJourOccupantsRecents() {
  const idsOccupants = [];

  // Ajoute chaque locataire une seule fois, même s'il apparaît sur plusieurs fiches.
  for (const bien of destinations) {
    const idsDuBien = obtenirLocatairesDuBien(bien);
    for (const id of idsDuBien) {
      if (!idsOccupants.includes(id)) {
        idsOccupants.push(id);
      }
    }
  }

  const locatairesActuels = [];
  for (const id of idsOccupants) {
    const locataire = locatairesDisponibles.find((personne) => personne.id === id);
    if (locataire) {
      locatairesActuels.push(locataire);
    }
  }
  const residenceALaUne = destinations.find((bien) => bien.propertyId === "residence-101");
  if (residenceALaUne) {
    const nombreOccupes = Math.min(
      obtenirLocatairesDuBien(residenceALaUne).length,
      residenceALaUne.capacity
    );
    document.getElementById("residenceALaUneOccupation").textContent =
      `⌂ ${nombreOccupes} / ${residenceALaUne.capacity} logements occupés`;
  }

  const listeOccupants = document.getElementById("occupantsRecents");
  listeOccupants.replaceChildren();

  locatairesActuels.slice(0, 5).forEach((locataire) => {
    const avatar = document.createElement("span");
    const initiales = locataire.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((partie) => partie[0])
      .join("")
      .toLocaleUpperCase("fr");
    avatar.className = "occupant-avatar";
    avatar.textContent = initiales;
    avatar.title = locataire.name;
    avatar.setAttribute("aria-label", locataire.name);
    listeOccupants.appendChild(avatar);
  });

  document.getElementById("nombreOccupantsRecents").textContent = String(locatairesActuels.length);
  listeOccupants.setAttribute(
    "aria-label",
    locatairesActuels.length
      ? `${locatairesActuels.length} locataire${locatairesActuels.length > 1 ? "s" : ""} actuellement associé${locatairesActuels.length > 1 ? "s" : ""}`
      : "Aucun locataire actuellement associé"
  );
}

function sontBienParentEtLogement(bien, autreBien) {
  return Number.isSafeInteger(bien.residenceId) &&
    autreBien.residenceId === bien.residenceId &&
    Boolean(autreBien.apartment) !== Boolean(bien.apartment);
}

// Prépare les associations si un locataire est déplacé vers un autre logement.
function obtenirAssociationsApresDeplacement(bien, locataireId) {
  const associationsMisesAJour = { ...associationsLocataires };
  destinations.forEach((autreBien) => {
    if (autreBien.propertyId === bien.propertyId) return;
    if (sontBienParentEtLogement(bien, autreBien)) return;

    const locatairesAutreBien = obtenirLocatairesDuBien(autreBien);
    if (locatairesAutreBien.includes(locataireId)) {
      associationsMisesAJour[autreBien.propertyId] =
        locatairesAutreBien.filter((id) => id !== locataireId);
    }
  });
  return associationsMisesAJour;
}

// Met à jour les chiffres et les cercles du panneau de statistiques.
function mettreAJourStatistiquesBiens(bienSelectionne = null, idsLocataires = []) {
  const biensOccupes = bienSelectionne
    ? Math.min(idsLocataires.length, bienSelectionne.capacity)
    : 3;
  const totalBiens = bienSelectionne
    ? bienSelectionne.capacity
    : 5 + biensAjoutes.length;
  const biensDisponibles = Math.max(0, totalBiens - biensOccupes);
  const statistiques = [
    { type: "occupe", nombre: biensOccupes, pourcentage: Math.round((biensOccupes / totalBiens) * 100), libelle: "occupés" },
    { type: "disponible", nombre: biensDisponibles, pourcentage: Math.round((biensDisponibles / totalBiens) * 100), libelle: "disponibles" },
    { type: "total", nombre: totalBiens, pourcentage: 100, libelle: "au total" }
  ];

  statistiques.forEach((statistique) => {
    const carteStatistique = document.querySelector(`[data-bien-stat="${statistique.type}"]`);
    const anneau = carteStatistique.querySelector(".resume-biens__progression");
    const chiffre = carteStatistique.querySelector(".resume-biens__chiffre");
    const unite = bienSelectionne ? "logement" : "bien";
    const unitePluriel = statistique.nombre === 1 ? unite : `${unite}s`;
    const descriptionStatistique = statistique.type === "total"
      ? `${statistique.nombre} ${unitePluriel} au total sur ${totalBiens}`
      : `${statistique.nombre} ${unitePluriel} ${statistique.type === "occupe"
        ? (statistique.nombre === 1 ? "occupé" : "occupés")
        : (statistique.nombre === 1 ? "disponible" : "disponibles")} sur ${totalBiens}`;

    chiffre.textContent = String(statistique.nombre);
    carteStatistique.querySelector(".resume-biens__anneau").setAttribute(
      "aria-label",
      descriptionStatistique
    );
    carteStatistique.querySelector(".resume-biens__detail").textContent =
      statistique.type === "total" ? "Parc immobilier" : `${statistique.pourcentage} % du parc`;

    anneau.style.setProperty("--progression-fin", String(100 - statistique.pourcentage));
    anneau.style.animation = "none";
    anneau.style.strokeDashoffset = "100";
    void anneau.getBoundingClientRect();
    anneau.style.removeProperty("animation");
    anneau.style.removeProperty("stroke-dashoffset");
  });

  document.getElementById("resumeBiensTotal").textContent = bienSelectionne
    ? `${totalBiens} logement${totalBiens > 1 ? "s" : ""}`
    : `${totalBiens} biens`;
}

// Additionne les loyers et les regroupe par devise.
function formaterLoyerMensuel(locataires) {
  const loyersParDevise = [];

  for (const locataire of locataires) {
    if (Number.isFinite(locataire.rent) && locataire.currency) {
      let ligneDevise = loyersParDevise.find((ligne) => ligne.devise === locataire.currency);

      if (!ligneDevise) {
        ligneDevise = { devise: locataire.currency, montant: 0 };
        loyersParDevise.push(ligneDevise);
      }

      ligneDevise.montant += locataire.rent;
    }
  }

  if (loyersParDevise.length === 0) return "À définir";
  return loyersParDevise
    .map((ligne) => `${ligne.montant.toLocaleString("fr-FR")} ${ligne.devise} / mois`)
    .join(" · ");
}

// Calcule le nombre de personnes dans les familles des locataires.
function formaterMembresFamille(locataires) {
  if (!locataires.length) return "0 membre";
  if (locataires.some((locataire) => !Number.isSafeInteger(locataire.familyMembers))) {
    return "Non renseigné";
  }

  const total = locataires.reduce((nombre, locataire) => nombre + locataire.familyMembers, 0);
  return `${total} membre${total === 1 ? "" : "s"}`;
}

// Affiche les informations détaillées du bien choisi.
function mettreAJourFicheBien(bien) {
  const locataireIds = obtenirLocatairesDuBien(bien);
  const locataires = locataireIds
    .map((id) => locatairesDisponibles.find((locataire) => locataire.id === id))
    .filter(Boolean);
  const nombreOccupants = Math.min(locataires.length, bien.capacity);
  const fiche = document.getElementById("ficheBienSelectionne");
  const signalementsListe = document.getElementById("ficheBienSignalements");
  const corps = document.getElementById("resumeBiensCorps");
  const boutonAssociation = document.getElementById("associerLocataireBtn");
  const statistiquesListe = document.querySelector(".resume-biens__liste");
  const infosBien = document.getElementById("infosBienSelectionne");
  const titre = document.getElementById("resumeBiensTitre");
  const surtitre = document.getElementById("resumeBiensSurtitre");
  const bienStatut = document.getElementById("resumeBienStatut");
  const bienLoyer = document.getElementById("resumeBienLoyer");
  const bienLocataires = document.getElementById("resumeBienLocataires");
  const membresFamille = document.getElementById("ficheBienMembres");
  const signalementsDuBien = signalements.filter((signalement) =>
    locataireIds.includes(signalement.tenantId)
  );
  const statutBien = nombreOccupants === 0
    ? "Disponible"
    : nombreOccupants >= bien.capacity
      ? (bien.residenceId && !bien.apartment ? "Occupée" : "Occupé")
      : (bien.residenceId && !bien.apartment ? "Partiellement occupée" : "Partiellement occupé");

  titre.textContent = bien.title;
  surtitre.textContent = bien.residenceId ? "ÉTAT DE LA RÉSIDENCE" : "ÉTAT DU BIEN";
  corps.classList.add("resume-biens__corps--selection");
  statistiquesListe.hidden = true;
  infosBien.hidden = false;
  fiche.hidden = false;
  bienStatut.textContent = statutBien;
  bienLoyer.textContent = formaterLoyerMensuel(locataires);
  bienLocataires.textContent = locataires.length
    ? locataires.map((locataire) => locataire.name).join(", ")
    : "Aucun locataire associé";
  membresFamille.textContent = formaterMembresFamille(locataires);
  signalementsListe.replaceChildren();

  if (signalementsDuBien.length) {
    signalementsDuBien.forEach((signalement) => {
      const item = document.createElement("li");
      item.textContent = `${signalement.description} · ${signalement.status}`;
      signalementsListe.appendChild(item);
    });
  } else {
    const item = document.createElement("li");
    item.textContent = "Aucun signalement.";
    signalementsListe.appendChild(item);
  }

  const logementsPlein = nombreOccupants >= bien.capacity;
  boutonAssociation.disabled = Boolean(erreurAssociation) || logementsPlein;
  boutonAssociation.textContent = erreurAssociation
    ? "Association indisponible"
    : logementsPlein
      ? "Capacité maximale atteinte"
      : "Associer un locataire";
  mettreAJourStatistiquesBiens(bien, locataireIds);
}

// Réaffiche les statistiques générales quand aucun bien n'est sélectionné.
function mettreAJourAccueilStatistiques() {
  document.getElementById("ficheBienSelectionne").hidden = true;
  document.getElementById("infosBienSelectionne").hidden = true;
  document.querySelector(".resume-biens__liste").hidden = false;
  document.getElementById("resumeBiensCorps").classList.remove("resume-biens__corps--selection");
  document.getElementById("resumeBiensTitre").textContent = "État des biens";
  document.getElementById("resumeBiensSurtitre").textContent = "VOTRE PARC IMMOBILIER";
  mettreAJourStatistiquesBiens();
}

// Précharge les images pour éviter un délai lors du changement de résidence.
function preloadImages() {
  destinations.forEach((item) => {
    const img = new Image();
    img.src = item.image;
    img.onerror = () => {
      item.image = item.fallback;
    };
  });
}

// Met à jour le titre, le lieu et la description du bien choisi.
function mettreAJourTextes(dest, index) {
  regionText.textContent = dest.region;
  const titreSeparation = dest.title.indexOf(" ");
  if (titreSeparation === -1) {
    titleText.textContent = dest.title;
  } else {
    titleText.replaceChildren(
      document.createTextNode(dest.title.slice(0, titreSeparation)),
      document.createElement("br"),
      document.createTextNode(dest.title.slice(titreSeparation + 1))
    );
  }
  descText.textContent = dest.desc;
  slideCounter.textContent = String(index + 1).padStart(2, "0");
  topProgress.style.width = `${((index + 1) / destinations.length) * 100}%`;
  bookmarkBtn.classList.toggle("saved", savedIndexes.has(index));
  mettreAJourFicheBien(dest);
}

// Configure l'accueil et affiche les premières cartes du carrousel.
function afficherAccueil() {
  isLanding = true;
  currentIndex = 0;
  document.body.classList.add("fond-anime-actif", "landing-mode");
  regionText.textContent = "ESPACE DE GESTION IMMOBILIÈRE";
  titleText.textContent = "Gestion de résidence";
  descText.textContent = "Gérez votre parc immobilier et sélectionnez un bien pour consulter ses détails.";
  slideCounter.textContent = "";
  mettreAJourAccueilStatistiques();
  afficherCartes(currentIndex, false);
}

// Crée les cartes du carrousel. L'animation est utilisée lors d'un changement.
function afficherCartes(baseIndex, animateFlip = false) {
  // Garde la position des anciennes cartes pour animer leur déplacement.
  const oldRects = {};
  if (animateFlip) {
    cardsTrack.querySelectorAll(".dest-card").forEach((el) => {
      oldRects[el.dataset.idx] = el.getBoundingClientRect();
    });
  }

  cardsTrack.innerHTML = "";

  const firstOffset = isLanding ? 0 : 1;
  const cardCount = isLanding ? 3 : 4;
  for (let offset = firstOffset; offset < firstOffset + cardCount; offset++) {
    const idx = (baseIndex + offset) % destinations.length;
    const item = destinations[idx];

    const card = document.createElement("article");
    const imgEl = document.createElement("img");
    const overlay = document.createElement("div");
    const region = document.createElement("span");
    const title = document.createElement("h3");
    const status = document.createElement("span");
    const meta = document.createElement("p");
    const idsLocataires = obtenirLocatairesDuBien(item);
    const locataires = idsLocataires
      .map((id) => locatairesDisponibles.find((locataire) => locataire.id === id))
      .filter(Boolean);
    const estOccupe = locataires.length > 0;
    const statut = estOccupe
      ? (locataires.length >= item.capacity ? "Occupé" : "Partiellement occupé")
      : "Disponible";

    card.className = "dest-card";
    card.dataset.idx = String(idx);
    imgEl.src = item.image;
    imgEl.alt = item.title;
    overlay.className = "dest-card-overlay";
    region.className = "dest-card-region";
    region.textContent = item.region;
    title.className = "dest-card-title";
    title.textContent = item.title;
    overlay.append(region, title);
    if (isLanding) {
      status.className = `dest-card__statut ${estOccupe ? "dest-card__statut--occupe" : "dest-card__statut--disponible"}`;
      status.textContent = `${estOccupe ? "★" : "◌"} ${statut}`;
      meta.className = "dest-card-meta";
      const capacite = `${item.capacity} logement${item.capacity > 1 ? "s" : ""}`;
      const loyer = formaterLoyerMensuel(locataires);
      meta.textContent = `${capacite} · ${loyer}`;
      overlay.appendChild(meta);
      card.append(imgEl, status, overlay);
    } else {
      card.append(imgEl, overlay);
    }

    imgEl.addEventListener("error", () => {
      imgEl.src = item.fallback;
    });

    card.addEventListener("click", () => changerResidence(idx));
    cardsTrack.appendChild(card);
  }

  // Anime les cartes qui ont changé de place.
  if (animateFlip) {
    cardsTrack.querySelectorAll(".dest-card").forEach((el) => {
      const prevRect = oldRects[el.dataset.idx];
      const nextRect = el.getBoundingClientRect();

      if (prevRect) {
        const dx = prevRect.left - nextRect.left;
        const dy = prevRect.top - nextRect.top;
        el.style.transition = "none";
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;

        requestAnimationFrame(() => {
          el.style.transition = "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translate3d(0, 0, 0)";
        });
      } else {
        // Nouvelle carte qui entre à droite
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.transform = "translate3d(40px, 0, 0)";
        requestAnimationFrame(() => {
          el.style.transition = "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease";
          el.style.opacity = "1";
          el.style.transform = "translate3d(0, 0, 0)";
        });
      }
    });
  }
}

// Sélectionne une résidence et anime le passage vers sa photo.
function changerResidence(newIndex, instant = false) {
  const targetIndex = (newIndex + destinations.length) % destinations.length;
  if (targetIndex === currentIndex && !instant && !isLanding) return;
  if (isAnimating) return;

  const targetDest = destinations[targetIndex];

  if (instant) {
    isLanding = false;
    document.body.classList.remove("landing-mode", "fond-anime-actif");
    currentIndex = targetIndex;
    bgCurrent.src = targetDest.image;
    mettreAJourTextes(targetDest, currentIndex);
    afficherCartes(currentIndex, false);
    return;
  }

  isLanding = false;
  document.body.classList.remove("landing-mode");
  isAnimating = true;

  // Trouve la carte de départ de l'animation.
  const sourceCard = cardsTrack.querySelector(`.dest-card[data-idx="${targetIndex}"]`);
  const startRect = sourceCard ? sourceCard.getBoundingClientRect() : {
    left: window.innerWidth * 0.55,
    top: window.innerHeight * 0.35,
    width: 180,
    height: 250
  };

  // Masque brièvement le texte pendant le changement de résidence.
  infoPanel.classList.add("is-switching");

  // Place l'image animée au-dessus de la carte choisie.
  expandingCard.style.transition = "none";
  expandingCard.classList.remove("fullscreen");
  expandingCard.style.left = `${startRect.left}px`;
  expandingCard.style.top = `${startRect.top}px`;
  expandingCard.style.width = `${startRect.width}px`;
  expandingCard.style.height = `${startRect.height}px`;
  expandingCard.style.borderRadius = "14px";
  expandingImg.src = targetDest.image;

  // Prépare les prochaines cartes pendant l'animation.
  currentIndex = targetIndex;
  afficherCartes(currentIndex, true);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      expandingCard.classList.add("active");
      expandingCard.style.transition =
        "left 0.68s cubic-bezier(0.22, 1, 0.36, 1), " +
        "top 0.68s cubic-bezier(0.22, 1, 0.36, 1), " +
        "width 0.68s cubic-bezier(0.22, 1, 0.36, 1), " +
        "height 0.68s cubic-bezier(0.22, 1, 0.36, 1), " +
        "border-radius 0.68s cubic-bezier(0.22, 1, 0.36, 1), " +
        "opacity 0.25s ease";
      expandingCard.classList.add("fullscreen");

      // Change le titre au milieu de l'animation.
      setTimeout(() => {
        mettreAJourTextes(targetDest, currentIndex);
        infoPanel.classList.remove("is-switching");
      }, 240);

      // Termine l'animation et affiche la nouvelle image en fond.
      setTimeout(() => {
        bgCurrent.src = targetDest.image;
        document.body.classList.remove("fond-anime-actif");
        expandingCard.classList.remove("active");
        setTimeout(() => {
          expandingCard.style.transition = "none";
          expandingCard.classList.remove("fullscreen");
          isAnimating = false;
        }, 250);
      }, 720);
    });
  });
}

// Les flèches changent la résidence affichée.
nextBtn.addEventListener("click", () => changerResidence(currentIndex + 1));
prevBtn.addEventListener("click", () => changerResidence(currentIndex - 1));

bookmarkBtn.addEventListener("click", () => {
  if (savedIndexes.has(currentIndex)) {
    savedIndexes.delete(currentIndex);
  } else {
    savedIndexes.add(currentIndex);
  }
  bookmarkBtn.classList.toggle("saved", savedIndexes.has(currentIndex));
});

discoverBtn.addEventListener("click", () => {
  const current = destinations[currentIndex];
  document.getElementById("modalRegion").textContent = current.region;
  document.getElementById("modalTitle").textContent = current.title;
  document.getElementById("modalDesc").textContent = current.desc;
  document.getElementById("modalTip").textContent = current.tip;
  modal.classList.add("open");
});

voirResidenceALaUneBtn.addEventListener("click", () => changerResidence(3));

closeModal.addEventListener("click", () => modal.classList.remove("open"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("open");
});

ouvrirAjoutBienBtn.addEventListener("click", ouvrirModalAjoutBien);
fermerAjoutBienBtn.addEventListener("click", fermerModalAjoutBien);
annulerAjoutBienBtn.addEventListener("click", fermerModalAjoutBien);
ajoutBienModal.addEventListener("click", (e) => {
  if (e.target === ajoutBienModal) fermerModalAjoutBien();
});

document.getElementById("associerLocataireBtn").addEventListener("click", ouvrirModalAssociationLocataire);
fermerAssociationLocataireBtn.addEventListener("click", fermerModalAssociationLocataire);
annulerAssociationLocataireBtn.addEventListener("click", fermerModalAssociationLocataire);
associationLocataireModal.addEventListener("click", (e) => {
  if (e.target === associationLocataireModal) fermerModalAssociationLocataire();
});

// Vérifie puis sauvegarde l'association du locataire.
formAssociationLocataire.addEventListener("submit", (e) => {
  e.preventDefault();
  erreurAssociationLocataire.textContent = "";
  if (!bienPourAssociation || !selectAssociationLocataire.value) {
    erreurAssociationLocataire.textContent = "Sélectionnez un locataire.";
    return;
  }

  const locatairesActuels = obtenirLocatairesDuBien(bienPourAssociation);
  const locataireId = selectAssociationLocataire.value;
  if (
    locatairesActuels.length >= bienPourAssociation.capacity ||
    locatairesActuels.includes(locataireId)
  ) {
    erreurAssociationLocataire.textContent =
      "Ce locataire est déjà associé à ce bien ou la capacité maximale est atteinte.";
    return;
  }

  const associationsMisesAJour = obtenirAssociationsApresDeplacement(bienPourAssociation, locataireId);
  associationsMisesAJour[bienPourAssociation.propertyId] = [...locatairesActuels, locataireId];
  try {
    localStorage.setItem(cleAssociationsLocataires, JSON.stringify(associationsMisesAJour));
  } catch (error) {
    console.error("Impossible d'enregistrer l'association du locataire.", error);
    erreurAssociationLocataire.textContent =
      "L'association n'a pas pu être enregistrée. Vérifiez l'espace de stockage du navigateur.";
    return;
  }

  associationsLocataires = associationsMisesAJour;
  mettreAJourOccupantsRecents();
  const bienAssocie = bienPourAssociation;
  fermerModalAssociationLocataire();
  mettreAJourFicheBien(bienAssocie);
});

// La touche Échap ferme les fenêtres ouvertes.
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ajoutBienModal.classList.contains("open")) {
    fermerModalAjoutBien();
  }
  if (e.key === "Escape" && associationLocataireModal.classList.contains("open")) {
    fermerModalAssociationLocataire();
  }
});

// Vérifie puis sauvegarde le nouveau bien.
formAjoutBien.addEventListener("submit", (e) => {
  e.preventDefault();
  erreurAjoutBien.textContent = "";
  if (!formAjoutBien.reportValidity()) return;

  const donnees = new FormData(formAjoutBien);
  const bien = {
    id: `bien-ajoute-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: String(donnees.get("nom") || "").trim(),
    type: String(donnees.get("type") || "").trim(),
    commune: String(donnees.get("commune") || "").trim(),
    quartier: String(donnees.get("quartier") || "").trim(),
    capacity: Number(donnees.get("capacite")),
    address: String(donnees.get("adresse") || "").trim()
  };

  if (!bien.name || !bien.type || !bien.commune || !bien.quartier || !bien.address) {
    erreurAjoutBien.textContent = "Tous les champs sont obligatoires.";
    return;
  }
  if (!Number.isSafeInteger(bien.capacity) || bien.capacity < 1) {
    erreurAjoutBien.textContent = "La capacité doit être un nombre entier supérieur à zéro.";
    return;
  }

  const biensMisAJour = [...biensAjoutes, bien];
  try {
    localStorage.setItem(cleBiensAjoutes, JSON.stringify(biensMisAJour));
  } catch (error) {
    console.error("Impossible d'enregistrer le bien.", error);
    erreurAjoutBien.textContent = "L'enregistrement a échoué. Vérifiez l'espace de stockage du navigateur.";
    return;
  }

  biensAjoutes = biensMisAJour;
  destinations.push(creerDiapositiveBien(bien, biensAjoutes.length - 1));
  mettreAJourStatistiquesBiens();
  formAjoutBien.reset();
  fermerModalAjoutBien();
  changerResidence(destinations.length - 1, true);
});

// Le bouton de recherche amène directement au champ de recherche.
searchBtn.addEventListener("click", () => {
  searchBar.scrollIntoView({ behavior: "smooth", block: "center" });
  searchInput.focus();
});

// Cherche un bien à partir de son nom, de son quartier ou de sa commune.
function rechercherResidence() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return;

  const foundIndex = destinations.findIndex(
    (d) =>
      d.title.toLowerCase().includes(query) ||
      d.region.toLowerCase().includes(query)
  );

  if (foundIndex !== -1) {
    changerResidence(foundIndex);
    searchInput.value = "";
  } else {
    alert("Aucune destination trouvée pour : " + searchInput.value);
  }
}

searchGo.addEventListener("click", rechercherResidence);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") rechercherResidence();
});

// Prépare la page au premier affichage.
mettreAJourStatistiquesBiens();
mettreAJourOccupantsRecents();
preloadImages();
afficherAccueil();