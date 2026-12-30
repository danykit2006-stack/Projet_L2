// Gère le carrousel des résidences, leurs logements et leurs occupants.
var defaultDestinations = [];
// Lit les résidences enregistrées.
var savedDestinations = localStorage.getItem("residences");
var deletedResidenceIds = JSON.parse(localStorage.getItem("deleted_residences") || "[]");
var storedDestinations = function () {
  if (savedDestinations) {
    return JSON.parse(savedDestinations);
  } else {
    return [];
  }
}();
var destinations = function () {
  if (function () {
    var _source = storedDestinations,
      _result = false;
    for (var _index = 0; _index < _source.length; _index++) {
      var _item = _source[_index];
      var item = _item;
      var _callbackResult = function () {
        return typeof item.title === "string";
      }();
      if (_callbackResult) {
        _result = true;
        break;
      }
    }
    return _result;
  }()) {
    return storedDestinations;
  } else {
    var availableDefaults = [];
    for (var defaultIndex = 0; defaultIndex < defaultDestinations.length; defaultIndex += 1) {
      if (deletedResidenceIds.indexOf(String(defaultDestinations[defaultIndex].propertyId)) === -1) {
        availableDefaults.push(defaultDestinations[defaultIndex]);
      }
    }
    return availableDefaults;
  }
}();
// Retire les doublons et complète les anciennes fiches avec les valeurs de départ.
var destinationsUniq = [];
var destinationsIds = [];
for (var destinationIndex = 0; destinationIndex < destinations.length; destinationIndex += 1) {
  var destination = destinations[destinationIndex];
  if (!destination) continue;
  var destinationId = String(destination.propertyId || destination.title);
  if (destinationsIds.indexOf(destinationId) !== -1) continue;
  destinationsIds.push(destinationId);
  for (var defaultIndex = 0; defaultIndex < defaultDestinations.length; defaultIndex += 1) {
    var defaultDestination = defaultDestinations[defaultIndex];
    if (defaultDestination.propertyId !== destination.propertyId) continue;
    if (destination.residenceId === undefined) destination.residenceId = defaultDestination.residenceId;
    if (!destination.apartment) destination.apartment = defaultDestination.apartment;
    if (!destination.type) destination.type = defaultDestination.type;
    if (!destination.capacity) destination.capacity = defaultDestination.capacity;
    if (!destination.monthlyRent) destination.monthlyRent = defaultDestination.monthlyRent;
    if (!destination.rentDueDay) destination.rentDueDay = defaultDestination.rentDueDay;
    break;
  }
  destinationsUniq.push(destination);
}
destinations = destinationsUniq;
if (destinations.length > 0) localStorage.setItem("residences", JSON.stringify(destinations));
var cleAssociationsLocataires = "immogest_residence_affectations_v1";
var locatairesParDefaut = [];
var locatairesDisponibles = locatairesParDefaut;
var signalements = [];
// Ces données sont remplacées par celles du stockage local si elles existent.
var associationsLocataires = {};
var erreurAssociation = "";
var erreurDonneesResidence = "";

// Charge les locataires, les signalements et leurs associations.

var baseEnregistree = localStorage.getItem("immogest_v3_db");
if (baseEnregistree) {
  var base = JSON.parse(baseEnregistree);
  if (!base || !Array.isArray(base.tenants) || !Array.isArray(base.tickets)) {
    erreurDonneesResidence = "Certaines anciennes données de locataire sont invalides. Les résidences restent affichées.";
    base = {
      tenants: [],
      tickets: []
    };
  }
  locatairesDisponibles = function () {
    var _source53 = base.tenants,
      _result49 = [];
    for (var _index53 = 0; _index53 < _source53.length; _index53++) {
      var _item50 = _source53[_index53];
      var tenant = _item50;
      var _callbackResult49 = function () {
        if (!tenant) {
          erreurDonneesResidence = "Un ancien locataire sans identité valide a été ignoré. Les résidences restent affichées.";
          return null;
        }
        var nom = function () {
          if (typeof tenant.fullName === "string") {
            return tenant.fullName;
          } else {
            return function () {
              var _source54 = [tenant.firstName, tenant.middleName, tenant.lastName],
                _result50 = [];
              for (var _index54 = 0; _index54 < _source54.length; _index54++) {
                var _item51 = _source54[_index54];
                var _callbackResult50 = Boolean(_item51, _index54, _source54);
                if (_callbackResult50) _result50.push(_item51);
              }
              return _result50;
            }().join(" ");
          }
        }();
        if (tenant.id === undefined || tenant.id === null || !String(tenant.id).trim() || !nom.trim()) {
          erreurDonneesResidence = "Un ancien locataire sans identité valide a été ignoré. Les résidences restent affichées.";
          return null;
        }
        return {
          id: String(tenant.id),
          name: nom.trim(),
          status: tenant.status || "active",
          residenceId: function () {
            if (Number.isSafeInteger(tenant.residenceId)) {
              return tenant.residenceId;
            } else {
              return null;
            }
          }(),
          apartment: function () {
            if (typeof tenant.apartment === "string") {
              return tenant.apartment;
            } else {
              return "";
            }
          }(),
          rent: function () {
            if (Number.isFinite(tenant.rent) && tenant.rent >= 0) {
              return tenant.rent;
            } else {
              return null;
            }
          }(),
          currency: function () {
            if (typeof tenant.currency === "string" && tenant.currency.trim()) {
              return tenant.currency;
            } else {
              return null;
            }
          }(),
          familyMembers: function () {
            if (Number.isSafeInteger(tenant.occupants) && tenant.occupants >= 0) {
              return tenant.occupants;
            } else {
              return null;
            }
          }()
        };
      }();
      _result49.push(_callbackResult49);
    }
    var tenantsValides = [];
    for (var tenantIndex = 0; tenantIndex < _result49.length; tenantIndex += 1) {
      if (_result49[tenantIndex]) tenantsValides.push(_result49[tenantIndex]);
    }
    if (tenantsValides.length > 0) return tenantsValides;
    return locatairesParDefaut;
  }();
  signalements = function () {
    var _source55 = base.tickets,
      _result51 = [];
    for (var _index55 = 0; _index55 < _source55.length; _index55++) {
      var _item52 = _source55[_index55];
      var ticket = _item52;
      var _callbackResult51 = function () {
        if (!ticket) {
          erreurDonneesResidence = "Un ancien signalement invalide a été ignoré. Les résidences restent affichées.";
          return null;
        }
        var description = ticket.desc || ticket.description;
        if (ticket.tenantId === undefined || typeof description !== "string") {
          erreurDonneesResidence = "Un ancien signalement invalide a été ignoré. Les résidences restent affichées.";
          return null;
        }
        return {
          tenantId: String(ticket.tenantId),
          description,
          status: function () {
            if (typeof ticket.status === "string") {
              return ticket.status;
            } else {
              return "À traiter";
            }
          }()
        };
      }();
      _result51.push(_callbackResult51);
    }
    var signalementsValides = [];
    for (var signalementIndex = 0; signalementIndex < _result51.length; signalementIndex += 1) {
      if (_result51[signalementIndex]) signalementsValides.push(_result51[signalementIndex]);
    }
    return signalementsValides;
  }();
}

// Utilise la même liste de locataires que la page Locataire.
// Lit la liste des locataires partagée avec la page Locataire.
var savedLocataires = localStorage.getItem("tenants");
var locatairesAjoutes = function () {
  if (savedLocataires) {
    return JSON.parse(savedLocataires);
  } else {
    return locatairesParDefaut;
  }
}();
if (Array.isArray(locatairesAjoutes)) {
  (function () {
    var _source56 = locatairesAjoutes;
    for (var _index56 = 0; _index56 < _source56.length; _index56++) {
      var _item53 = _source56[_index56];
      var _index56 = _index56;
      var _source56 = _source56;
      (function () {
        var tenant = _item53;
        (function () {
          if (!tenant) {
            erreurDonneesResidence = "Un ancien locataire sans identité valide a été ignoré. Les résidences restent affichées.";
            return;
          }
          var tenantName = tenant.fullName || tenant.name;
          var id = tenant.id;
          if ((id === undefined || id === null || !String(id).trim()) &&
              typeof tenantName === "string") {
            for (var defaultTenantIndex = 0; defaultTenantIndex < locatairesParDefaut.length; defaultTenantIndex += 1) {
              if (locatairesParDefaut[defaultTenantIndex].name === tenantName.trim()) {
                id = locatairesParDefaut[defaultTenantIndex].id;
              }
            }
          }
          if (typeof tenantName !== "string" || !tenantName.trim() || id === undefined || id === null || !String(id).trim()) {
            erreurDonneesResidence = "Un ancien locataire sans identité valide a été ignoré. Les résidences restent affichées.";
            return;
          }
          id = String(id);
          if (!function () {
            var _source57 = locatairesDisponibles,
              _result53 = false;
            for (var _index57 = 0; _index57 < _source57.length; _index57++) {
              var _item54 = _source57[_index57];
              var existant = _item54;
              var _callbackResult53 = function () {
                return existant.id === id;
              }();
              if (_callbackResult53) {
                _result53 = true;
                break;
              }
            }
            return _result53;
          }()) {
            locatairesDisponibles.push({
              id,
              name: tenantName,
              status: tenant.status || "active",
              residenceId: null,
              apartment: "",
              rent: null,
              currency: null,
              familyMembers: null
            });
          }
          if (typeof tenant.incident === "string" && tenant.incident.trim() && !/^aucun signalement$/i.test(tenant.incident.trim()) && !function () {
            var _source58 = signalements,
              _result54 = false;
            for (var _index58 = 0; _index58 < _source58.length; _index58++) {
              var _item55 = _source58[_index58];
              var signalement = _item55;
              var _callbackResult54 = function () {
                return signalement.tenantId === id && signalement.description === tenant.incident;
              }();
              if (_callbackResult54) {
                _result54 = true;
                break;
              }
            }
            return _result54;
          }()) {
            signalements.push({
              tenantId: id,
              description: tenant.incident,
              status: "À traiter"
            });
          }
        })();
      })();
    }
  })();
}
var associationsEnregistrees = localStorage.getItem(cleAssociationsLocataires);
if (associationsEnregistrees) {
  var associations = JSON.parse(associationsEnregistrees);
  if (!associations || Array.isArray(associations) || typeof associations !== "object") {
    erreurDonneesResidence = "Certaines anciennes associations de locataires sont invalides et ont été ignorées.";
    associations = {};
  }
  var associationKeys = [];
  for (var savedKey in associations) {
    if (Object.prototype.hasOwnProperty.call(associations, savedKey)) associationKeys.push(savedKey);
  }
  for (var associationIndex = 0; associationIndex < associationKeys.length; associationIndex += 1) {
    var propertyId = associationKeys[associationIndex];
    var tenantIds = associations[propertyId];
    if (!Array.isArray(tenantIds)) {
      erreurDonneesResidence = "Certaines anciennes associations de locataires sont invalides et ont été ignorées.";
      continue;
    }
    var tenantIdsValides = [];
    for (var tenantIdIndex = 0; tenantIdIndex < tenantIds.length; tenantIdIndex += 1) {
      var id = tenantIds[tenantIdIndex];
      var tenantExists = false;
      if (typeof id === "string") {
        for (var tenantLookupIndex = 0; tenantLookupIndex < locatairesDisponibles.length; tenantLookupIndex += 1) {
          if (locatairesDisponibles[tenantLookupIndex].id === id) tenantExists = true;
        }
      }
      if (!tenantExists) {
        erreurDonneesResidence = "Certaines anciennes associations de locataires sont invalides et ont été ignorées.";
      } else {
        tenantIdsValides.push(id);
      }
    }
    associationsLocataires[propertyId] = tenantIdsValides;
  }
}

// Charge les biens ajoutés et les prépare pour le carrousel.
var cleBiensAjoutes = "biens";
var imagesMaison = [
  "images/maison/VillaAvecPiscine.webp",
  "images/maison/maisonSpacieuse.jpg",
  "images/maison/PenthouseLuxe.avif",
  "images/maison/villa-house-model-key-drawing-retro-desktop-real-estate-sale-concept.jpg",
  "images/maison/fragment-of-the-building-s-facade-with-windows-and-balconies-modern-apartment-buildings-on-a-sunny-day-facade-of-a-modern-residential-building-black-and-white-photo.jpeg",
  "images/maison/vecteezy_hand-held-key-chain-image-the-back-has-a-sample-house_18789876.jpg",
  "images/maison/vecteezy_a-modern-house-with-white-walls-has-a-staircase-in-a_28217477.jpg",
  "images/maison/Copilot_20260326_030548.png",
  "images/maison/Gemini_Generated_Image_b80mi2b80mi2b80m.png",
  "images/maison/Copilot_20260611_233426.png",
  "images/maison/studioCosy.webp",
  "images/maison/maisonElegante.jpg",
  "images/maison/chaletCosy.avif"
];
var imagesMaisonUtilisees = [];
var imageBienDefaut = destinations[0] || {
  image: "images/maison/maisonElegante.jpg",
  fallback: "images/maison/maisonSpacieuse.jpg"
};
var biensAjoutes = [];
var erreurChargementBiens = "";

function normaliserCheminImage(image) {
  return String(image || "").replace(/^\.\//, "");
}
function reserverImageMaison(image) {
  var imageNormalisee = normaliserCheminImage(image);
  if (imagesMaison.indexOf(imageNormalisee) !== -1 &&
      imagesMaisonUtilisees.indexOf(imageNormalisee) === -1) {
    imagesMaisonUtilisees.push(imageNormalisee);
  }
}
function choisirImageMaison() {
  for (var imageIndex = 0; imageIndex < imagesMaison.length; imageIndex += 1) {
    if (imagesMaisonUtilisees.indexOf(imagesMaison[imageIndex]) === -1) {
      imagesMaisonUtilisees.push(imagesMaison[imageIndex]);
      return imagesMaison[imageIndex];
    }
  }
  return "";
}

// Vérifie qu'un bien sauvegardé contient les informations nécessaires.
function estBienEnregistre(bien) {
  return bien && (bien.id === undefined || typeof bien.id === "string") && typeof bien.name === "string" && typeof bien.type === "string" && typeof bien.commune === "string" && typeof bien.quartier === "string" && Number.isSafeInteger(bien.capacity) && bien.capacity > 0 && typeof bien.address === "string" && (bien.monthlyRent === undefined || Number.isFinite(bien.monthlyRent) && bien.monthlyRent > 0) && (bien.chambres === undefined || bien.chambres === null || Number.isSafeInteger(bien.chambres) && bien.chambres >= 0) && (bien.pieces === undefined || bien.pieces === null || Number.isSafeInteger(bien.pieces) && bien.pieces >= 0);
}

// Convertit un bien ajouté en élément que le carrousel peut afficher.
function creerDiapositiveBien(bien, index) {
  var housingLabel = "logement";
  var propertyId = "bien-ajoute-" + index;
  var chambres = null;
  var pieces = null;
  if (bien.capacity > 1) housingLabel = "logements";
  if (typeof bien.id === "string") propertyId = bien.id;
  if (Number.isSafeInteger(bien.chambres)) chambres = bien.chambres;
  if (Number.isSafeInteger(bien.pieces)) pieces = bien.pieces;
  return {
    region: bien.commune + " · " + bien.quartier,
    title: bien.name,
    desc: bien.type + " de " + bien.capacity + " " + housingLabel + " à " + bien.quartier + ", " + bien.commune + ".",
    tip: "Adresse complète : " + bien.address,
    propertyId: propertyId,
    residenceId: null,
    apartment: "",
    type: bien.type,
    address: bien.address,
    chambres: chambres,
    pieces: pieces,
    capacity: bien.capacity,
    monthlyRent: bien.monthlyRent,
    rentDueDay: bien.rentDueDay || 5,
    currency: bien.currency || "USD",
    image: bien.image || imageBienDefaut.image,
    fallback: bien.fallback || imageBienDefaut.fallback
  };
}
// Lit les biens ajoutés depuis le tableau de bord.
var savedBiens = localStorage.getItem(cleBiensAjoutes);
var biensEnregistres = function () {
  if (savedBiens) {
    return JSON.parse(savedBiens);
  } else {
    return [];
  }
}();
if (!Array.isArray(biensEnregistres)) {
  erreurChargementBiens = "Le format des biens enregistrés est invalide.";
  biensEnregistres = [];
}
if (biensEnregistres.length > 0) {
  for (var bienIndex = 0; bienIndex < biensEnregistres.length; bienIndex += 1) {
    if (estBienEnregistre(biensEnregistres[bienIndex])) {
      biensAjoutes.push(biensEnregistres[bienIndex]);
    } else {
      erreurChargementBiens = "Un bien enregistré avec des données invalides a été ignoré.";
    }
  }
  for (var destinationIndex = 0; destinationIndex < destinations.length; destinationIndex += 1) {
    var isAddedProperty = false;
    for (var addedIndex = 0; addedIndex < biensAjoutes.length; addedIndex += 1) {
      var addedId = typeof biensAjoutes[addedIndex].id === "string" ?
        biensAjoutes[addedIndex].id : "bien-ajoute-" + addedIndex;
      if (String(destinations[destinationIndex].propertyId) === String(addedId)) isAddedProperty = true;
    }
    if (!isAddedProperty) reserverImageMaison(destinations[destinationIndex].image);
  }
  var biensImagesModifies = false;
  var destinationsImagesModifiees = false;
  for (var addedIndex = 0; addedIndex < biensAjoutes.length; addedIndex += 1) {
    var bienEnregistre = biensAjoutes[addedIndex];
    var imageEnregistree = normaliserCheminImage(bienEnregistre.image);
    if (imagesMaison.indexOf(imageEnregistree) !== -1 &&
        imagesMaisonUtilisees.indexOf(imageEnregistree) === -1) {
      if (bienEnregistre.image !== imageEnregistree) biensImagesModifies = true;
      bienEnregistre.image = imageEnregistree;
      reserverImageMaison(imageEnregistree);
    } else {
      var nouvelleImage = choisirImageMaison();
      if (nouvelleImage) bienEnregistre.image = nouvelleImage;
      if (nouvelleImage !== imageEnregistree) biensImagesModifies = true;
    }
    if (!bienEnregistre.fallback || normaliserCheminImage(bienEnregistre.fallback) === bienEnregistre.image) {
      bienEnregistre.fallback = imageBienDefaut.fallback || imagesMaison[1];
      if (!bienEnregistre.fallback || normaliserCheminImage(bienEnregistre.fallback) === bienEnregistre.image) {
        bienEnregistre.fallback = imagesMaison[0];
        if (bienEnregistre.fallback === bienEnregistre.image) bienEnregistre.fallback = imagesMaison[1];
      }
      biensImagesModifies = true;
    }
    var destinationExistante = false;
    var bienPropertyId = typeof bienEnregistre.id === "string" ?
      bienEnregistre.id : "bien-ajoute-" + addedIndex;
    for (var destinationIndex = 0; destinationIndex < destinations.length; destinationIndex += 1) {
      if (String(destinations[destinationIndex].propertyId) !== String(bienPropertyId)) continue;
      destinationExistante = true;
      if (destinations[destinationIndex].image !== bienEnregistre.image ||
          destinations[destinationIndex].fallback !== bienEnregistre.fallback) {
        destinations[destinationIndex].image = bienEnregistre.image;
        destinations[destinationIndex].fallback = bienEnregistre.fallback;
        destinationsImagesModifiees = true;
      }
    }
    if (!destinationExistante) {
      destinations.push(creerDiapositiveBien(bienEnregistre, addedIndex));
      destinationsImagesModifiees = true;
    }
  }
  if (biensImagesModifies) localStorage.setItem(cleBiensAjoutes, JSON.stringify(biensAjoutes));
  if (destinationsImagesModifiees) localStorage.setItem("residences", JSON.stringify(destinations));
} else {
  for (var destinationIndex = 0; destinationIndex < destinations.length; destinationIndex += 1) {
    reserverImageMaison(destinations[destinationIndex].image);
  }
}

// État actuel du carrousel.
var currentIndex = 0;
var isAnimating = false;
var isLanding = true;
var savedIndexes = [];

// Récupère les éléments HTML utilisés par les fonctions ci-dessous.
var bgCurrent = document.getElementById("bgCurrent");
var expandingCard = document.getElementById("expandingCard");
var expandingImg = document.getElementById("expandingImg");
var infoPanel = document.getElementById("infoPanel");
var regionText = document.getElementById("regionText");
var titleText = document.getElementById("titleText");
var descText = document.getElementById("descText");
var cardsTrack = document.getElementById("cardsTrack");
var slideCounter = document.getElementById("slideCounter");
var topProgress = document.getElementById("topProgress");
var bookmarkBtn = document.getElementById("bookmarkBtn");
var prevBtn = document.getElementById("prevBtn");
var nextBtn = document.getElementById("nextBtn");
var discoverBtn = document.getElementById("discoverBtn");
var residenceViewDialog = document.getElementById("residenceViewDialog");
var residenceViewEyebrow = document.getElementById("residenceViewEyebrow");
var residenceViewTitle = document.getElementById("residenceViewTitle");
var residenceViewContent = document.getElementById("residenceViewContent");
var closeResidenceViewBtn = document.getElementById("closeResidenceView");
var residenceViewFocus = null;
var searchBtn = document.getElementById("searchBtn");
var searchBar = document.getElementById("searchBar");
var searchInput = document.getElementById("searchInput");
var searchGo = document.getElementById("searchGo");
var ouvrirAjoutBienBtn = document.getElementById("ouvrirAjoutBien");
var ajoutBienModal = document.getElementById("ajoutBienModal");
var fermerAjoutBienBtn = document.getElementById("fermerAjoutBien");
var annulerAjoutBienBtn = document.getElementById("annulerAjoutBien");
var formAjoutBien = document.getElementById("formAjoutBien");
var erreurAjoutBien = document.getElementById("erreurAjoutBien");
var erreurDonneesResidenceElement = document.getElementById("erreurDonneesResidence");
var enregistrerAjoutBienBtn = formAjoutBien.querySelector('button[type="submit"]');
var fermetureAjoutBienTimer = null;
var editingPropertyId = null;
var associationLocataireModal = document.getElementById("associationLocataireModal");
var fermerAssociationLocataireBtn = document.getElementById("fermerAssociationLocataire");
var annulerAssociationLocataireBtn = document.getElementById("annulerAssociationLocataire");
var formAssociationLocataire = document.getElementById("formAssociationLocataire");
var selectAssociationLocataire = document.getElementById("selectAssociationLocataire");
var associationLocataireIntro = document.getElementById("associationLocataireIntro");
var erreurAssociationLocataire = document.getElementById("erreurAssociationLocataire");
var validerAssociationLocataireBtn = document.getElementById("validerAssociationLocataire");
var voirResidenceALaUneBtn = document.getElementById("voirResidenceALaUne");
var fermetureAssociationLocataireTimer = null;
// Bien choisi dans la fenêtre d'association.
var bienPourAssociation = null;

if (!erreurDonneesResidence && erreurChargementBiens) {
  erreurDonneesResidence = erreurChargementBiens;
}
if (erreurDonneesResidence) {
  erreurDonneesResidenceElement.textContent = erreurDonneesResidence;
  erreurDonneesResidenceElement.hidden = false;
}

// Ouvre la fenêtre permettant d'ajouter un bien.
function ouvrirModalAjoutBien() {
  if (fermetureAjoutBienTimer) {
    clearTimeout(fermetureAjoutBienTimer);
    fermetureAjoutBienTimer = null;
  }
  erreurAjoutBien.textContent = erreurChargementBiens;
  enregistrerAjoutBienBtn.disabled = Boolean(erreurChargementBiens);
  if (!editingPropertyId) {
    formAjoutBien.reset();
    document.getElementById("titreAjoutBien").textContent = "Ajouter un bien";
    formAjoutBien.querySelector('button[type="submit"]').textContent = "Enregistrer le bien";
  }
  ajoutBienModal.classList.remove("is-closing");
  ajoutBienModal.classList.add("open");
  ajoutBienModal.setAttribute("aria-hidden", "false");
  formAjoutBien.elements.namedItem("nom").focus();
}
// Réutilise le formulaire d'ajout en le remplissant avec le bien choisi.
function ouvrirModalEditionBien(index) {
  var bien = destinations[index];
  if (!bien) return;
  editingPropertyId = String(bien.propertyId);
  ouvrirModalAjoutBien();
  var regionParts = String(bien.region || "").split("·");
  formAjoutBien.elements.namedItem("nom").value = bien.title;
  formAjoutBien.elements.namedItem("type").value = bien.type || "Autre";
  formAjoutBien.elements.namedItem("commune").value = (regionParts[0] || "").trim();
  formAjoutBien.elements.namedItem("quartier").value = (regionParts[1] || regionParts[0] || "").trim();
  formAjoutBien.elements.namedItem("capacite").value = bien.capacity || 1;
  formAjoutBien.elements.namedItem("loyerMensuel").value = bien.monthlyRent || "";
  formAjoutBien.elements.namedItem("rentDueDay").value = bien.rentDueDay || 5;
  formAjoutBien.elements.namedItem("chambres").value = bien.chambres === null ? "" : (bien.chambres || "");
  formAjoutBien.elements.namedItem("pieces").value = bien.pieces === null ? "" : (bien.pieces || "");
  formAjoutBien.elements.namedItem("adresse").value = bien.address || "";
  document.getElementById("titreAjoutBien").textContent = "Modifier le bien";
  formAjoutBien.querySelector('button[type="submit"]').textContent = "Enregistrer les modifications";
}
function fermerModalAjoutBien() {
  if (!ajoutBienModal.classList.contains("open") || ajoutBienModal.classList.contains("is-closing")) return;
  editingPropertyId = null;
  ajoutBienModal.classList.add("is-closing");
  ajoutBienModal.setAttribute("aria-hidden", "true");
  var dureeAnimation = function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return 0;
    } else {
      return 500;
    }
  }();
  fermetureAjoutBienTimer = setTimeout(function () {
    ajoutBienModal.classList.remove("open", "is-closing");
    fermetureAjoutBienTimer = null;
    ouvrirAjoutBienBtn.focus();
  }, dureeAnimation);
}

// Prépare la liste des locataires qui peuvent être associés au bien sélectionné.
function ouvrirModalAssociationLocataire() {
  if (fermetureAssociationLocataireTimer) {
    clearTimeout(fermetureAssociationLocataireTimer);
    fermetureAssociationLocataireTimer = null;
  }
  bienPourAssociation = destinations[currentIndex];
  var locatairesActuels = obtenirLocatairesDuBien(bienPourAssociation);
  var locatairesEligibles = function () {
    var _source2 = locatairesDisponibles,
      _result2 = [];
    for (var _index2 = 0; _index2 < _source2.length; _index2++) {
      var _item2 = _source2[_index2];
      var locataire = _item2;
      var _callbackResult2 = function () {
        return locatairesActuels.indexOf(locataire.id) === -1;
      }();
      if (_callbackResult2) _result2.push(_item2);
    }
    return _result2;
  }();
  var optionVide = document.createElement("option");
  optionVide.value = "";
  optionVide.textContent = "Sélectionner un locataire";
  selectAssociationLocataire.replaceChildren(optionVide);
  (function () {
    var _source3 = locatairesEligibles;
    for (var _index3 = 0; _index3 < _source3.length; _index3++) {
      var _item3 = _source3[_index3];
      var _index3 = _index3;
      var _source3 = _source3;
      (function () {
        var locataire = _item3;
        (function () {
          var option = document.createElement("option");
          option.value = locataire.id;
          option.textContent = locataire.name;
          selectAssociationLocataire.appendChild(option);
        })();
      })();
    }
  })();
  associationLocataireIntro.textContent = "Choisissez un locataire à associer à " + bienPourAssociation.title + ". Un locataire déjà associé à un autre bien sera déplacé.";
  erreurAssociationLocataire.textContent = erreurAssociation || function () {
    if (locatairesEligibles.length) {
      return "";
    } else {
      return "Aucun locataire disponible à associer. Ajoutez-en depuis la page de gestion des locataires.";
    }
  }();
  validerAssociationLocataireBtn.disabled = Boolean(erreurAssociation) || !locatairesEligibles.length;
  associationLocataireModal.classList.remove("is-closing");
  associationLocataireModal.classList.add("open");
  associationLocataireModal.setAttribute("aria-hidden", "false");
  selectAssociationLocataire.focus();
}
function fermerModalAssociationLocataire() {
  if (!associationLocataireModal.classList.contains("open") || associationLocataireModal.classList.contains("is-closing")) return;
  associationLocataireModal.classList.add("is-closing");
  associationLocataireModal.setAttribute("aria-hidden", "true");
  var dureeAnimation = function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return 0;
    } else {
      return 500;
    }
  }();
  fermetureAssociationLocataireTimer = setTimeout(function () {
    associationLocataireModal.classList.remove("open", "is-closing");
    fermetureAssociationLocataireTimer = null;
    bienPourAssociation = null;
    document.getElementById("associerLocataireBtn").focus();
  }, dureeAnimation);
}

// Compare les noms d'appartement même s'ils sont écrits différemment.
function normaliserAppartement(appartement) {
  return String(appartement || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^(appartement|appt|apt)\s*/, "").trim();
}

// Retourne les locataires déjà liés à un logement ou à une résidence.
function obtenirLocatairesDuBien(bien) {
  var ids = [];
  function ajouterLocataireActif(id) {
    var tenantId = String(id);
    var isActive = false;
    for (var tenantIndex = 0; tenantIndex < locatairesDisponibles.length; tenantIndex += 1) {
      if (String(locatairesDisponibles[tenantIndex].id) === tenantId &&
          locatairesDisponibles[tenantIndex].status !== "inactive") isActive = true;
    }
    if (isActive && ids.indexOf(tenantId) === -1) ids.push(tenantId);
  }
  var savedIds = associationsLocataires[bien.propertyId];
  if (Array.isArray(savedIds)) {
    for (var savedIndex = 0; savedIndex < savedIds.length; savedIndex += 1) {
      ajouterLocataireActif(savedIds[savedIndex]);
    }
  }
  if (!Number.isSafeInteger(bien.residenceId)) return ids;
  for (var i = 0; i < locatairesDisponibles.length; i += 1) {
    var locataire = locatairesDisponibles[i];
    if (locataire.status === "inactive") continue;
    if (locataire.residenceId !== bien.residenceId) continue;
    if (bien.apartment && normaliserAppartement(locataire.apartment) !== normaliserAppartement(bien.apartment)) continue;
    ajouterLocataireActif(locataire.id);
  }
  if (!bien.apartment) {
    for (var propertyIndex = 0; propertyIndex < destinations.length; propertyIndex += 1) {
      var childProperty = destinations[propertyIndex];
      if (childProperty.residenceId !== bien.residenceId || !childProperty.apartment) continue;
      var childIds = associationsLocataires[childProperty.propertyId];
      if (!Array.isArray(childIds)) continue;
      for (var childIndex = 0; childIndex < childIds.length; childIndex += 1) {
        ajouterLocataireActif(childIds[childIndex]);
      }
    }
  }
  return ids;
}

// Affiche les personnes actuellement associées aux biens.
function mettreAJourOccupantsRecents() {
  var idsOccupants = [];

  // Ajoute chaque locataire une seule fois, même s'il apparaît sur plusieurs fiches.
  var _source6 = destinations;
  for (var _index6 = 0; _index6 < _source6.length; _index6++) {
    var bien = _source6[_index6];
    var idsDuBien = obtenirLocatairesDuBien(bien);
    var _source10 = idsDuBien;
    for (var _index10 = 0; _index10 < _source10.length; _index10++) {
      var id = _source10[_index10];
      if (idsOccupants.indexOf(id) === -1) {
        idsOccupants.push(id);
      }
    }
  }
  var locatairesActuels = [];
  var _source7 = idsOccupants;
  for (var _index7 = 0; _index7 < _source7.length; _index7++) {
    var id = _source7[_index7];
    var _locataire = function () {
      var _source11 = locatairesDisponibles,
        _result0 = undefined;
      for (var _index11 = 0; _index11 < _source11.length; _index11++) {
        var _item0 = _source11[_index11];
        var personne = _item0;
        var _callbackResult0 = function () {
          return personne.id === id;
        }();
        if (_callbackResult0) {
          _result0 = _item0;
          break;
        }
      }
      return _result0;
    }();
    if (_locataire) {
      locatairesActuels.push(_locataire);
    }
  }
  var residenceALaUne = destinations[0] || null;
  var boutonResidenceALaUne = document.getElementById("voirResidenceALaUne");
  boutonResidenceALaUne.disabled = !residenceALaUne;
  if (residenceALaUne) {
    var nombreOccupes = Math.min(obtenirLocatairesDuBien(residenceALaUne).length, Number(residenceALaUne.capacity || 0));
    var titreResidenceALaUne = document.querySelector(".residence-a-la-une__titre");
    var lieuResidenceALaUne = document.querySelector(".residence-a-la-une__lieu");
    var capaciteResidenceALaUne = document.getElementById("residenceALaUneCapacite");
    var typeResidenceALaUne = document.getElementById("residenceALaUneType");
    titreResidenceALaUne.textContent = residenceALaUne.title;
    lieuResidenceALaUne.textContent = residenceALaUne.region || "Résidence enregistrée";
    typeResidenceALaUne.textContent = residenceALaUne.type || "Bien immobilier";
    capaciteResidenceALaUne.textContent = Number(residenceALaUne.capacity || 0) + " logement";
    if (Number(residenceALaUne.capacity || 0) !== 1) capaciteResidenceALaUne.textContent += "s";
    document.getElementById("residenceALaUneOccupation").textContent =
      "⌂ " + nombreOccupes + " / " + Number(residenceALaUne.capacity || 0) + " logements occupés";
  }
  var listeOccupants = document.getElementById("occupantsRecents");
  listeOccupants.replaceChildren();
  (function () {
    var maximumAffiche = Math.min(locatairesActuels.length, 5);
    for (var _index9 = 0; _index9 < maximumAffiche; _index9++) {
      var _item7 = locatairesActuels[_index9];
      var _index9 = _index9;
      var _source9 = _source9;
      (function () {
        var locataire = _item7;
        (function () {
          var avatar = document.createElement("span");
          var parts = locataire.name.split(/\s+/);
          var initiales = "";
          var partCount = 0;
          for (var partIndex = 0; partIndex < parts.length && partCount < 2; partIndex += 1) {
            if (parts[partIndex]) {
              initiales += parts[partIndex].charAt(0);
              partCount += 1;
            }
          }
          initiales = initiales.toLocaleUpperCase("fr");
          avatar.className = "occupant-avatar";
          avatar.textContent = initiales;
          avatar.title = locataire.name;
          avatar.setAttribute("aria-label", locataire.name);
          listeOccupants.appendChild(avatar);
        })();
      })();
    }
  })();
  document.getElementById("nombreOccupantsRecents").textContent = String(locatairesActuels.length);
  var associationLabel = "Aucun locataire actuellement associé";
  if (locatairesActuels.length) {
    var plural = "";
    if (locatairesActuels.length > 1) plural = "s";
    associationLabel = locatairesActuels.length + " locataire" + plural + " actuellement associé" + plural;
  }
  listeOccupants.setAttribute("aria-label", associationLabel);
}
function sontBienParentEtLogement(bien, autreBien) {
  return Number.isSafeInteger(bien.residenceId) && autreBien.residenceId === bien.residenceId && Boolean(autreBien.apartment) !== Boolean(bien.apartment);
}

// Prépare les associations si un locataire est déplacé vers un autre logement.
function obtenirAssociationsApresDeplacement(bien, locataireId) {
  var associationsMisesAJour = {};
  for (var propertyKey in associationsLocataires) {
    if (Object.prototype.hasOwnProperty.call(associationsLocataires, propertyKey)) {
      associationsMisesAJour[propertyKey] = associationsLocataires[propertyKey];
    }
  }
  (function () {
    var _source12 = destinations;
    for (var _index12 = 0; _index12 < _source12.length; _index12++) {
      var _item1 = _source12[_index12];
      var _index12 = _index12;
      var _source12 = _source12;
      (function () {
        var autreBien = _item1;
        (function () {
          if (autreBien.propertyId === bien.propertyId) return;
          if (sontBienParentEtLogement(bien, autreBien)) return;
          var locatairesAutreBien = obtenirLocatairesDuBien(autreBien);
          if (locatairesAutreBien.indexOf(locataireId) !== -1) {
            var occupantsRestants = [];
            for (var occupantIndex = 0; occupantIndex < locatairesAutreBien.length; occupantIndex += 1) {
              if (locatairesAutreBien[occupantIndex] !== locataireId) occupantsRestants.push(locatairesAutreBien[occupantIndex]);
            }
            associationsMisesAJour[autreBien.propertyId] = occupantsRestants;
          }
        })();
      })();
    }
  })();
  return associationsMisesAJour;
}

// Met à jour le logement dans le dossier du locataire après son déplacement.
function mettreAJourAffectationLocataire(locataireId, bien) {
  var linkedTenantsText = localStorage.getItem("tenants");
  var linkedTenants = [];
  if (linkedTenantsText) linkedTenants = JSON.parse(linkedTenantsText);
  for (var tenantIndex = 0; tenantIndex < linkedTenants.length; tenantIndex += 1) {
    var tenant = linkedTenants[tenantIndex];
    if (String(tenant.id) !== String(locataireId)) continue;
    tenant.residencePropertyId = bien.propertyId;
    tenant.residenceOpen = bien.title;
    tenant.residenceClosed = bien.title + " • " +
      Number(tenant.rent || bien.monthlyRent || 0) + " USD /mois";
    tenant.residenceId = bien.residenceId || null;
    tenant.apartment = bien.apartment || "";
  }
  if (linkedTenantsText) localStorage.setItem("tenants", JSON.stringify(linkedTenants));

  for (var availableIndex = 0; availableIndex < locatairesDisponibles.length; availableIndex += 1) {
    if (String(locatairesDisponibles[availableIndex].id) !== String(locataireId)) continue;
    locatairesDisponibles[availableIndex].residenceId = bien.residenceId || null;
    locatairesDisponibles[availableIndex].apartment = bien.apartment || "";
  }

  var oldBaseText = localStorage.getItem("immogest_v3_db");
  if (oldBaseText) {
    var oldBase = JSON.parse(oldBaseText);
    if (oldBase && Array.isArray(oldBase.tenants)) {
      for (var baseIndex = 0; baseIndex < oldBase.tenants.length; baseIndex += 1) {
        var baseTenant = oldBase.tenants[baseIndex];
        if (String(baseTenant.id) !== String(locataireId)) continue;
        baseTenant.residencePropertyId = bien.propertyId;
        baseTenant.residenceOpen = bien.title;
        baseTenant.residenceClosed = bien.title + " • " +
          Number(baseTenant.rent || bien.monthlyRent || 0) + " USD /mois";
        baseTenant.residenceId = bien.residenceId || null;
        baseTenant.apartment = bien.apartment || "";
      }
      localStorage.setItem("immogest_v3_db", JSON.stringify(oldBase));
    }
  }
}

// Calcule le nombre de logements sans recompter les appartements et leur immeuble.
function getPortfolioUnitTotals() {
  var groups = [];
  var total = 0;
  var occupied = 0;

  for (var i = 0; i < destinations.length; i += 1) {
    var property = destinations[i];
    if (Number.isSafeInteger(property.residenceId)) {
      var group = null;
      for (var groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
        if (groups[groupIndex].residenceId === property.residenceId) group = groups[groupIndex];
      }
      if (!group) {
        group = {
          residenceId: property.residenceId,
          capacity: 0,
          parent: null,
          apartments: []
        };
        groups.push(group);
      }
      if (property.apartment) {
        group.apartments.push(property);
        if (!group.parent) group.capacity += property.capacity;
      }
      else if (!group.parent || property.capacity > group.capacity) {
        group.parent = property;
        group.capacity = property.capacity;
      }
    } else {
      total += property.capacity;
      occupied += Math.min(obtenirLocatairesDuBien(property).length, property.capacity);
    }
  }

  for (var groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
    var residenceGroup = groups[groupIndex];
    var occupants = [];
    if (residenceGroup.parent) {
      total += residenceGroup.capacity;
    } else {
      for (var apartmentIndex = 0; apartmentIndex < residenceGroup.apartments.length; apartmentIndex += 1) {
        total += residenceGroup.apartments[apartmentIndex].capacity;
      }
    }

    for (var apartmentIndex = 0; apartmentIndex < residenceGroup.apartments.length; apartmentIndex += 1) {
      var apartmentOccupants = obtenirLocatairesDuBien(residenceGroup.apartments[apartmentIndex]);
      for (var occupantIndex = 0; occupantIndex < apartmentOccupants.length; occupantIndex += 1) {
        if (occupants.indexOf(apartmentOccupants[occupantIndex]) === -1) {
          occupants.push(apartmentOccupants[occupantIndex]);
        }
      }
    }
    if (residenceGroup.parent) {
      var parentOccupants = obtenirLocatairesDuBien(residenceGroup.parent);
      for (var parentOccupantIndex = 0; parentOccupantIndex < parentOccupants.length; parentOccupantIndex += 1) {
        if (occupants.indexOf(parentOccupants[parentOccupantIndex]) === -1) {
          occupants.push(parentOccupants[parentOccupantIndex]);
        }
      }
    }
    occupied += Math.min(occupants.length, residenceGroup.capacity);
  }

  return { total: total, occupied: occupied };
}

// Met à jour les chiffres et les cercles du panneau de statistiques.
function mettreAJourStatistiquesBiens(bienSelectionne, idsLocataires) {
  if (!bienSelectionne) bienSelectionne = null;
  if (!idsLocataires) idsLocataires = [];
  var portfolio = getPortfolioUnitTotals();
  var biensOccupes = Math.min(idsLocataires.length, portfolio.total);
  var totalBiens = portfolio.total;
  if (bienSelectionne) {
    biensOccupes = Math.min(idsLocataires.length, bienSelectionne.capacity);
    totalBiens = bienSelectionne.capacity;
  }
  if (!bienSelectionne) biensOccupes = portfolio.occupied;
  var biensDisponibles = Math.max(0, totalBiens - biensOccupes);
  var pourcentageOccupes = 0;
  var pourcentageDisponibles = 0;
  if (totalBiens > 0) {
    pourcentageOccupes = Math.round(biensOccupes / totalBiens * 100);
    pourcentageDisponibles = Math.round(biensDisponibles / totalBiens * 100);
  }
  var statistiques = [{
    type: "occupe",
    nombre: biensOccupes,
    pourcentage: pourcentageOccupes,
    libelle: "occupés"
  }, {
    type: "disponible",
    nombre: biensDisponibles,
    pourcentage: pourcentageDisponibles,
    libelle: "disponibles"
  }, {
    type: "total",
    nombre: totalBiens,
    pourcentage: totalBiens > 0 ? 100 : 0,
    libelle: "au total"
  }];
  (function () {
    var _source14 = statistiques;
    for (var _index14 = 0; _index14 < _source14.length; _index14++) {
      var _item11 = _source14[_index14];
      var _index14 = _index14;
      var _source14 = _source14;
      (function () {
        var statistique = _item11;
        (function () {
          var carteStatistique = document.querySelector('[data-bien-stat="' + statistique.type + '"]');
          var anneau = carteStatistique.querySelector(".resume-biens__progression");
          var chiffre = carteStatistique.querySelector(".resume-biens__chiffre");
          var unite = "logement";
          var unitePluriel = function () {
            if (statistique.nombre === 1) {
              return unite;
            } else {
              return unite + "s";
            }
          }();
          var descriptionStatistique = function () {
            if (statistique.type === "total") {
              return statistique.nombre + " " + unitePluriel + " au total sur " + totalBiens;
            } else {
              return statistique.nombre + " " + unitePluriel + " " + function () {
                if (statistique.type === "occupe") {
                  return function () {
                    if (statistique.nombre === 1) {
                      return "occupé";
                    } else {
                      return "occupés";
                    }
                  }();
                } else {
                  return function () {
                    if (statistique.nombre === 1) {
                      return "disponible";
                    } else {
                      return "disponibles";
                    }
                  }();
                }
              }() + " sur " + totalBiens;
            }
          }();
          chiffre.textContent = String(statistique.nombre);
          carteStatistique.querySelector(".resume-biens__anneau").setAttribute("aria-label", descriptionStatistique);
          carteStatistique.querySelector(".resume-biens__detail").textContent = function () {
            if (statistique.type === "total") {
              return "Parc immobilier";
            } else {
              return statistique.pourcentage + " % du parc";
            }
          }();
          anneau.style.setProperty("--progression-fin", String(100 - statistique.pourcentage));
          anneau.style.animation = "none";
          anneau.style.strokeDashoffset = "100";
          void anneau.getBoundingClientRect();
          anneau.style.removeProperty("animation");
          anneau.style.removeProperty("stroke-dashoffset");
        })();
      })();
    }
  })();
  document.getElementById("resumeBiensTotal").textContent = function () {
    if (bienSelectionne) {
      return totalBiens + " logement" + function () {
        if (totalBiens > 1) {
          return "s";
        } else {
          return "";
        }
      }();
    } else {
      return totalBiens + " logements";
    }
  }();
}

// Additionne les loyers et les regroupe par devise.
function formaterLoyerMensuel(locataires, bien) {
  var loyersParDevise = [];
  var _source15 = locataires;
  for (var _index15 = 0; _index15 < _source15.length; _index15++) {
    var locataire = _source15[_index15];
    if (Number.isFinite(locataire.rent) && locataire.currency) {
      var ligneDevise = function () {
        var _source17 = loyersParDevise,
          _result13 = undefined;
        for (var _index17 = 0; _index17 < _source17.length; _index17++) {
          var _item13 = _source17[_index17];
          var ligne = _item13;
          var _callbackResult13 = function () {
            return ligne.devise === locataire.currency;
          }();
          if (_callbackResult13) {
            _result13 = _item13;
            break;
          }
        }
        return _result13;
      }();
      if (!ligneDevise) {
        ligneDevise = {
          devise: locataire.currency,
          montant: 0
        };
        loyersParDevise.push(ligneDevise);
      }
      ligneDevise.montant += locataire.rent;
    }
  }
  if (loyersParDevise.length === 0) {
    if (bien && Number.isFinite(bien.monthlyRent)) {
      return bien.monthlyRent.toLocaleString("fr-FR") + " " + (bien.currency || "USD") + " / logement / mois";
    }
    return "À définir";
  }
  return function () {
    var _source16 = loyersParDevise,
      _result12 = [];
    for (var _index16 = 0; _index16 < _source16.length; _index16++) {
      var _item12 = _source16[_index16];
      var ligne = _item12;
      var _callbackResult12 = function () {
        return ligne.montant.toLocaleString("fr-FR") + " " + ligne.devise + " / mois";
      }();
      _result12.push(_callbackResult12);
    }
    return _result12;
  }().join(" · ");
}

// Calcule le nombre de personnes dans les familles des locataires.
function formaterMembresFamille(locataires) {
  if (!locataires.length) return "0 membre";
  if (function () {
    var _source18 = locataires,
      _result14 = false;
    for (var _index18 = 0; _index18 < _source18.length; _index18++) {
      var _item14 = _source18[_index18];
      var locataire = _item14;
      var _callbackResult14 = function () {
        return !Number.isSafeInteger(locataire.familyMembers);
      }();
      if (_callbackResult14) {
        _result14 = true;
        break;
      }
    }
    return _result14;
  }()) {
    return "Non renseigné";
  }
  var total = function () {
    var _source19 = locataires,
      _accumulator15 = 0;
    for (var _index19 = 0; _index19 < _source19.length; _index19++) {
      var _item15 = _source19[_index19];
      _accumulator15 += _item15.familyMembers;
    }
    return _accumulator15;
  }();
  return total + " membre" + function () {
    if (total === 1) {
      return "";
    } else {
      return "s";
    }
  }();
}
function creerElement(tag, className, text) {
  if (text === undefined) text = "";
  var element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== "") element.textContent = String(text);
  return element;
}
function ouvrirVueResidence(eyebrow, title, content) {
  residenceViewEyebrow.textContent = eyebrow;
  residenceViewTitle.textContent = title;
  residenceViewContent.replaceChildren(content);
  residenceViewDialog.classList.remove("is-closing");
  if (!residenceViewDialog.open) {
    residenceViewFocus = document.activeElement;
    residenceViewDialog.showModal();
  }
}
function fermerVueResidence() {
  if (residenceViewDialog.open) residenceViewDialog.classList.add("is-closing");
}
function obtenirLocatairesAssocies(bien) {
  return function () {
    var _source20 = function () {
        var _source21 = obtenirLocatairesDuBien(bien),
          _result17 = [];
        for (var _index21 = 0; _index21 < _source21.length; _index21++) {
          var _item17 = _source21[_index21];
          var id = _item17;
          var _callbackResult17 = function () {
            return function () {
              var _source22 = locatairesDisponibles,
                _result18 = undefined;
              for (var _index22 = 0; _index22 < _source22.length; _index22++) {
                var _item18 = _source22[_index22];
                var locataire = _item18;
                var _callbackResult18 = function () {
                  return locataire.id === id;
                }();
                if (_callbackResult18) {
                  _result18 = _item18;
                  break;
                }
              }
              return _result18;
            }();
          }();
          _result17.push(_callbackResult17);
        }
        return _result17;
      }(),
      _result16 = [];
    for (var _index20 = 0; _index20 < _source20.length; _index20++) {
      var _item16 = _source20[_index20];
      var _callbackResult16 = Boolean(_item16, _index20, _source20);
      if (_callbackResult16) _result16.push(_item16);
    }
    return _result16;
  }();
}
function obtenirStatutBien(bien, locataires) {
  var occupes = Math.min(locataires.length, bien.capacity);
  if (occupes === 0) return "Disponible";
  if (occupes >= bien.capacity) return function () {
    if (bien.apartment) {
      return "Occupé";
    } else {
      return "Occupée";
    }
  }();
  return function () {
    if (bien.apartment) {
      return "Partiellement occupé";
    } else {
      return "Partiellement occupée";
    }
  }();
}
function ajouterStatistiqueResidence(container, label, value, icon) {
  var card = creerElement("div", "residence-detail-stat");
  card.append(creerElement("span", "residence-detail-stat__icon", icon), creerElement("span", "residence-detail-stat__label", label), creerElement("strong", "residence-detail-stat__value", value));
  container.appendChild(card);
}
function initialsForName(name) {
  var parts = name.split(/\s+/);
  var initials = "";
  var count = 0;
  for (var i = 0; i < parts.length && count < 2; i += 1) {
    if (parts[i]) {
      initials += parts[i].charAt(0);
      count += 1;
    }
  }
  return initials.toLocaleUpperCase("fr");
}
function construireDetailsBien(bien) {
  var locataires = obtenirLocatairesAssocies(bien);
  var locataireIds = function () {
    var _source23 = locataires,
      _result19 = [];
    for (var _index23 = 0; _index23 < _source23.length; _index23++) {
      var _item19 = _source23[_index23];
      var locataire = _item19;
      var _callbackResult19 = function () {
        return locataire.id;
      }();
      _result19.push(_callbackResult19);
    }
    return _result19;
  }();
  var logementsOccupes = Math.min(locataires.length, bien.capacity);
  var membreLabel = formaterMembresFamille(locataires);
  var statut = obtenirStatutBien(bien, locataires);
  var racine = creerElement("article", "property-detail");
  var hero = creerElement("div", "property-detail__hero");
  var image = creerElement("img", "property-detail__image");
  var heroOverlay = creerElement("div", "property-detail__hero-overlay");
  var heroCopy = creerElement("div", "property-detail__hero-copy");
  var statusClass = "property-detail__status--occupied";
  if (statut === "Disponible") statusClass = "property-detail__status--available";
  var badge = creerElement("span", "property-detail__status " + statusClass, statut);
  image.src = bien.image;
  image.alt = "Vue de " + bien.title;
  image.addEventListener("error", function () {
    if (image.dataset.fallbackApplied === "true") return;
    image.dataset.fallbackApplied = "true";
    image.src = bien.fallback || imageBienDefaut.fallback;
  });
  heroCopy.append(badge, creerElement("h3", "property-detail__hero-title", bien.title), creerElement("p", "property-detail__hero-location", bien.region));
  hero.append(image, heroOverlay, heroCopy);
  var body = creerElement("div", "property-detail__body");
  var main = creerElement("div", "property-detail__main");
  var stats = creerElement("div", "property-detail__stats");
  var chambres = "Variable selon le logement";
  if (bien.apartment) chambres = "À renseigner";
  if (Number.isSafeInteger(bien.chambres)) {
    chambres = bien.chambres + " chambre";
    if (bien.chambres !== 1) chambres += "s";
  }
  var pieces = "Variable selon le logement";
  if (bien.apartment) pieces = "À renseigner";
  if (Number.isSafeInteger(bien.pieces)) {
    pieces = bien.pieces + " pièce";
    if (bien.pieces !== 1) pieces += "s";
  }
  var occupancyLabel = "Logements occupés";
  if (bien.apartment) occupancyLabel = "Occupation";
  ajouterStatistiqueResidence(stats, occupancyLabel, logementsOccupes + " / " + bien.capacity, "⌂");
  ajouterStatistiqueResidence(stats, "Chambres", chambres, "▤");
  ajouterStatistiqueResidence(stats, "Pièces", pieces, "▦");
  ajouterStatistiqueResidence(stats, "Personnes sur place", membreLabel, "♙");
  var residentSection = creerElement("section", "property-detail__section");
  var residentHeading = creerElement("div", "property-detail__section-heading");
  var householdLabel = locataires.length + " foyer";
  if (locataires.length !== 1) householdLabel += "s";
  residentHeading.append(creerElement("h4", "", "Personnes qui y vivent"), creerElement("span", "property-detail__section-count", householdLabel));
  residentSection.appendChild(residentHeading);
  var residents = creerElement("div", "property-detail__residents");
  if (locataires.length) {
    (function () {
      var _source24 = locataires;
      for (var _index24 = 0; _index24 < _source24.length; _index24++) {
        var _item20 = _source24[_index24];
        var _index24 = _index24;
        var _source24 = _source24;
        (function () {
          var locataire = _item20;
          (function () {
            var row = creerElement("article", "property-detail__resident");
            var initials = initialsForName(locataire.name);
            var identity = creerElement("div", "property-detail__resident-identity");
            var details = creerElement("div", "property-detail__resident-details");
            details.append(creerElement("strong", "", locataire.name), creerElement("span", "", [locataire.apartment || "Logement associé", function () {
              if (Number.isSafeInteger(locataire.familyMembers)) {
                var familyLabel = locataire.familyMembers + " personne";
                if (locataire.familyMembers !== 1) familyLabel += "s";
                return familyLabel;
              } else {
                return "Composition non renseignée";
              }
            }()].join(" · ")));
            identity.append(creerElement("span", "property-detail__avatar", initials), details);
            row.append(identity, creerElement("span", "property-detail__resident-rent", function () {
              if (Number.isFinite(locataire.rent) && locataire.currency) {
                return locataire.rent.toLocaleString("fr-FR") + " " + locataire.currency + " / mois";
              } else {
                return "Loyer non renseigné";
              }
            }()));
            residents.appendChild(row);
          })();
        })();
      }
    })();
  } else {
    residents.appendChild(creerElement("p", "property-detail__empty", "Aucun locataire n’est actuellement associé à ce bien."));
  }
  residentSection.appendChild(residents);
  main.append(stats, residentSection);
  var sidebar = creerElement("aside", "property-detail__sidebar");
  var addressCard = creerElement("section", "property-detail__side-card");
  addressCard.append(creerElement("span", "property-detail__side-eyebrow", "LE BIEN"), creerElement("h4", "", bien.type || function () {
    if (bien.apartment) {
      return "Appartement";
    } else {
      return "Résidence";
    }
  }()), creerElement("p", "property-detail__address", bien.address || bien.tip || "Adresse non renseignée"));
  var rentCard = creerElement("section", "property-detail__side-card property-detail__side-card--rent");
  rentCard.append(creerElement("span", "property-detail__side-eyebrow", "LOYER MENSUEL"), creerElement("strong", "property-detail__rent", formaterLoyerMensuel(locataires, bien)));
  var signalsCard = creerElement("section", "property-detail__side-card");
  signalsCard.appendChild(creerElement("span", "property-detail__side-eyebrow", "SIGNALEMENTS"));
  var signals = function () {
    var _source27 = signalements,
      _result23 = [];
    for (var _index27 = 0; _index27 < _source27.length; _index27++) {
      var _item23 = _source27[_index27];
      var signalement = _item23;
      var _callbackResult23 = function () {
        return locataireIds.indexOf(signalement.tenantId) !== -1;
      }();
      if (_callbackResult23) _result23.push(_item23);
    }
    return _result23;
  }();
  if (signals.length) {
    var list = creerElement("ul", "property-detail__signals");
    (function () {
      var _source28 = signals;
      for (var _index28 = 0; _index28 < _source28.length; _index28++) {
        var _item24 = _source28[_index28];
        var _index28 = _index28;
        var _source28 = _source28;
        (function () {
          var signalement = _item24;
          (function () {
            var item = creerElement("li", "", signalement.description + " · " + signalement.status);
            list.appendChild(item);
          })();
        })();
      }
    })();
    signalsCard.appendChild(list);
  } else {
    signalsCard.appendChild(creerElement("p", "property-detail__no-signals", "Aucun signalement en cours."));
  }
  sidebar.append(addressCard, rentCard, signalsCard);
  var actions = creerElement("div", "property-detail__actions");
  var propertyIndex = destinations.indexOf(bien);
  var editButton = creerElement("button", "residence-view-row__action", "Modifier ce bien");
  editButton.type = "button";
  editButton.dataset.editPropertyIndex = String(propertyIndex);
  var deleteButton = creerElement("button", "residence-view-row__action", "Supprimer ce bien");
  deleteButton.type = "button";
  deleteButton.dataset.deletePropertyIndex = String(propertyIndex);
  actions.append(editButton, deleteButton);
  sidebar.appendChild(actions);
  body.append(main, sidebar);
  racine.append(hero, body);
  ouvrirVueResidence("FICHE DU BIEN", bien.title, racine);
}
function afficherToutesLesActivites() {
  var activities = document.querySelectorAll(".activites-recentes .activite-recente");
  var list = creerElement("div", "residence-view-list residence-view-list--activities");
  (function () {
    var _source29 = activities;
    for (var _index29 = 0; _index29 < _source29.length; _index29++) {
      var _item25 = _source29[_index29];
      var _index29 = _index29;
      var _source29 = _source29;
      (function () {
        var activity = _item25;
        (function () {
          var icon = activity.querySelector(".activite-recente__icone");
          var text = activity.querySelector(".activite-recente__texte");
          var date = activity.querySelector(".activite-recente__date");
          var row = creerElement("article", "residence-view-row");
          row.append(creerElement("span", "residence-view-row__icon", function () {
            if (icon) {
              return icon.textContent.trim();
            } else {
              return "•";
            }
          }()), creerElement("strong", "residence-view-row__title", function () {
            if (text) {
              return text.textContent.trim();
            } else {
              return "Activité récente";
            }
          }()), creerElement("span", "residence-view-row__meta", function () {
            if (date) {
              return date.textContent.trim();
            } else {
              return "";
            }
          }()));
          list.appendChild(row);
        })();
      })();
    }
  })();
  if (!activities.length) {
    list.appendChild(creerElement("p", "property-detail__empty", "Aucune activité récente à afficher."));
  }
  ouvrirVueResidence("JOURNAL DE LA RÉSIDENCE", "Toutes les activités", list);
}
function trouverBienDuLocataire(locataire) {
  if (locataire.residenceId !== null && locataire.apartment) {
    for (var logementIndex = 0; logementIndex < destinations.length; logementIndex += 1) {
      var logement = destinations[logementIndex];
      if (logement.residenceId === locataire.residenceId && logement.apartment &&
          normaliserAppartement(logement.apartment) === normaliserAppartement(locataire.apartment)) return logementIndex;
    }
  }
  for (var associationIndex = 0; associationIndex < destinations.length; associationIndex += 1) {
    var association = associationsLocataires[destinations[associationIndex].propertyId];
    if (Array.isArray(association) && association.indexOf(locataire.id) !== -1) return associationIndex;
  }
  for (var residenceIndex = 0; residenceIndex < destinations.length; residenceIndex += 1) {
    if (Number.isSafeInteger(locataire.residenceId) &&
        destinations[residenceIndex].residenceId === locataire.residenceId && !destinations[residenceIndex].apartment) return residenceIndex;
  }
  return -1;
}
function afficherTousLesOccupants() {
  var identifiants = [];
  (function () {
    var _source30 = destinations;
    for (var _index30 = 0; _index30 < _source30.length; _index30++) {
      var _item26 = _source30[_index30];
      var _index30 = _index30;
      var _source30 = _source30;
      (function () {
        var bien = _item26;
        (function () {
          (function () {
            var _source31 = obtenirLocatairesDuBien(bien);
            for (var _index31 = 0; _index31 < _source31.length; _index31++) {
              var _item27 = _source31[_index31];
              var _index31 = _index31;
              var _source31 = _source31;
              (function () {
                var id = _item27;
                (function () {
                  if (identifiants.indexOf(id) === -1) identifiants.push(id);
                })();
              })();
            }
          })();
        })();
      })();
    }
  })();
  var occupants = [];
  for (var occupantIdIndex = 0; occupantIdIndex < identifiants.length; occupantIdIndex += 1) {
    var occupantId = identifiants[occupantIdIndex];
    for (var availableTenantIndex = 0; availableTenantIndex < locatairesDisponibles.length; availableTenantIndex += 1) {
      var availableTenant = locatairesDisponibles[availableTenantIndex];
      if (availableTenant.id === occupantId) {
        occupants.push(availableTenant);
        break;
      }
    }
  }
  var list = creerElement("div", "residence-view-list residence-view-list--occupants");
  (function () {
    var _source35 = occupants;
    for (var _index35 = 0; _index35 < _source35.length; _index35++) {
      var _item31 = _source35[_index35];
      var _index35 = _index35;
      var _source35 = _source35;
      (function () {
        var locataire = _item31;
        (function () {
          var row = creerElement("article", "residence-view-row residence-view-row--occupant");
          var identity = creerElement("div", "residence-view-row__identity");
          var initials = initialsForName(locataire.name);
          var bienIndex = trouverBienDuLocataire(locataire);
          var bien = null;
          if (bienIndex >= 0) bien = destinations[bienIndex];
          var propertyLabel = "Bien non précisé";
          var familyLabel = "Composition non renseignée";
          if (bien) propertyLabel = bien.title;
          if (Number.isSafeInteger(locataire.familyMembers)) {
            familyLabel = locataire.familyMembers + " personne";
            if (locataire.familyMembers !== 1) familyLabel += "s";
          }
          identity.append(creerElement("span", "property-detail__avatar", initials), creerElement("strong", "residence-view-row__title", locataire.name), creerElement("span", "residence-view-row__meta", propertyLabel + " · " + familyLabel));
          row.appendChild(identity);
          if (Number.isFinite(locataire.rent) && locataire.currency) {
            row.appendChild(creerElement("span", "residence-view-row__rent", locataire.rent.toLocaleString("fr-FR") + " " + locataire.currency + " / mois"));
          }
          if (bien) {
            var detailsButton = creerElement("button", "residence-view-row__action", "Voir le bien →");
            detailsButton.type = "button";
            detailsButton.dataset.openPropertyIndex = String(bienIndex);
            row.appendChild(detailsButton);
          }
          list.appendChild(row);
        })();
      })();
    }
  })();
  if (!occupants.length) {
    list.appendChild(creerElement("p", "property-detail__empty", "Aucun occupant n’est actuellement associé aux biens."));
  }
  ouvrirVueResidence("OCCUPATION DU PARC", "Tous les occupants", list);
}

// Affiche les informations détaillées du bien choisi.
function mettreAJourFicheBien(bien) {
  var locataireIds = obtenirLocatairesDuBien(bien);
  var locataires = [];
  for (var locataireIdIndex = 0; locataireIdIndex < locataireIds.length; locataireIdIndex += 1) {
    var locataireId = locataireIds[locataireIdIndex];
    for (var locataireIndex = 0; locataireIndex < locatairesDisponibles.length; locataireIndex += 1) {
      var locataire = locatairesDisponibles[locataireIndex];
      if (locataire.id === locataireId) {
        locataires.push(locataire);
        break;
      }
    }
  }
  var nombreOccupants = Math.min(locataires.length, bien.capacity);
  var fiche = document.getElementById("ficheBienSelectionne");
  var signalementsListe = document.getElementById("ficheBienSignalements");
  var corps = document.getElementById("resumeBiensCorps");
  var boutonAssociation = document.getElementById("associerLocataireBtn");
  var statistiquesListe = document.querySelector(".resume-biens__liste");
  var infosBien = document.getElementById("infosBienSelectionne");
  var titre = document.getElementById("resumeBiensTitre");
  var surtitre = document.getElementById("resumeBiensSurtitre");
  document.querySelector(".resume-biens").classList.add("resume-biens--selection");
  var bienStatut = document.getElementById("resumeBienStatut");
  var bienLoyer = document.getElementById("resumeBienLoyer");
  var bienLocataires = document.getElementById("resumeBienLocataires");
  var membresFamille = document.getElementById("ficheBienMembres");
  var signalementsDuBien = [];
  for (var signalementIndex = 0; signalementIndex < signalements.length; signalementIndex += 1) {
    var signalement = signalements[signalementIndex];
    if (locataireIds.indexOf(signalement.tenantId) !== -1) {
      signalementsDuBien.push(signalement);
    }
  }
  var statutBien = function () {
    if (nombreOccupants === 0) {
      return "Disponible";
    } else {
      return function () {
        if (nombreOccupants >= bien.capacity) {
          return function () {
            if (bien.residenceId && !bien.apartment) {
              return "Occupée";
            } else {
              return "Occupé";
            }
          }();
        } else {
          return function () {
            if (bien.residenceId && !bien.apartment) {
              return "Partiellement occupée";
            } else {
              return "Partiellement occupé";
            }
          }();
        }
      }();
    }
  }();
  titre.textContent = bien.title;
  surtitre.textContent = function () {
    if (bien.residenceId) {
      return "ÉTAT DE LA RÉSIDENCE";
    } else {
      return "ÉTAT DU BIEN";
    }
  }();
  corps.classList.add("resume-biens__corps--selection");
  statistiquesListe.hidden = true;
  infosBien.hidden = false;
  fiche.hidden = false;
  bienStatut.textContent = statutBien;
  bienLoyer.textContent = formaterLoyerMensuel(locataires, bien);
  bienLocataires.textContent = function () {
    if (locataires.length) {
      return function () {
        var _source42 = locataires,
          _result38 = [];
        for (var _index42 = 0; _index42 < _source42.length; _index42++) {
          var _item38 = _source42[_index42];
          var _callbackResult38 = function () {
            return _item38.name;
          }();
          _result38.push(_callbackResult38);
        }
        return _result38;
      }().join(", ");
    } else {
      return "Aucun locataire associé";
    }
  }();
  membresFamille.textContent = formaterMembresFamille(locataires);
  signalementsListe.replaceChildren();
  if (signalementsDuBien.length) {
    (function () {
      var _source43 = signalementsDuBien;
      for (var _index43 = 0; _index43 < _source43.length; _index43++) {
        var _item39 = _source43[_index43];
        var _index43 = _index43;
        var _source43 = _source43;
        (function () {
          var signalement = _item39;
          (function () {
            var item = document.createElement("li");
            item.textContent = signalement.description + " · " + signalement.status;
            signalementsListe.appendChild(item);
          })();
        })();
      }
    })();
  } else {
    var _item40 = document.createElement("li");
    _item40.textContent = "Aucun signalement.";
    signalementsListe.appendChild(_item40);
  }
  var logementsPlein = nombreOccupants >= bien.capacity;
  var capacityLabel = bien.capacity + " logement";
  if (bien.capacity !== 1) capacityLabel += "s";
  boutonAssociation.disabled = Boolean(erreurAssociation) || logementsPlein;
  boutonAssociation.textContent = function () {
    if (erreurAssociation) {
      return "Association indisponible";
    } else {
      return function () {
        if (logementsPlein) {
          return "Capacité maximale atteinte (" + capacityLabel + ")";
        } else {
          return "Associer un locataire";
        }
      }();
    }
  }();
  mettreAJourStatistiquesBiens(bien, locataireIds);
}

// Réaffiche les statistiques générales quand aucun bien n'est sélectionné.
function mettreAJourAccueilStatistiques() {
  document.querySelector(".resume-biens").classList.remove("resume-biens--selection");
  document.getElementById("ficheBienSelectionne").hidden = true;
  document.getElementById("infosBienSelectionne").hidden = true;
  document.querySelector(".resume-biens__liste").hidden = false;
  document.getElementById("resumeBiensCorps").classList.remove("resume-biens__corps--selection");
  document.getElementById("resumeBiensTitre").textContent = "Occupation des logements";
  document.getElementById("resumeBiensSurtitre").textContent = "VOTRE PARC IMMOBILIER";
  mettreAJourStatistiquesBiens();
}

// Précharge les images pour éviter un délai lors du changement de résidence.
function preloadImages() {
  (function () {
    var _source44 = destinations;
    for (var _index44 = 0; _index44 < _source44.length; _index44++) {
      var _item41 = _source44[_index44];
      var _index44 = _index44;
      var _source44 = _source44;
      (function () {
        var item = _item41;
        (function () {
          var img = new Image();
          img.src = item.image;
          img.onerror = function () {
            item.image = item.fallback;
          };
        })();
      })();
    }
  })();
}

// Met à jour le titre, le lieu et la description du bien choisi.
function mettreAJourTextes(dest, index) {
  regionText.textContent = dest.region;
  var titreSeparation = dest.title.indexOf(" ");
  if (titreSeparation === -1) {
    titleText.textContent = dest.title;
  } else {
    titleText.replaceChildren(document.createTextNode(dest.title.slice(0, titreSeparation)), document.createElement("br"), document.createTextNode(dest.title.slice(titreSeparation + 1)));
  }
  descText.textContent = dest.desc;
  slideCounter.textContent = String(index + 1).padStart(2, "0");
  topProgress.style.width = ((index + 1) / destinations.length * 100) + "%";
  bookmarkBtn.classList.toggle("saved", savedIndexes.indexOf(index) !== -1);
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
  voirResidenceALaUneBtn.disabled = destinations.length === 0;
  mettreAJourAccueilStatistiques();
  afficherCartes(currentIndex, false);
}

// Crée les cartes du carrousel. L'animation est utilisée lors d'un changement.
function afficherCartes(baseIndex, animateFlip) {
  if (animateFlip === undefined) animateFlip = false;
  // Garde la position des anciennes cartes pour animer leur déplacement.
  var oldRects = {};
  if (animateFlip) {
    (function () {
      var _source45 = cardsTrack.querySelectorAll(".dest-card");
      for (var _index45 = 0; _index45 < _source45.length; _index45++) {
        var _item42 = _source45[_index45];
        var _index45 = _index45;
        var _source45 = _source45;
        (function () {
          var el = _item42;
          (function () {
            oldRects[el.dataset.idx] = el.getBoundingClientRect();
          })();
        })();
      }
    })();
  }
  cardsTrack.innerHTML = "";
  if (destinations.length === 0) {
    cardsTrack.appendChild(creerElement("p", "cards-empty-state", "Aucune résidence enregistrée. Ajoutez un bien pour commencer."));
    nextBtn.disabled = true;
    prevBtn.disabled = true;
    bookmarkBtn.disabled = true;
    discoverBtn.disabled = true;
    return;
  }
  nextBtn.disabled = false;
  prevBtn.disabled = false;
  bookmarkBtn.disabled = false;
  discoverBtn.disabled = false;
  var firstOffset = function () {
    if (isLanding) {
      return 0;
    } else {
      return 1;
    }
  }();
  var cardCount = function () {
    if (isLanding) {
      return Math.min(destinations.length, 3);
    } else {
      return Math.min(destinations.length, 4);
    }
  }();
  var _loop = function () {
    var idx = (baseIndex + offset) % destinations.length;
    var item = destinations[idx];
    var card = document.createElement("article");
    var imgEl = document.createElement("img");
    var overlay = document.createElement("div");
    var region = document.createElement("span");
    var title = document.createElement("h3");
    var status = document.createElement("span");
    var meta = document.createElement("p");
    var idsLocataires = obtenirLocatairesDuBien(item);
    var locataires = [];
    for (var idIndex = 0; idIndex < idsLocataires.length; idIndex += 1) {
      var tenantId = idsLocataires[idIndex];
      for (var tenantIndex = 0; tenantIndex < locatairesDisponibles.length; tenantIndex += 1) {
        var locataire = locatairesDisponibles[tenantIndex];
        if (locataire.id === tenantId) {
          locataires.push(locataire);
          break;
        }
      }
    }
    var estOccupe = locataires.length > 0;
    var statut = function () {
      if (estOccupe) {
        return function () {
          if (locataires.length >= item.capacity) {
            return "Occupé";
          } else {
            return "Partiellement occupé";
          }
        }();
      } else {
        return "Disponible";
      }
    }();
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
      var statusClass = "dest-card__statut--disponible";
      var statusIcon = "◌";
      if (estOccupe) {
        statusClass = "dest-card__statut--occupe";
        statusIcon = "★";
      }
      status.className = "dest-card__statut " + statusClass;
      status.textContent = statusIcon + " " + statut;
      meta.className = "dest-card-meta";
      var capacite = item.capacity + " logement";
      if (item.capacity > 1) capacite += "s";
      var loyer = formaterLoyerMensuel(locataires, item);
      meta.textContent = capacite + " · " + loyer;
      overlay.appendChild(meta);
      card.append(imgEl, status, overlay);
    } else {
      card.append(imgEl, overlay);
    }
    imgEl.addEventListener("error", function () {
      imgEl.src = item.fallback;
    });
    card.addEventListener("click", function () {
      return changerResidence(idx);
    });
    cardsTrack.appendChild(card);
  };
  for (var offset = firstOffset; offset < firstOffset + cardCount; offset++) {
    _loop();
  }

  // Anime les cartes qui ont changé de place.
  if (animateFlip) {
    (function () {
      var _source46 = cardsTrack.querySelectorAll(".dest-card");
      for (var _index46 = 0; _index46 < _source46.length; _index46++) {
        var _item43 = _source46[_index46];
        var _index46 = _index46;
        var _source46 = _source46;
        (function () {
          var el = _item43;
          (function () {
            var prevRect = oldRects[el.dataset.idx];
            var nextRect = el.getBoundingClientRect();
            if (prevRect) {
              var dx = prevRect.left - nextRect.left;
              var dy = prevRect.top - nextRect.top;
              el.style.transition = "none";
              el.style.transform = "translate3d(" + dx + "px, " + dy + "px, 0)";
              requestAnimationFrame(function () {
                el.style.transition = "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)";
                el.style.transform = "translate3d(0, 0, 0)";
              });
            } else {
              // Nouvelle carte qui entre à droite
              el.style.transition = "none";
              el.style.opacity = "0";
              el.style.transform = "translate3d(40px, 0, 0)";
              requestAnimationFrame(function () {
                el.style.transition = "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease";
                el.style.opacity = "1";
                el.style.transform = "translate3d(0, 0, 0)";
              });
            }
          })();
        })();
      }
    })();
  }
}

// Sélectionne une résidence et anime le passage vers sa photo.
function changerResidence(newIndex, instant) {
  if (instant === undefined) instant = false;
  if (destinations.length === 0) return;
  var targetIndex = (newIndex + destinations.length) % destinations.length;
  if (targetIndex === currentIndex && !instant && !isLanding) return;
  if (isAnimating) return;
  var targetDest = destinations[targetIndex];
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
  var sourceCard = cardsTrack.querySelector(".dest-card[data-idx=\"" + targetIndex + "\"]");
  var startRect = function () {
    if (sourceCard) {
      return sourceCard.getBoundingClientRect();
    } else {
      return {
        left: window.innerWidth * 0.55,
        top: window.innerHeight * 0.35,
        width: 180,
        height: 250
      };
    }
  }();

  // Masque brièvement le texte pendant le changement de résidence.
  infoPanel.classList.add("is-switching");

  // Place l'image animée au-dessus de la carte choisie.
  expandingCard.style.transition = "none";
  expandingCard.classList.remove("fullscreen");
  expandingCard.style.left = startRect.left + "px";
  expandingCard.style.top = startRect.top + "px";
  expandingCard.style.width = startRect.width + "px";
  expandingCard.style.height = startRect.height + "px";
  expandingCard.style.borderRadius = "14px";
  expandingImg.src = targetDest.image;

  // Prépare les prochaines cartes pendant l'animation.
  currentIndex = targetIndex;
  afficherCartes(currentIndex, true);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      expandingCard.classList.add("active");
      expandingCard.style.transition = "left 0.68s cubic-bezier(0.22, 1, 0.36, 1), " + "top 0.68s cubic-bezier(0.22, 1, 0.36, 1), " + "width 0.68s cubic-bezier(0.22, 1, 0.36, 1), " + "height 0.68s cubic-bezier(0.22, 1, 0.36, 1), " + "border-radius 0.68s cubic-bezier(0.22, 1, 0.36, 1), " + "opacity 0.25s ease";
      expandingCard.classList.add("fullscreen");

      // Change le titre au milieu de l'animation.
      setTimeout(function () {
        mettreAJourTextes(targetDest, currentIndex);
        infoPanel.classList.remove("is-switching");
      }, 240);

      // Termine l'animation et affiche la nouvelle image en fond.
      setTimeout(function () {
        bgCurrent.src = targetDest.image;
        document.body.classList.remove("fond-anime-actif");
        expandingCard.classList.remove("active");
        setTimeout(function () {
          expandingCard.style.transition = "none";
          expandingCard.classList.remove("fullscreen");
          isAnimating = false;
        }, 250);
      }, 720);
    });
  });
}

// Les flèches changent la résidence affichée.
nextBtn.addEventListener("click", function () {
  return changerResidence(currentIndex + 1);
});
prevBtn.addEventListener("click", function () {
  return changerResidence(currentIndex - 1);
});
bookmarkBtn.addEventListener("click", function () {
  var savedPosition = savedIndexes.indexOf(currentIndex);
  if (savedPosition !== -1) {
    savedIndexes.splice(savedPosition, 1);
  } else {
    savedIndexes.push(currentIndex);
  }
  bookmarkBtn.classList.toggle("saved", savedIndexes.indexOf(currentIndex) !== -1);
});
discoverBtn.addEventListener("click", function () {
  if (destinations[currentIndex]) construireDetailsBien(destinations[currentIndex]);
});
voirResidenceALaUneBtn.addEventListener("click", function () {
  var residenceALaUne = destinations[0];
  if (residenceALaUne) construireDetailsBien(residenceALaUne);
});
(function () {
  var _source51 = document.querySelectorAll("[data-residence-view]");
  for (var _index51 = 0; _index51 < _source51.length; _index51++) {
    var _item48 = _source51[_index51];
    var _index51 = _index51;
    var _source51 = _source51;
    (function () {
      var button = _item48;
      (function () {
        button.addEventListener("click", function () {
          if (button.dataset.residenceView === "activities") afficherToutesLesActivites();
          if (button.dataset.residenceView === "occupants") afficherTousLesOccupants();
        });
      })();
    })();
  }
})();
residenceViewContent.addEventListener("click", function (event) {
  if (!(event.target instanceof Element)) return;
  var propertyButton = event.target.closest("[data-open-property-index]");
  if (propertyButton) {
    var index = Number(propertyButton.dataset.openPropertyIndex);
    if (Number.isSafeInteger(index) && destinations[index]) {
      construireDetailsBien(destinations[index]);
    }
    return;
  }
  if (event.target.closest("[data-close-residence-view]")) fermerVueResidence();
  var editPropertyButton = event.target.closest("[data-edit-property-index]");
  if (editPropertyButton) {
    var editIndex = Number(editPropertyButton.dataset.editPropertyIndex);
    residenceViewDialog.close();
    residenceViewDialog.classList.remove("is-closing");
    ouvrirModalEditionBien(editIndex);
    return;
  }
  var deletePropertyButton = event.target.closest("[data-delete-property-index]");
  if (deletePropertyButton) {
    supprimerBien(Number(deletePropertyButton.dataset.deletePropertyIndex));
  }
});
closeResidenceViewBtn.addEventListener("click", fermerVueResidence);
residenceViewDialog.addEventListener("cancel", function (event) {
  event.preventDefault();
  fermerVueResidence();
});
residenceViewDialog.addEventListener("click", function (event) {
  if (event.target === residenceViewDialog) fermerVueResidence();
});
residenceViewDialog.addEventListener("animationend", function (event) {
  if (event.target === residenceViewDialog && event.animationName === "residence-view-dialog-out") {
    residenceViewDialog.close();
    residenceViewDialog.classList.remove("is-closing");
  }
});
residenceViewDialog.addEventListener("close", function () {
  if (residenceViewFocus instanceof HTMLElement && residenceViewFocus.isConnected) {
    residenceViewFocus.focus();
  }
  residenceViewFocus = null;
});
ouvrirAjoutBienBtn.addEventListener("click", function () {
  editingPropertyId = null;
  ouvrirModalAjoutBien();
});
fermerAjoutBienBtn.addEventListener("click", fermerModalAjoutBien);
annulerAjoutBienBtn.addEventListener("click", fermerModalAjoutBien);
ajoutBienModal.addEventListener("click", function (e) {
  if (e.target === ajoutBienModal) fermerModalAjoutBien();
});
document.getElementById("associerLocataireBtn").addEventListener("click", ouvrirModalAssociationLocataire);
fermerAssociationLocataireBtn.addEventListener("click", fermerModalAssociationLocataire);
annulerAssociationLocataireBtn.addEventListener("click", fermerModalAssociationLocataire);
associationLocataireModal.addEventListener("click", function (e) {
  if (e.target === associationLocataireModal) fermerModalAssociationLocataire();
});

// Vérifie puis sauvegarde l'association du locataire.
formAssociationLocataire.addEventListener("submit", function (e) {
  e.preventDefault();
  erreurAssociationLocataire.textContent = "";
  if (!bienPourAssociation || !selectAssociationLocataire.value) {
    erreurAssociationLocataire.textContent = "Sélectionnez un locataire.";
    return;
  }
  var locatairesActuels = obtenirLocatairesDuBien(bienPourAssociation);
  var locataireId = selectAssociationLocataire.value;
  if (locatairesActuels.indexOf(locataireId) !== -1) {
    erreurAssociationLocataire.textContent = "Ce locataire est déjà associé à ce bien.";
    return;
  }
  if (locatairesActuels.length >= bienPourAssociation.capacity) {
    erreurAssociationLocataire.textContent = "Capacité de ce bien : " + bienPourAssociation.capacity +
      " locataire(s). Elle est définie par le nombre de logements indiqué dans la fiche de la résidence.";
    return;
  }
  var associationsMisesAJour = obtenirAssociationsApresDeplacement(bienPourAssociation, locataireId);
  var nouveauxOccupants = [];
  for (var occupantIndex = 0; occupantIndex < locatairesActuels.length; occupantIndex += 1) {
    nouveauxOccupants.push(locatairesActuels[occupantIndex]);
  }
  nouveauxOccupants.push(locataireId);
  associationsMisesAJour[bienPourAssociation.propertyId] = nouveauxOccupants;
  mettreAJourAffectationLocataire(locataireId, bienPourAssociation);
  localStorage.setItem(cleAssociationsLocataires, JSON.stringify(associationsMisesAJour));
  associationsLocataires = associationsMisesAJour;
  mettreAJourOccupantsRecents();
  var bienAssocie = bienPourAssociation;
  fermerModalAssociationLocataire();
  mettreAJourFicheBien(bienAssocie);
});

// La touche Échap ferme les fenêtres ouvertes.
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && residenceViewDialog.open) {
    e.preventDefault();
    fermerVueResidence();
  }
  if (e.key === "Escape" && ajoutBienModal.classList.contains("open")) {
    fermerModalAjoutBien();
    editingPropertyId = null;
  }
  if (e.key === "Escape" && associationLocataireModal.classList.contains("open")) {
    fermerModalAssociationLocataire();
  }
});

// Actualise les références au bien modifié dans les autres listes enregistrées.
function updateResidenceReferences(oldBien, newBien) {
  var rentChanged = Number.isFinite(oldBien.monthlyRent) &&
    Number.isFinite(newBien.monthlyRent) &&
    oldBien.monthlyRent !== newBien.monthlyRent;
  var linkedTenants = JSON.parse(localStorage.getItem("tenants") || "[]");
  for (var tenantIndex = 0; tenantIndex < linkedTenants.length; tenantIndex += 1) {
    var tenant = linkedTenants[tenantIndex];
    if (String(tenant.residencePropertyId) !== String(oldBien.propertyId)) continue;
    tenant.residencePropertyId = newBien.propertyId;
    tenant.residenceOpen = newBien.title;
    tenant.residenceId = newBien.residenceId || null;
    tenant.apartment = newBien.apartment || "";
    if (rentChanged && newBien.monthlyRent > 0) {
      tenant.rent = newBien.monthlyRent;
      tenant.rentSummary = newBien.monthlyRent + " USD / Mensuelle — Éch. le " +
        Number(tenant.rentDueDay || newBien.rentDueDay || 5);
    }
    tenant.residenceClosed = newBien.title + " • " +
      Number(tenant.rent || newBien.monthlyRent || 0) + " USD /mois";
  }
  localStorage.setItem("tenants", JSON.stringify(linkedTenants));
  for (var availableIndex = 0; availableIndex < locatairesDisponibles.length; availableIndex += 1) {
    for (var linkedIndex = 0; linkedIndex < linkedTenants.length; linkedIndex += 1) {
      if (String(locatairesDisponibles[availableIndex].id) === String(linkedTenants[linkedIndex].id)) {
        locatairesDisponibles[availableIndex].name = linkedTenants[linkedIndex].fullName ||
          linkedTenants[linkedIndex].name;
        locatairesDisponibles[availableIndex].rent = linkedTenants[linkedIndex].rent;
        locatairesDisponibles[availableIndex].residenceId = linkedTenants[linkedIndex].residenceId;
        locatairesDisponibles[availableIndex].apartment = linkedTenants[linkedIndex].apartment;
      }
    }
  }
  var oldBaseText = localStorage.getItem("immogest_v3_db");
  if (oldBaseText) {
    var oldBase = JSON.parse(oldBaseText);
    if (oldBase && Array.isArray(oldBase.tenants)) {
      for (var baseIndex = 0; baseIndex < oldBase.tenants.length; baseIndex += 1) {
        for (var tenantIndex = 0; tenantIndex < linkedTenants.length; tenantIndex += 1) {
          if (String(oldBase.tenants[baseIndex].id) === String(linkedTenants[tenantIndex].id)) {
            oldBase.tenants[baseIndex].fullName = linkedTenants[tenantIndex].fullName;
            oldBase.tenants[baseIndex].rent = linkedTenants[tenantIndex].rent;
            oldBase.tenants[baseIndex].residenceId = linkedTenants[tenantIndex].residenceId;
            oldBase.tenants[baseIndex].apartment = linkedTenants[tenantIndex].apartment;
          }
        }
      }
      localStorage.setItem("immogest_v3_db", JSON.stringify(oldBase));
    }
  }

  var linkedPaymentText = localStorage.getItem("payments");
  var linkedPayments = [];
  if (linkedPaymentText) linkedPayments = JSON.parse(linkedPaymentText);
  for (var paymentIndex = 0; paymentIndex < linkedPayments.length; paymentIndex += 1) {
    var payment = linkedPayments[paymentIndex];
    if (String(payment.propertyId) === String(oldBien.propertyId) || payment.property === oldBien.title) {
      payment.propertyId = newBien.propertyId;
      payment.property = newBien.title;
      if (rentChanged && payment.status !== "Payé" && newBien.monthlyRent > 0) {
        payment.expectedAmount = newBien.monthlyRent;
        payment.dueAmount = Math.max(newBien.monthlyRent - Number(payment.amount || 0), 0);
      }
    }
  }
  if (linkedPaymentText) localStorage.setItem("payments", JSON.stringify(linkedPayments));

  var linkedInvoiceText = localStorage.getItem("invoices");
  var linkedInvoices = [];
  if (linkedInvoiceText) linkedInvoices = JSON.parse(linkedInvoiceText);
  for (var invoiceIndex = 0; invoiceIndex < linkedInvoices.length; invoiceIndex += 1) {
    if (String(linkedInvoices[invoiceIndex].residenceId) === String(oldBien.propertyId) ||
        linkedInvoices[invoiceIndex].residence === oldBien.title) {
      linkedInvoices[invoiceIndex].residenceId = newBien.propertyId;
      linkedInvoices[invoiceIndex].residence = newBien.title;
    }
  }
  if (linkedInvoiceText) localStorage.setItem("invoices", JSON.stringify(linkedInvoices));

  var linkedInterventionText = localStorage.getItem("interventions");
  var linkedInterventions = [];
  if (linkedInterventionText) linkedInterventions = JSON.parse(linkedInterventionText);
  for (var interventionIndex = 0; interventionIndex < linkedInterventions.length; interventionIndex += 1) {
    if (linkedInterventions[interventionIndex][0] === oldBien.title) {
      linkedInterventions[interventionIndex][0] = newBien.title;
    }
  }
  if (linkedInterventionText) localStorage.setItem("interventions", JSON.stringify(linkedInterventions));

  var savedArchivesText = localStorage.getItem("archives");
  var savedArchives = [];
  if (savedArchivesText) savedArchives = JSON.parse(savedArchivesText);
  for (var archiveIndex = 0; archiveIndex < savedArchives.length; archiveIndex += 1) {
    var documents = savedArchives[archiveIndex].documents || [];
    for (var documentIndex = 0; documentIndex < documents.length; documentIndex += 1) {
      if (documents[documentIndex].property === oldBien.title) {
        documents[documentIndex].property = newBien.title;
      }
    }
  }
  if (savedArchivesText) localStorage.setItem("archives", JSON.stringify(savedArchives));
}

// Vérifie les associations avant de supprimer un bien du portefeuille.
function supprimerBien(index) {
  var bien = destinations[index];
  if (!bien) return;
  var occupants = obtenirLocatairesDuBien(bien);
  if (occupants.length) {
    window.alert("Ce bien est encore attribué à un locataire. Déplacez-le ou clôturez son contrat avant de le supprimer.");
    return;
  }
  if (!window.confirm("Supprimer définitivement « " + bien.title + " » ? Les anciennes factures et les paiements garderont leur historique.")) return;

  var linkedTenants = JSON.parse(localStorage.getItem("tenants") || "[]");
  var deletedIds = [String(bien.propertyId)];
  if (bien.residenceId && !bien.apartment) {
    for (var childIndex = 0; childIndex < destinations.length; childIndex += 1) {
      if (destinations[childIndex].residenceId === bien.residenceId) {
        deletedIds.push(String(destinations[childIndex].propertyId));
      }
    }
  }
  var remainingDestinations = [];
  for (var destinationIndex = 0; destinationIndex < destinations.length; destinationIndex += 1) {
    if (deletedIds.indexOf(String(destinations[destinationIndex].propertyId)) === -1) {
      remainingDestinations.push(destinations[destinationIndex]);
    }
  }
  if (remainingDestinations.length === 0) {
    window.alert("Il faut garder au moins un bien dans le carrousel.");
    return;
  }
  destinations = remainingDestinations;
  for (var deletedIdIndex = 0; deletedIdIndex < deletedIds.length; deletedIdIndex += 1) {
    if (deletedResidenceIds.indexOf(deletedIds[deletedIdIndex]) === -1) {
      deletedResidenceIds.push(deletedIds[deletedIdIndex]);
    }
  }
  localStorage.setItem("deleted_residences", JSON.stringify(deletedResidenceIds));
  var remainingGoods = [];
  for (var goodsIndex = 0; goodsIndex < biensAjoutes.length; goodsIndex += 1) {
    if (deletedIds.indexOf(String(biensAjoutes[goodsIndex].id)) === -1) {
      remainingGoods.push(biensAjoutes[goodsIndex]);
    }
  }
  biensAjoutes = remainingGoods;
  var savedAssociations = JSON.parse(localStorage.getItem(cleAssociationsLocataires) || "{}");
  for (var deletedIndex = 0; deletedIndex < deletedIds.length; deletedIndex += 1) {
    delete savedAssociations[deletedIds[deletedIndex]];
  }
  localStorage.setItem(cleAssociationsLocataires, JSON.stringify(savedAssociations));
  for (var storedTenantIndex = 0; storedTenantIndex < linkedTenants.length; storedTenantIndex += 1) {
    if (deletedIds.indexOf(String(linkedTenants[storedTenantIndex].residencePropertyId)) !== -1 ||
        (bien.residenceId && linkedTenants[storedTenantIndex].residenceId === bien.residenceId)) {
      linkedTenants[storedTenantIndex].residencePropertyId = "";
      linkedTenants[storedTenantIndex].residenceId = null;
      linkedTenants[storedTenantIndex].apartment = "";
    }
  }
  localStorage.setItem("tenants", JSON.stringify(linkedTenants));
  var oldBaseText = localStorage.getItem("immogest_v3_db");
  if (oldBaseText) {
    var oldBase = JSON.parse(oldBaseText);
    if (oldBase && Array.isArray(oldBase.tenants)) {
      for (var baseTenantIndex = 0; baseTenantIndex < oldBase.tenants.length; baseTenantIndex += 1) {
        var oldBaseTenant = oldBase.tenants[baseTenantIndex];
        if (deletedIds.indexOf(String(oldBaseTenant.residencePropertyId)) !== -1 ||
            (bien.residenceId && oldBaseTenant.residenceId === bien.residenceId)) {
          oldBaseTenant.residencePropertyId = "";
          oldBaseTenant.residenceId = null;
          oldBaseTenant.apartment = "";
        }
      }
      localStorage.setItem("immogest_v3_db", JSON.stringify(oldBase));
    }
  }
  localStorage.setItem("residences", JSON.stringify(destinations));
  localStorage.setItem(cleBiensAjoutes, JSON.stringify(biensAjoutes));
  var linkedPaymentText = localStorage.getItem("payments");
  var linkedPayments = [];
  if (linkedPaymentText) linkedPayments = JSON.parse(linkedPaymentText);
  for (var paymentIndex = 0; paymentIndex < linkedPayments.length; paymentIndex += 1) {
    if (deletedIds.indexOf(String(linkedPayments[paymentIndex].propertyId)) !== -1) {
      linkedPayments[paymentIndex].propertyId = "";
    }
  }
  if (linkedPaymentText) localStorage.setItem("payments", JSON.stringify(linkedPayments));
  var linkedInvoiceText = localStorage.getItem("invoices");
  var linkedInvoices = [];
  if (linkedInvoiceText) linkedInvoices = JSON.parse(linkedInvoiceText);
  for (var invoiceIndex = 0; invoiceIndex < linkedInvoices.length; invoiceIndex += 1) {
    if (deletedIds.indexOf(String(linkedInvoices[invoiceIndex].residenceId)) !== -1) {
      linkedInvoices[invoiceIndex].residenceId = "";
    }
  }
  if (linkedInvoiceText) localStorage.setItem("invoices", JSON.stringify(linkedInvoices));
  currentIndex = 0;
  residenceViewDialog.close();
  residenceViewDialog.classList.remove("is-closing");
  afficherAccueil();
}

// Vérifie puis sauvegarde le nouveau bien.
formAjoutBien.addEventListener("submit", function (e) {
  e.preventDefault();
  erreurAjoutBien.textContent = "";
  if (!formAjoutBien.reportValidity()) return;
  var donnees = new FormData(formAjoutBien);
  var optionalCount = function (fieldName) {
    var value = String(donnees.get(fieldName) || "").trim();
    return function () {
      if (value) {
        return Number(value);
      } else {
        return null;
      }
    }();
  };
  var bien = {
    id: editingPropertyId || "bien-ajoute-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    name: String(donnees.get("nom") || "").trim(),
    type: String(donnees.get("type") || "").trim(),
    commune: String(donnees.get("commune") || "").trim(),
    quartier: String(donnees.get("quartier") || "").trim(),
    capacity: Number(donnees.get("capacite")),
    monthlyRent: Number(donnees.get("loyerMensuel")),
    rentDueDay: Number(donnees.get("rentDueDay")),
    currency: "USD",
    chambres: optionalCount("chambres"),
    pieces: optionalCount("pieces"),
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
  if (!Number.isFinite(bien.monthlyRent) || bien.monthlyRent < 0 ||
      (bien.monthlyRent === 0 && (!editingPropertyId ||
        (bien.type !== "Résidence" && bien.type !== "Immeuble")))) {
    erreurAjoutBien.textContent = "Saisissez un loyer mensuel valide. Une résidence sans loyer direct peut rester à zéro.";
    return;
  }
  if (function () {
    var _source52 = [bien.chambres, bien.pieces],
      _result48 = false;
    for (var _index52 = 0; _index52 < _source52.length; _index52++) {
      var _item49 = _source52[_index52];
      var value = _item49;
      var _callbackResult48 = function () {
        return value !== null && (!Number.isSafeInteger(value) || value < 0);
      }();
      if (_callbackResult48) {
        _result48 = true;
        break;
      }
    }
    return _result48;
  }()) {
    erreurAjoutBien.textContent = "Le nombre de chambres et de pièces doit être un entier positif ou nul.";
    return;
  }
  var destinationIndex = -1;
  var oldBien = null;
  if (editingPropertyId) {
    for (var destinationLookupIndex = 0; destinationLookupIndex < destinations.length; destinationLookupIndex += 1) {
      if (String(destinations[destinationLookupIndex].propertyId) === String(editingPropertyId)) {
        destinationIndex = destinationLookupIndex;
        oldBien = destinations[destinationLookupIndex];
      }
    }
    if (!oldBien) {
      erreurAjoutBien.textContent = "Ce bien n’existe plus. Fermez puis rouvrez le formulaire.";
      return;
    }
  }
  if (oldBien) {
    bien.image = oldBien.image;
    bien.fallback = oldBien.fallback;
  } else {
    bien.image = choisirImageMaison();
    if (!bien.image) {
      erreurAjoutBien.textContent = "Toutes les images du dossier maison sont déjà utilisées.";
      return;
    }
    bien.fallback = imageBienDefaut.fallback || imagesMaison[1];
    if (normaliserCheminImage(bien.fallback) === bien.image) {
      bien.fallback = imagesMaison[0];
      if (bien.fallback === bien.image) bien.fallback = imagesMaison[1];
    }
  }

  var biensMisAJour = [];
  var isSavedCustomBien = false;
  for (var bienIndex = 0; bienIndex < biensAjoutes.length; bienIndex += 1) {
    if (String(biensAjoutes[bienIndex].id) === String(bien.id)) {
      isSavedCustomBien = true;
      continue;
    }
    biensMisAJour.push(biensAjoutes[bienIndex]);
  }
  var destination = null;
  if (oldBien) {
    destination = {
      region: bien.commune + " · " + bien.quartier,
      title: bien.name,
      desc: bien.type + " de " + bien.capacity + " logement" +
        (bien.capacity === 1 ? "" : "s") + " à " + bien.quartier + ", " + bien.commune + ".",
      tip: "Adresse complète : " + bien.address,
      propertyId: oldBien.propertyId,
      residenceId: oldBien.residenceId,
      apartment: oldBien.apartment,
      type: bien.type,
      address: bien.address,
      chambres: bien.chambres,
      pieces: bien.pieces,
      capacity: bien.capacity,
      monthlyRent: bien.monthlyRent,
      rentDueDay: bien.rentDueDay,
      currency: bien.currency,
      image: oldBien.image,
      fallback: oldBien.fallback
    };
    destinations[destinationIndex] = destination;
    if (isSavedCustomBien) biensMisAJour.push(bien);
    updateResidenceReferences(oldBien, destination);
    for (var siblingIndex = 0; siblingIndex < destinations.length; siblingIndex += 1) {
      var sibling = destinations[siblingIndex];
      if (siblingIndex === destinationIndex || !oldBien.residenceId ||
          sibling.residenceId !== oldBien.residenceId || !sibling.apartment ||
          sibling.title.indexOf(oldBien.title) !== 0) continue;
      var oldSibling = {
        propertyId: sibling.propertyId,
        title: sibling.title,
        residenceId: sibling.residenceId,
        apartment: sibling.apartment
      };
      var suffix = sibling.title.substring(oldBien.title.length);
      sibling.title = bien.name + suffix;
      sibling.region = destination.region;
      sibling.desc = sibling.desc.replace(oldBien.title, bien.name);
      updateResidenceReferences(oldSibling, sibling);
    }
  } else {
    biensMisAJour.push(bien);
    destination = creerDiapositiveBien(bien, biensMisAJour.length - 1);
    destinations.push(destination);
    destinationIndex = destinations.length - 1;
  }
  // Enregistre les biens et les fiches affichées dans le carrousel.
  localStorage.setItem(cleBiensAjoutes, JSON.stringify(biensMisAJour));
  localStorage.setItem("residences", JSON.stringify(destinations));
  var notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
  notifications.unshift({
    type: "success",
    title: oldBien ? "Bien modifié : " + bien.name : "Nouveau bien ajouté : " + bien.name,
    detail: "Loyer attendu chaque mois le " + bien.rentDueDay + " · " +
      bien.monthlyRent.toLocaleString("fr-FR") + " $ par logement",
    date: new Date().toISOString()
  });
  localStorage.setItem("notifications", JSON.stringify(notifications));
  biensAjoutes = biensMisAJour;
  mettreAJourStatistiquesBiens();
  formAjoutBien.reset();
  editingPropertyId = null;
  fermerModalAjoutBien();
  changerResidence(destinationIndex, true);
});

// Le bouton de recherche amène directement au champ de recherche.
searchBtn.addEventListener("click", function () {
  searchBar.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
  searchInput.focus();
});

// Cherche un bien à partir de son nom, de son quartier ou de sa commune.
function rechercherResidence() {
  var query = searchInput.value.trim().toLowerCase();
  if (!query) return;
  var foundIndex = -1;
  for (var i = 0; i < destinations.length; i += 1) {
    if (destinations[i].title.toLowerCase().indexOf(query) !== -1 ||
        destinations[i].region.toLowerCase().indexOf(query) !== -1) {
      foundIndex = i;
      break;
    }
  }
  if (foundIndex !== -1) {
    changerResidence(foundIndex);
    searchInput.value = "";
  } else {
    alert("Aucune destination trouvée pour : " + searchInput.value);
  }
}
searchGo.addEventListener("click", rechercherResidence);
searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") rechercherResidence();
});

window.addEventListener("storage", function (event) {
  if (event.key === "tenants" || event.key === "biens" ||
      event.key === "residences" || event.key === cleAssociationsLocataires) {
    window.location.reload();
  }
});

// Prépare la page au premier affichage.
mettreAJourStatistiquesBiens();
mettreAJourOccupantsRecents();
preloadImages();
afficherAccueil();
