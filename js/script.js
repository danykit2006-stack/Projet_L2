    // Éléments utilisés par la connexion
        var formulaireConnexion = document.getElementById('formulaireConnexion');
        var champUsername = document.getElementById('champUsername');
        var champPassword = document.getElementById('champPassword');
        var messageConnexion = document.getElementById('messageConnexion');
        var ecranBienvenue = document.getElementById('ecranBienvenue');
        var texteInitialConnexion = messageConnexion.textContent;
        var temporisationRedirection;

        // Remet l'écran de connexion dans son état initial
        function reinitialiserEcranBienvenue() {
            ecranBienvenue.classList.remove('visible');
            ecranBienvenue.setAttribute('aria-hidden', 'true');
            formulaireConnexion.removeAttribute('aria-busy');
            var elements = document.querySelectorAll('.bouton, .champ-saisie input');
            for (var i = 0; i < elements.length; i++) {
                elements[i].disabled = false;
            }
        }

        window.addEventListener('pageshow', function() {
            clearTimeout(temporisationRedirection);
            reinitialiserEcranBienvenue();
        });

        function gererSaisie(champ) {
            champ.addEventListener('input', function() {
                champ.classList.remove('erreur');
                messageConnexion.textContent = texteInitialConnexion;
                messageConnexion.classList.remove('erreur');
            });
        }

        gererSaisie(champUsername);
        gererSaisie(champPassword);

        formulaireConnexion.addEventListener('submit', function(e) {
            e.preventDefault();
            var champUser = champUsername.value.trim().toLowerCase();
            var champPass = champPassword.value;

            if (champUser === 'dayan' && champPass === 'smash') {
                formulaireConnexion.setAttribute('aria-busy', 'true');
                ecranBienvenue.classList.add('visible');
                ecranBienvenue.setAttribute('aria-hidden', 'false');
                var elements = document.querySelectorAll('.bouton, .champ-saisie input');
                for (var i = 0; i < elements.length; i++) {
                    elements[i].disabled = true;
                }
                temporisationRedirection = setTimeout(function() {
                    window.location.href = 'bg.html';
                }, 3000);
                return;
            }

            champUsername.classList.add('erreur');
            champPassword.classList.add('erreur');
            messageConnexion.textContent = "Nom d'utilisateur ou mot de passe incorrect.";
            messageConnexion.classList.add('erreur');
        });

        // Gestion du changement entre connexion et inscription
        var conteneur = document.getElementById('conteneur');
        var boiteBascule = document.getElementById('boiteBascule');
        var btnInscription = document.getElementById('btnInscription');
        var btnConnexion = document.getElementById('btnConnexion');

        btnInscription.addEventListener('click', function() {
            boiteBascule.classList.remove('vers-gauche');
            boiteBascule.classList.add('vers-droite');
            conteneur.classList.add('actif');
        });

        btnConnexion.addEventListener('click', function() {
            boiteBascule.classList.remove('vers-droite');
            boiteBascule.classList.add('vers-gauche');
            conteneur.classList.remove('actif');
        });

        // Diaporama simple
        var diapos = document.querySelectorAll('.diapo');
        var points = document.querySelectorAll('.point');
        var indexActuel = 0;
        var intervalleDiapo;

        function afficherDiapo(index) {
            for (var i = 0; i < diapos.length; i++) {
                diapos[i].classList.toggle('visible', i === index);
            }
            for (var i = 0; i < points.length; i++) {
                points[i].classList.toggle('actif', i === index);
            }
            indexActuel = index;
        }

        function diapoSuivante() {
            var prochainIndex = (indexActuel + 1) % diapos.length;
            afficherDiapo(prochainIndex);
        }

        function demarrerDiaporama() {
            intervalleDiapo = setInterval(diapoSuivante, 5500);
        }

        for (var i = 0; i < points.length; i++) {
            points[i].addEventListener('click', function() {
                var indexChoisi = Number(this.getAttribute('data-index'));
                afficherDiapo(indexChoisi);
                clearInterval(intervalleDiapo);
                demarrerDiaporama();
            });
        }

        demarrerDiaporama();