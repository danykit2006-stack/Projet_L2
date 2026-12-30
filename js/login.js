// Gère la connexion, les formulaires et le diaporama de la page.
document.addEventListener("DOMContentLoaded", function () {
  var loginForm = document.getElementById("formulaireConnexion");
  var usernameInput = document.getElementById("champUsername");
  var passwordInput = document.getElementById("champPassword");
  var loginMessage = document.getElementById("messageConnexion");
  var welcomeScreen = document.getElementById("ecranBienvenue");
  var container = document.getElementById("conteneur");
  var switchPanel = document.getElementById("boiteBascule");
  var initialLoginMessage = loginMessage.textContent;
  var redirectTimer;

  // Retire le message d'erreur dès que l'utilisateur corrige sa saisie.
  function clearLoginError(event) {
    event.target.classList.remove("erreur");
    loginMessage.textContent = initialLoginMessage;
    loginMessage.classList.remove("erreur");
  }

  usernameInput.addEventListener("input", clearLoginError);
  passwordInput.addEventListener("input", clearLoginError);

  // Affiche ou masque le mot de passe du champ associé au bouton.
  var visibilityButtons = document.querySelectorAll(".bouton-visibilite");
  for (var visibilityIndex = 0; visibilityIndex < visibilityButtons.length; visibilityIndex += 1) {
    visibilityButtons[visibilityIndex].addEventListener("click", function () {
      var field = this.closest(".champ-mot-de-passe").querySelector("input");
      var isVisible = field.type === "password";
      field.type = isVisible ? "text" : "password";
      this.setAttribute("aria-pressed", String(isVisible));
      this.setAttribute("aria-label", isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe");
      this.querySelector("i").classList.toggle("fa-eye", !isVisible);
      this.querySelector("i").classList.toggle("fa-eye-slash", isVisible);
    });
  }

  // Vérifie les identifiants puis affiche l'écran de bienvenue.
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var username = usernameInput.value.trim().toLowerCase();
    var password = passwordInput.value;
    if (username === "dayan" && password === "Smash") {
      loginForm.setAttribute("aria-busy", "true");
      welcomeScreen.classList.add("visible");
      welcomeScreen.setAttribute("aria-hidden", "false");
      redirectTimer = window.setTimeout(function () {
        window.location.assign("bg.html");
      }, 3000);
      return;
    }

    usernameInput.classList.add("erreur");
    passwordInput.classList.add("erreur");
    loginMessage.textContent = "Nom d'utilisateur ou mot de passe incorrect.";
    loginMessage.classList.add("erreur");
  });

  // Réinitialise l'écran de bienvenue si la page revient dans l'historique.
  window.addEventListener("pageshow", function () {
    window.clearTimeout(redirectTimer);
    welcomeScreen.classList.remove("visible");
    welcomeScreen.setAttribute("aria-hidden", "true");
    loginForm.removeAttribute("aria-busy");
  });

  // Bascule entre le formulaire de connexion et celui d'inscription.
  var signupButton = document.getElementById("btnInscription");
  var loginButton = document.getElementById("btnConnexion");

  signupButton.addEventListener("click", function () {
    switchPanel.classList.remove("vers-gauche");
    switchPanel.classList.add("vers-droite");
    container.classList.add("actif");
  });

  loginButton.addEventListener("click", function () {
    switchPanel.classList.remove("vers-droite");
    switchPanel.classList.add("vers-gauche");
    container.classList.remove("actif");
  });

  var slides = document.querySelectorAll(".diapo");
  var indicators = document.querySelectorAll(".indicateurs-diapo .point");
  var activeSlide = 0;
  var slideTimer;

  // Met à jour la diapositive active et son indicateur.
  function showSlide(index) {
    for (var i = 0; i < slides.length; i += 1) {
      slides[i].classList.toggle("visible", i === index);
    }
    for (var indicatorIndex = 0; indicatorIndex < indicators.length; indicatorIndex += 1) {
      indicators[indicatorIndex].classList.toggle("actif", indicatorIndex === index);
    }
    activeSlide = index;
  }

  // Lance le changement automatique des images.
  function startSlideshow() {
    if (slides.length < 2) return;
    slideTimer = window.setInterval(function () {
      showSlide((activeSlide + 1) % slides.length);
    }, 5500);
  }

  for (var pointIndex = 0; pointIndex < indicators.length; pointIndex += 1) {
    indicators[pointIndex].addEventListener("click", function () {
      var selectedIndex = Number(this.getAttribute("data-index"));
      if (selectedIndex < 0 || selectedIndex >= slides.length) return;
      showSlide(selectedIndex);
      window.clearInterval(slideTimer);
      startSlideshow();
    });
  }
  startSlideshow();

  // Signale que l'inscription nécessite encore un service dédié.
  var signupForm = document.querySelector(".boite-formulaire.inscription form");
  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var subtitle = signupForm.querySelector(".sous-titre-form");
    subtitle.textContent = "La création de compte nécessite un service d'inscription.";
    subtitle.classList.add("erreur");
  });
});
