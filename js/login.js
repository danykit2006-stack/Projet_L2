    document.addEventListener('DOMContentLoaded', () => {
  const carteAuth = document.getElementById('carteAuth');
  const toileVague = document.getElementById('toileVague');
  const ctx = toileVague.getContext('2d');
  const imageVague = new Image();
  imageVague.src = 'images/bglog.png';
  let imageVagueChargee = false;

  imageVague.addEventListener('load', () => {
    imageVagueChargee = true;
  });

  const panneauAccueilConnexion = document.getElementById('accueilConnexion');
  const panneauAccueilInscription = document.getElementById('accueilInscription');
  const panneauFormConnexion = document.getElementById('formConnexion');
  const panneauFormInscription = document.getElementById('formInscription');

  const btnVersInscription = document.getElementById('versInscription');
  const btnVersConnexion = document.getElementById('versConnexion');

  // =========================================================
  // 1. GÉNÉRATEUR DE VAGUE LIQUIDE (FIDÈLE AU CODE DE LA VIDÉO)
  // =========================================================
  function creerVague(nombrePistes = 4) {
    const pistes = [];
    for (let i = 0; i < nombrePistes; i++) {
      pistes.push({
        // Une grande courbure douce + ondulations subtiles qui ne s'annulent jamais
        amplitude: i === 0 ? 0.026 : 0.006 + Math.random() * 0.004,
        frequence: i === 0 ? 1.15 : 2.2 + i * 1.35,
        phase: Math.random() * Math.PI * 2,
        vitesse: (i % 2 === 0 ? 1 : -1) * (0.22 + i * 0.08)
      });
    }

    return function evaluerVague(yNorm, temps) {
      let somme = 0;
      for (const piste of pistes) {
        somme += piste.amplitude * Math.sin(yNorm * Math.PI * piste.frequence + piste.phase + temps * piste.vitesse);
      }
      return somme;
    };
  }

  let evaluerBordure = creerVague(4);

  // État de l'animation de bascule :
  // 0 = Vue Connexion (bloc sable à gauche)
  // 1 = Vue Inscription (bloc sable à droite)
  const etat = {
    modeInscription: false,
    progression: 0,
    cible: 0,
    enCours: false
  };

  // Fonction d'assouplissement fluide (Ease In-Out Quart)
  function easeInOutQuart(t) {
    return t < 0.5
      ? 8 * t * t * t * t
      : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  // Adapter la résolution du canvas aux écrans Retina / HiDPI
  function redimensionnerCanvas() {
    const rect = carteAuth.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    toileVague.width = rect.width * dpr;
    toileVague.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', redimensionnerCanvas);
  redimensionnerCanvas();

  // Boucle de rendu à 60/120 fps
  function dessinerVague(horodatage) {
    const temps = horodatage * 0.001;
    const largeur = carteAuth.clientWidth;
    const hauteur = carteAuth.clientHeight;

    // Interpolation douce vers la cible (0 ou 1)
    const vitesseTransition = 0.014;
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

    const p = easeInOutQuart(etat.progression);

    // Pic d'expansion au milieu de la traversée (p = 0.5) pour recouvrir la carte
    const picRecouvrement = Math.sin(p * Math.PI);

    // Calcul des bornes gauche et droite de la masse sable
    // En mode Connexion (p = 0) : gauche = 0, droite ≈ 0.46
    // Au milieu (p = 0.5) : gauche ≈ 0, droite ≈ 1.08 (recouvre tout l'écran)
    // En mode Inscription (p = 1) : gauche ≈ 0.54, droite = 1.0
    const bordGaucheBase = Math.max(0, (p - 0.32) / 0.68) * 0.54;
    const bordDroitBase = Math.min(1.08, 0.46 + p * 0.62 + picRecouvrement * 0.38);

    // Amplitude de la vague (accentuée pendant le balayage)
    const facteurOndulation = 1 + picRecouvrement * 0.85;

    ctx.clearRect(0, 0, largeur, hauteur);

    ctx.beginPath();

    const segments = 90;

    // 1. Descente le long du bord droit de la vague
    for (let i = 0; i <= segments; i++) {
      const yNorm = i / segments;
      const y = yNorm * hauteur;

      // Courbure naturelle (concave/convexe selon le côté) + sinusoïde vivante
      const arcNaturel = Math.sin(yNorm * Math.PI) * (0.045 * (1 - p));
      const onde = evaluerBordure(yNorm, temps) * facteurOndulation;

      let xNorm = bordDroitBase + arcNaturel + onde;
      // Si on est presque arrivé à droite (mode inscription), on colle proprement au bord droit
      if (p > 0.85) {
        const lissageBord = (p - 0.85) / 0.15;
        xNorm = xNorm * (1 - lissageBord) + 1.02 * lissageBord;
      }

      const x = xNorm * largeur;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    // 2. Remontée le long du bord gauche de la vague
    for (let i = segments; i >= 0; i--) {
      const yNorm = i / segments;
      const y = yNorm * hauteur;

      const arcNaturel = Math.sin(yNorm * Math.PI) * (-0.045 * p);
      const onde = evaluerBordure(1 - yNorm, temps + 1.7) * facteurOndulation;

      let xNorm = bordGaucheBase + arcNaturel + onde;
      // Si on est en mode connexion (p < 0.15), on colle proprement au bord gauche
      if (p < 0.15) {
        const lissageBord = (0.15 - p) / 0.15;
        xNorm = xNorm * (1 - lissageBord) + (-0.02) * lissageBord;
      }

      ctx.lineTo(xNorm * largeur, y);
    }

    ctx.closePath();

    if (imageVagueChargee) {
      ctx.save();
      ctx.clip();

      const echelle = Math.max(
        largeur / imageVague.naturalWidth,
        hauteur / imageVague.naturalHeight
      );
      const largeurImage = imageVague.naturalWidth * echelle;
      const hauteurImage = imageVague.naturalHeight * echelle;
      const xImage = (largeur - largeurImage) / 2;
      const yImage = (hauteur - hauteurImage) / 2;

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
    etat.cible = versInscription ? 1 : 0;
    etat.enCours = true;

    // Génère une nouvelle phase de vague à chaque clic (comme dans le commentaire du code)
    evaluerBordure = creerVague(4);

    carteAuth.classList.add('en-transition');
    carteAuth.classList.toggle('mode-inscription', versInscription);

    // Bascule des textes sur fond sable
    panneauAccueilConnexion.classList.toggle('actif', !versInscription);
    panneauAccueilInscription.classList.toggle('actif', versInscription);

    // Bascule des formulaires au moment où la vague recouvre le centre
    setTimeout(() => {
      panneauFormConnexion.classList.toggle('actif', !versInscription);
      panneauFormInscription.classList.toggle('actif', versInscription);
    }, 420);
  }

  btnVersInscription.addEventListener('click', () => basculerMode(true));
  btnVersConnexion.addEventListener('click', () => basculerMode(false));

  // =========================================================
  // 3. AFFICHER / MASQUER LE MOT DE PASSE
  // =========================================================
  document.querySelectorAll('.bouton-afficher-mdp').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const champ = document.getElementById(bouton.dataset.cible);
      if (!champ) return;

      const estMasque = champ.type === 'password';
      champ.type = estMasque ? 'text' : 'password';
      bouton.textContent = estMasque ? 'MASQUER' : 'AFFICHER';
    });
  });

  // =========================================================
  // 4. GESTION DE LA SOUMISSION DES FORMULAIRES
  // =========================================================
  document.getElementById('formulaireConnexion').addEventListener('submit', (e) => {
    e.preventDefault();
    const bouton = e.target.querySelector('.bouton-primaire');
    const texteOriginal = bouton.textContent;
    bouton.textContent = 'Connexion...';
    setTimeout(() => {
      bouton.textContent = texteOriginal;
    }, 1200);
  });

  document.getElementById('formulaireInscription').addEventListener('submit', (e) => {
    e.preventDefault();
    const bouton = e.target.querySelector('.bouton-primaire');
    const texteOriginal = bouton.textContent;
    bouton.textContent = 'Création de l’espace...';
    setTimeout(() => {
      bouton.textContent = texteOriginal;
    }, 1200);
  });
});