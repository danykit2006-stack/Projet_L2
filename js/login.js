document.addEventListener('DOMContentLoaded', function () {
  var carteAuth = document.getElementById('carteAuth');
  var toileVague = document.getElementById('toileVague');
  var ctx = toileVague.getContext('2d');
  var imageVague = new Image();
  imageVague.src = 'images/bglog.png';
  var imageVagueChargee = false;
  imageVague.addEventListener('load', function () {
    imageVagueChargee = true;
  });
  var panneauAccueilConnexion = document.getElementById('accueilConnexion');
  var panneauAccueilInscription = document.getElementById('accueilInscription');
  var panneauFormConnexion = document.getElementById('formConnexion');
  var panneauFormInscription = document.getElementById('formInscription');
  var btnVersInscription = document.getElementById('versInscription');
  var btnVersConnexion = document.getElementById('versConnexion');

  // =========================================================
  // 1. GÉNÉRATEUR DE VAGUE LIQUIDE (FIDÈLE AU CODE DE LA VIDÉO)
  // =========================================================
  function creerVague(nombrePistes) {
    if (nombrePistes === undefined) nombrePistes = 4;
    var pistes = [];
    for (var i = 0; i < nombrePistes; i++) {
      var amplitude = 0.006 + Math.random() * 0.004;
      var frequence = 2.2 + i * 1.35;
      var direction = -1;
      if (i === 0) {
        amplitude = 0.026;
        frequence = 1.15;
      }
      if (i % 2 === 0) direction = 1;
      pistes.push({
        // Une grande courbure douce + ondulations subtiles qui ne s'annulent jamais
        amplitude: amplitude,
        frequence: frequence,
        phase: Math.random() * Math.PI * 2,
        vitesse: direction * (0.22 + i * 0.08)
      });
    }
    return function evaluerVague(yNorm, temps) {
      var somme = 0;
      var _source = pistes;
      for (var _index = 0; _index < _source.length; _index++) {
        var piste = _source[_index];
        somme += piste.amplitude * Math.sin(yNorm * Math.PI * piste.frequence + piste.phase + temps * piste.vitesse);
      }
      return somme;
    };
  }
  var evaluerBordure = creerVague(4);

  // État de l'animation de bascule :
  // 0 = Vue Connexion (bloc sable à gauche)
  // 1 = Vue Inscription (bloc sable à droite)
  var etat = {
    modeInscription: false,
    progression: 0,
    cible: 0,
    enCours: false
  };

  // Fonction d'assouplissement fluide (Ease In-Out Quart)
  function easeInOutQuart(t) {
    if (t < 0.5) return 8 * t * t * t * t;
    return 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  // Adapter la résolution du canvas aux écrans Retina / HiDPI
  function redimensionnerCanvas() {
    var rect = carteAuth.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    toileVague.width = rect.width * dpr;
    toileVague.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', redimensionnerCanvas);
  redimensionnerCanvas();

  // Boucle de rendu à 60/120 fps
  function dessinerVague(horodatage) {
    var temps = horodatage * 0.001;
    var largeur = carteAuth.clientWidth;
    var hauteur = carteAuth.clientHeight;

    // Interpolation douce vers la cible (0 ou 1)
    var vitesseTransition = 0.014;
    if (Math.abs(etat.cible - etat.progression) > 0.0005) {
      if (etat.cible > etat.progression) {
        etat.progression = Math.min(etat.cible, etat.progression + vitesseTransition);
      } else {
        etat.progression = Math.max(etat.cible, etat.progression - vitesseTransition);
      }
    } else {
      etat.progression = etat.cible;
      if (etat.enCours) {
        etat.enCours = false;
        carteAuth.classList.remove('en-transition');
      }
    }
    var p = easeInOutQuart(etat.progression);

    // Pic d'expansion au milieu de la traversée (p = 0.5) pour recouvrir la carte
    var picRecouvrement = Math.sin(p * Math.PI);

    // Calcul des bornes gauche et droite de la masse sable
    // En mode Connexion (p = 0) : gauche = 0, droite ≈ 0.46
    // Au milieu (p = 0.5) : gauche ≈ 0, droite ≈ 1.08 (recouvre tout l'écran)
    // En mode Inscription (p = 1) : gauche ≈ 0.54, droite = 1.0
    var bordGaucheBase = Math.max(0, (p - 0.32) / 0.68) * 0.54;
    var bordDroitBase = Math.min(1.08, 0.46 + p * 0.62 + picRecouvrement * 0.38);

    // Amplitude de la vague (accentuée pendant le balayage)
    var facteurOndulation = 1 + picRecouvrement * 0.85;
    ctx.clearRect(0, 0, largeur, hauteur);
    ctx.beginPath();
    var segments = 90;

    // 1. Descente le long du bord droit de la vague
    for (var i = 0; i <= segments; i++) {
      var yNorm = i / segments;
      var y = yNorm * hauteur;

      // Courbure naturelle (concave/convexe selon le côté) + sinusoïde vivante
      var arcNaturel = Math.sin(yNorm * Math.PI) * (0.045 * (1 - p));
      var onde = evaluerBordure(yNorm, temps) * facteurOndulation;
      var xNorm = bordDroitBase + arcNaturel + onde;
      // Si on est presque arrivé à droite (mode inscription), on colle proprement au bord droit
      if (p > 0.85) {
        var lissageBord = (p - 0.85) / 0.15;
        xNorm = xNorm * (1 - lissageBord) + 1.02 * lissageBord;
      }
      var x = xNorm * largeur;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    // 2. Remontée le long du bord gauche de la vague
    for (var _i = segments; _i >= 0; _i--) {
      var _yNorm = _i / segments;
      var _y = _yNorm * hauteur;
      var _arcNaturel = Math.sin(_yNorm * Math.PI) * (-0.045 * p);
      var _onde = evaluerBordure(1 - _yNorm, temps + 1.7) * facteurOndulation;
      var _xNorm = bordGaucheBase + _arcNaturel + _onde;
      // Si on est en mode connexion (p < 0.15), on colle proprement au bord gauche
      if (p < 0.15) {
        var _lissageBord = (0.15 - p) / 0.15;
        _xNorm = _xNorm * (1 - _lissageBord) + -0.02 * _lissageBord;
      }
      ctx.lineTo(_xNorm * largeur, _y);
    }
    ctx.closePath();
    if (imageVagueChargee) {
      ctx.save();
      ctx.clip();
      var echelle = Math.max(largeur / imageVague.naturalWidth, hauteur / imageVague.naturalHeight);
      var largeurImage = imageVague.naturalWidth * echelle;
      var hauteurImage = imageVague.naturalHeight * echelle;
      var xImage = (largeur - largeurImage) / 2;
      var yImage = (hauteur - hauteurImage) / 2;
      ctx.drawImage(imageVague, xImage, yImage, largeurImage, hauteurImage);
      ctx.restore();
    }
    requestAnimationFrame(dessinerVague);
  }
  requestAnimationFrame(dessinerVague);

  // =========================================================
  // 2. BASCULE ENTRE CONNEXION ET INSCRIPTION
  // =========================================================
  function basculerMode(versInscription) {
    if (etat.modeInscription === versInscription) return;
    etat.modeInscription = versInscription;
    etat.cible = 0;
    if (versInscription) etat.cible = 1;
    etat.enCours = true;

    // Génère une nouvelle phase de vague à chaque clic (comme dans le commentaire du code)
    evaluerBordure = creerVague(4);
    carteAuth.classList.add('en-transition');
    carteAuth.classList.toggle('mode-inscription', versInscription);

    // Bascule des textes sur fond sable
    panneauAccueilConnexion.classList.toggle('actif', !versInscription);
    panneauAccueilInscription.classList.toggle('actif', versInscription);

    // Bascule des formulaires au moment où la vague recouvre le centre
    setTimeout(function () {
      panneauFormConnexion.classList.toggle('actif', !versInscription);
      panneauFormInscription.classList.toggle('actif', versInscription);
    }, 420);
  }
  btnVersInscription.addEventListener('click', function () {
    return basculerMode(true);
  });
  btnVersConnexion.addEventListener('click', function () {
    return basculerMode(false);
  });

  // =========================================================
  // 3. AFFICHER / MASQUER LE MOT DE PASSE
  // =========================================================
  var boutonsAfficherMdp = document.querySelectorAll('.bouton-afficher-mdp');
  for (var boutonIndex = 0; boutonIndex < boutonsAfficherMdp.length; boutonIndex += 1) {
    var boutonAffichage = boutonsAfficherMdp[boutonIndex];
    boutonAffichage.addEventListener('click', function () {
      var champ = document.getElementById(this.dataset.cible);
      if (!champ) return;
      var estMasque = champ.type === 'password';
      if (estMasque) {
        champ.type = 'text';
        this.textContent = 'MASQUER';
      } else {
        champ.type = 'password';
        this.textContent = 'AFFICHER';
      }
    });
  }

  // =========================================================
  // 4. GESTION DE LA SOUMISSION DES FORMULAIRES
  // =========================================================
  var formulaireConnexion = document.getElementById('formulaireConnexion');
  var champUsername = document.getElementById('usernameConnexion');
  var champMdp = document.getElementById('mdpConnexion');
  var messageConnexion = document.getElementById('messageConnexion');
  var boutonConnexion = document.getElementById('boutonConnexion');
  var texteInitialConnexion = messageConnexion.textContent;
  champUsername.addEventListener('input', effacerErreurConnexion);
  champMdp.addEventListener('input', effacerErreurConnexion);
  function effacerErreurConnexion(event) {
    event.target.classList.remove('erreur');
    messageConnexion.textContent = texteInitialConnexion;
    messageConnexion.classList.remove('erreur');
  }
  function verifierConnexion() {
    var champUser = champUsername.value.trim().toLowerCase();
    var champPass = champMdp.value;
    if (champUser === 'dayan' && champPass === 'Smash') {
      window.location.assign('./bg.html');
      return;
    }
    champUsername.classList.add('erreur');
    champMdp.classList.add('erreur');
    messageConnexion.textContent = "Nom d'utilisateur ou mot de passe incorrect.";
    messageConnexion.classList.add('erreur');
  }
  boutonConnexion.addEventListener('click', function (e) {
    e.preventDefault();
    verifierConnexion();
  });
  formulaireConnexion.addEventListener('submit', function (e) {
    e.preventDefault();
    verifierConnexion();
  });
  document.getElementById('formulaireInscription').addEventListener('submit', function (e) {
    e.preventDefault();
    var bouton = e.target.querySelector('.bouton-primaire');
    var texteOriginal = bouton.textContent;
    bouton.textContent = 'Création de l’espace...';
    setTimeout(function () {
      bouton.textContent = texteOriginal;
    }, 1200);
  });
});
