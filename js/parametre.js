// Gère le profil local, les préférences et le panneau des paramètres.
(function () {
  'use strict';

  // Références DOM principales
  var appShell = document.getElementById('appShell');
  var heroPane = document.getElementById('heroPane');
  var navDrawer = document.getElementById('navDrawer');
  var closeDrawerBtn = document.getElementById('closeDrawerBtn');
  var reopenDrawerBtn = document.getElementById('reopenDrawerBtn');
  var navLinks = document.querySelectorAll('.nav-link');
  var profileEditBtn = document.getElementById('profileEditBtn');
  var navListContainer = document.getElementById('navListContainer');
  var drawerFooter = document.querySelector('.drawer-footer');
  var drawerDetail = document.getElementById('drawerDetail');
  var detailBackBtn = document.getElementById('detailBackBtn');
  var detailEyebrow = document.getElementById('detailEyebrow');
  var detailTitle = document.getElementById('detailTitle');
  var detailBody = document.getElementById('detailBody');

  // Contrôles du pied de navigation
  var langToggleBtn = document.getElementById('langToggleBtn');
  var langPopover = document.getElementById('langPopover');
  var currentLangLabel = document.getElementById('currentLangLabel');
  var motionToggleBtn = document.getElementById('motionToggleBtn');
  var motionPopover = document.getElementById('motionPopover');
  var toggleParallaxOption = document.getElementById('toggleParallaxOption');
  var parallaxDot = document.getElementById('parallaxDot');
  var resetViewOption = document.getElementById('resetViewOption');

  // Toast
  var toastEl = document.getElementById('toast');

  // Textes d'annonce & statut
  var announcementText = document.getElementById('announcementText');
  var heroStatusMain = document.getElementById('heroStatusMain');
  var heroStatusSub = document.getElementById('heroStatusSub');
  var profileDisplayName = document.getElementById('profileDisplayName');
  var profileDisplayEmail = document.getElementById('profileDisplayEmail');
  var toastTimer = null;
  var parallaxEnabled = true;
  var translations = {
    fr: {
      banner: 'PARAMÈTRES DU COMPTE · GÉREZ VOTRE ESPACE PROPIFY',
      statusMain: 'VOTRE ESPACE DE GESTION',
      statusSub: 'PROFIL ET PRÉFÉRENCES',
      profileButtonLabel: 'Modifier le profil',
      labels: {
        profil: 'Mon profil',
        notifications: 'Notifications',
        securite: 'Sécurité du compte',
        preferences: 'Préférences',
        residences: 'Résidences',
        archives: 'Archives et données'
      }
    }
  };
  // Contenu des vues affichées dans le panneau de détails.
  var sectionDetails = {
    notifications: {
      eyebrow: 'VOTRE ACTIVITÉ',
      title: 'Notifications',
      bodyHtml: "\n            <p class=\"detail-intro\">Configurez les alertes importantes, les canaux de réception et la fréquence des rappels.</p>\n            <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections des notifications\">\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"alerts\" role=\"tab\" aria-selected=\"true\">Alertes</button>\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"frequency\" role=\"tab\" aria-selected=\"false\">Fréquence</button>\n            </div>\n            <section class=\"detail-panel\" data-detail-panel=\"alerts\">\n              <div class=\"detail-grid\">\n                <div class=\"detail-card\"><h3>Alertes immobilières</h3><p>Suivez les loyers, les compteurs, les réparations et les nouveaux dossiers.</p></div>\n                <div class=\"detail-card\"><h3>Canaux</h3><p>Activez les notifications dans l’application ou les alertes par e-mail.</p></div>\n              </div>\n              <div class=\"settings-switch-list\">\n                <label class=\"settings-switch\"><span>Rappels de loyers et paiements</span><input type=\"checkbox\" data-notification-setting=\"loyers\"></label>\n                <label class=\"settings-switch\"><span>Relevés des compteurs</span><input type=\"checkbox\" data-notification-setting=\"compteurs\"></label>\n                <label class=\"settings-switch\"><span>Interventions et réparations</span><input type=\"checkbox\" data-notification-setting=\"reparations\"></label>\n                <label class=\"settings-switch\"><span>Nouveaux documents et archives</span><input type=\"checkbox\" data-notification-setting=\"archives\"></label>\n                <label class=\"settings-switch\"><span>Résumé hebdomadaire par e-mail</span><input type=\"checkbox\" data-notification-setting=\"resume\"></label>\n              </div>\n            </section>\n            <section class=\"detail-panel\" data-detail-panel=\"frequency\">\n              <form class=\"settings-form\" id=\"notificationFrequencyForm\">\n                <h3>Fréquence des rappels</h3>\n                <label>Quand recevoir les rappels\n                  <select name=\"frequency\">\n                    <option value=\"instant\">Instantanément</option>\n                    <option value=\"daily\">Résumé quotidien</option>\n                    <option value=\"weekly\">Résumé hebdomadaire</option>\n                  </select>\n                </label>\n                <button class=\"settings-submit\" type=\"submit\">Enregistrer la fréquence</button>\n              </form>\n            </section>"
    },
    securite: {
      eyebrow: 'PROTECTION DU COMPTE',
      title: 'Sécurité du compte',
      bodyHtml: "\n            <p class=\"detail-intro\">Renforcez la protection de votre espace Propify et contrôlez les méthodes de connexion.</p>\n            <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections de sécurité\">\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"overview\" role=\"tab\" aria-selected=\"true\">Aperçu</button>\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"password\" role=\"tab\" aria-selected=\"false\">Mot de passe</button>\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"sessions\" role=\"tab\" aria-selected=\"false\">Sessions</button>\n            </div>\n            <section class=\"detail-panel\" data-detail-panel=\"overview\">\n              <div class=\"security-status\"><div><strong>Protection du compte</strong><p id=\"passwordStatusText\">Aucun mot de passe local configuré</p></div><span id=\"passwordStatusBadge\">À CONFIGURER</span></div>\n              <div class=\"detail-grid\">\n                <div class=\"detail-card\"><h3>Dernière connexion</h3><p>Cette session a été ouverte récemment sur cet appareil.</p></div>\n                <div class=\"detail-card\"><h3>Connexion à deux étapes</h3><p>Option recommandée pour protéger les données immobilières.</p></div>\n              </div>\n            </section>\n            <section class=\"detail-panel\" data-detail-panel=\"password\">\n              <form class=\"settings-form\" id=\"passwordForm\">\n                <h3>Changer le mot de passe</h3>\n                <label>Mot de passe actuel<input name=\"currentPassword\" type=\"password\" autocomplete=\"current-password\" required></label>\n                <label>Nouveau mot de passe<input name=\"newPassword\" type=\"password\" minlength=\"8\" autocomplete=\"new-password\" required></label>\n                <label>Confirmer le nouveau mot de passe<input name=\"confirmPassword\" type=\"password\" minlength=\"8\" autocomplete=\"new-password\" required></label>\n                <p class=\"form-error\" id=\"passwordError\" role=\"alert\"></p>\n                <button class=\"settings-submit\" type=\"submit\">Modifier le mot de passe</button>\n              </form>\n            </section>\n            <section class=\"detail-panel\" data-detail-panel=\"sessions\">\n              <h3>Sessions et accès</h3>\n              <label class=\"settings-switch\"><span>Déconnexion automatique après 30 minutes</span><input type=\"checkbox\" data-security-setting=\"autoLogout\"></label>\n              <label class=\"settings-switch\"><span>Demander confirmation avant les actions sensibles</span><input type=\"checkbox\" data-security-setting=\"confirmActions\"></label>\n            </section>"
    },
    preferences: {
      eyebrow: 'PERSONNALISATION',
      title: 'Préférences',
      bodyHtml: "\n            <p class=\"detail-intro\">Adaptez l’affichage, la langue, les animations et la présentation de votre espace.</p>\n            <form class=\"settings-form\" id=\"preferencesForm\">\n              <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections des préférences\">\n                <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"display\" role=\"tab\" aria-selected=\"true\">Affichage</button>\n                <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"start\" role=\"tab\" aria-selected=\"false\">Démarrage</button>\n              </div>\n              <section class=\"detail-panel\" data-detail-panel=\"display\">\n                <div class=\"detail-grid\">\n                  <div class=\"detail-card\"><h3>Langue</h3><p>Français est actuellement la langue de l’interface.</p></div>\n                  <div class=\"detail-card\"><h3>Affichage</h3><p>Vous pouvez réduire les animations depuis le menu Affichage.</p></div>\n                </div>\n                <label>Format des dates\n                  <select name=\"dateFormat\"><option value=\"fr\">JJ/MM/AAAA</option><option value=\"iso\">AAAA-MM-JJ</option></select>\n                </label>\n                <label>Format des montants\n                  <select name=\"currency\"><option value=\"eur\">Euro (€)</option><option value=\"usd\">USD ($)</option></select>\n                </label>\n              </section>\n              <section class=\"detail-panel\" data-detail-panel=\"start\">\n                <label>Page d’accueil\n                  <select name=\"homePage\"><option value=\"bg.html\">Tableau de bord</option><option value=\"residences.html\">Résidences</option><option value=\"archives.html\">Archives</option></select>\n                </label>\n                <label class=\"settings-switch\"><span>Afficher les conseils dans l’interface</span><input type=\"checkbox\" name=\"tips\"></label>\n              </section>\n              <button class=\"settings-submit\" type=\"submit\">Enregistrer les préférences</button>\n            </form>"
    },
    residences: {
      eyebrow: 'GESTION IMMOBILIÈRE',
      title: 'Résidences',
      bodyHtml: "\n            <p class=\"detail-intro\">Vue détaillée du portefeuille immobilier, des logements et de leur occupation.</p>\n            <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections des résidences\">\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"overview\" role=\"tab\" aria-selected=\"true\">Vue d’ensemble</button>\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"management\" role=\"tab\" aria-selected=\"false\">Gestion</button>\n            </div>\n            <section class=\"detail-panel\" data-detail-panel=\"overview\">\n              <div class=\"detail-grid\">\n                <div class=\"detail-card detail-stat\"><span>Résidences</span><strong data-residence-stat=\"residences\">—</strong></div>\n                <div class=\"detail-card detail-stat\"><span>Logements</span><strong data-residence-stat=\"capacity\">—</strong></div>\n                <div class=\"detail-card detail-stat\"><span>Occupés</span><strong data-residence-stat=\"occupied\">—</strong></div>\n                <div class=\"detail-card detail-stat\"><span>Disponibles</span><strong data-residence-stat=\"available\">—</strong></div>\n              </div>\n            </section>\n            <section class=\"detail-panel\" data-detail-panel=\"management\">\n              <h3>Gestion du portefeuille</h3>\n              <p>Ajoutez une résidence, suivez les logements, associez les locataires et consultez les informations d’occupation.</p>\n              <p><a class=\"settings-link\" href=\"residences.html\">Ouvrir la gestion des résidences →</a></p>\n            </section>"
    },
    archives: {
      eyebrow: 'DOCUMENTS DE GESTION',
      title: 'Archives et données',
      bodyHtml: "\n            <p class=\"detail-intro\">Consultez les documents enregistrés, sauvegardez les données et gérez la conservation.</p>\n            <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections des archives\">\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"documents\" role=\"tab\" aria-selected=\"true\">Documents</button>\n              <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"data\" role=\"tab\" aria-selected=\"false\">Données</button>\n            </div>\n            <section class=\"detail-panel\" data-detail-panel=\"documents\">\n              <div class=\"detail-grid\">\n                <div class=\"detail-card\"><h3>Quittances</h3><p>Retrouvez les quittances de loyer par locataire et par période.</p></div>\n                <div class=\"detail-card\"><h3>Historique des paiements</h3><p>Consultez les paiements enregistrés et les soldes.</p></div>\n                <div class=\"detail-card\"><h3>Conservation</h3><p>Organisez les documents par année et par résidence.</p></div>\n              </div>\n              <p><a class=\"settings-link\" href=\"archives.html\">Ouvrir les archives complètes →</a></p>\n            </section>\n            <section class=\"detail-panel\" data-detail-panel=\"data\">\n              <h3>Actions sur les données</h3>\n              <p>Les informations sont enregistrées dans ce navigateur. Exportez-les avant de changer d’appareil.</p>\n              <button type=\"button\" class=\"settings-submit\" id=\"exportDataBtn\">Exporter les données locales</button>\n            </section>"
    }
  };

  // Afficher une notification temporaire
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2800);
  }
  // Enregistre ou relit une préférence dans le navigateur.
  function saveLocalSetting(key, value) {
    window.localStorage.setItem(key, value);
    return true;
  }
  function readLocalSetting(key, fallback) {
    var value = window.localStorage.getItem(key);
    if (value === null) return fallback;
    return value;
  }
  // Valeurs utilisées si aucun profil n'a encore été enregistré.
  var profile = {
    name: 'Gestionnaire',
    email: '',
    phone: '',
    role: 'Bailleur',
    company: 'Propify',
    address: '',
    propertiesCount: '',
    bio: ''
  };
  var savedProfile = JSON.parse(window.localStorage.getItem('immogest.profile') || 'null');
  if (savedProfile && typeof savedProfile === 'object') {
    if (typeof savedProfile.name === 'string' && savedProfile.name.trim()) profile.name = savedProfile.name;
    if (typeof savedProfile.email === 'string') profile.email = savedProfile.email;
    if (typeof savedProfile.phone === 'string') profile.phone = savedProfile.phone;
    if (typeof savedProfile.role === 'string') profile.role = savedProfile.role;
    if (typeof savedProfile.company === 'string') profile.company = savedProfile.company;
    if (typeof savedProfile.address === 'string') profile.address = savedProfile.address;
    if (typeof savedProfile.propertiesCount === 'string') profile.propertiesCount = savedProfile.propertiesCount;
    if (typeof savedProfile.bio === 'string') profile.bio = savedProfile.bio;
  }
  profileDisplayName.textContent = profile.name;
  profileDisplayEmail.textContent = profile.email || 'GESTIONNAIRE · ESPACE PERSONNEL';
  parallaxEnabled = readLocalSetting('immogest.motion-enabled', 'true') !== 'false';
  document.body.classList.toggle('reduced-motion', !parallaxEnabled);
  window.setTimeout(function () {
    navDrawer.classList.remove('initial-opening');
  }, 850);
  if (parallaxEnabled) {
    parallaxDot.style.display = 'inline-block';
    toggleParallaxOption.querySelector('span:first-child').textContent = 'Animations activées';
  } else {
    parallaxDot.style.display = 'none';
    toggleParallaxOption.querySelector('span:first-child').textContent = 'Animations réduites';
  }

  // Afficher un onglet détaillé dans la partie droite
  // Affiche une section du panneau et prépare ses onglets.
  function openDetailView(detail) {
    detailEyebrow.textContent = detail.eyebrow;
    detailTitle.textContent = detail.title;
    detailBody.classList.remove('is-tabbed');
    detailBody.innerHTML = detail.bodyHtml;
    detailBody.scrollTop = 0;
    navListContainer.hidden = true;
    drawerFooter.hidden = true;
    drawerDetail.hidden = false;
    navDrawer.classList.add('detail-active');
    bindDetailTabs();
    detailBackBtn.focus();
  }
  // Relie chaque onglet au panneau de contenu correspondant.
  function bindDetailTabs() {
    var tabs = detailBody.querySelectorAll('[data-detail-tab]');
    var panels = detailBody.querySelectorAll('[data-detail-panel]');
    if (!tabs.length || !panels.length) return;
    detailBody.classList.add('is-tabbed');
    var activateTab = function (tabName) {
      (function () {
        var _source = tabs;
        for (var _index = 0; _index < _source.length; _index++) {
          var _item = _source[_index];
          var _index = _index;
          var _source = _source;
          (function () {
            var tab = _item;
            (function () {
              var active = tab.dataset.detailTab === tabName;
              tab.classList.toggle('is-active', active);
              tab.setAttribute('aria-selected', String(active));
            })();
          })();
        }
      })();
      (function () {
        var _source2 = panels;
        for (var _index2 = 0; _index2 < _source2.length; _index2++) {
          var _item2 = _source2[_index2];
          var _index2 = _index2;
          var _source2 = _source2;
          (function () {
            var panel = _item2;
            (function () {
              panel.classList.toggle('is-active', panel.dataset.detailPanel === tabName);
            })();
          })();
        }
      })();
    };
    (function () {
      var _source3 = tabs;
      for (var _index3 = 0; _index3 < _source3.length; _index3++) {
        var _item3 = _source3[_index3];
        var _index3 = _index3;
        var _source3 = _source3;
        (function () {
          var tab = _item3;
          (function () {
            tab.addEventListener('click', function () {
              return activateTab(tab.dataset.detailTab);
            });
          })();
        })();
      }
    })();
    activateTab(tabs[0].dataset.detailTab);
  }
  // Revient à la navigation et remet le focus sur le lien actif.
  function returnToNavigation() {
    drawerDetail.hidden = true;
    navDrawer.classList.remove('detail-active');
    navListContainer.hidden = false;
    drawerFooter.hidden = false;
    var activeLink = function () {
      var _source4 = navLinks,
        _result4 = undefined;
      for (var _index4 = 0; _index4 < _source4.length; _index4++) {
        var _item4 = _source4[_index4];
        var link = _item4;
        var _callbackResult4 = function () {
          return link.classList.contains('is-active');
        }();
        if (_callbackResult4) {
          _result4 = _item4;
          break;
        }
      }
      return _result4;
    }();
    if (activeLink) activeLink.focus();
  }

  // Fermer les popovers du bas
  function closeAllPopovers() {
    langPopover.classList.remove('open');
    motionPopover.classList.remove('open');
    langToggleBtn.setAttribute('aria-expanded', 'false');
    motionToggleBtn.setAttribute('aria-expanded', 'false');
  }
  // Affiche le formulaire de profil et enregistre ses champs.
  function openProfileDetail() {
    openDetailView({
      eyebrow: 'PROFIL GESTIONNAIRE',
      title: 'Modifier le profil',
      bodyHtml: "\n            <form class=\"settings-form\" id=\"profileForm\">\n              <p class=\"detail-intro\">Complétez votre fiche bailleur et les informations utilisées dans votre espace.</p>\n              <div class=\"detail-tabs\" role=\"tablist\" aria-label=\"Sections du profil\">\n                <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"identity\" role=\"tab\" aria-selected=\"true\">Identité</button>\n                <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"portfolio\" role=\"tab\" aria-selected=\"false\">Portefeuille</button>\n                <button type=\"button\" class=\"detail-tab\" data-detail-tab=\"presentation\" role=\"tab\" aria-selected=\"false\">Présentation</button>\n              </div>\n              <section class=\"detail-panel\" data-detail-panel=\"identity\">\n                <label>Nom complet<input name=\"name\" type=\"text\" maxlength=\"80\" autocomplete=\"name\" required></label>\n                <label>Adresse e-mail<input name=\"email\" type=\"email\" maxlength=\"120\" autocomplete=\"email\"></label>\n                <label>Téléphone<input name=\"phone\" type=\"tel\" maxlength=\"30\" autocomplete=\"tel\"></label>\n                <label>Rôle\n                  <select name=\"role\">\n                    <option value=\"Bailleur\">Bailleur</option>\n                    <option value=\"Gestionnaire\">Gestionnaire</option>\n                    <option value=\"Administrateur\">Administrateur</option>\n                  </select>\n                </label>\n              </section>\n              <section class=\"detail-panel\" data-detail-panel=\"portfolio\">\n                <div class=\"detail-grid\">\n                  <div class=\"detail-card detail-stat\"><span>Propriétés</span><strong id=\"profilePropertyCount\">—</strong></div>\n                  <div class=\"detail-card detail-stat\"><span>Statut du compte</span><strong>Actif</strong></div>\n                </div>\n                <label>Nom de la société ou du portefeuille<input name=\"company\" type=\"text\" maxlength=\"100\"></label>\n                <label>Adresse postale<input name=\"address\" type=\"text\" maxlength=\"180\" autocomplete=\"street-address\"></label>\n                <label>Nombre de propriétés<input name=\"propertiesCount\" type=\"number\" min=\"0\" max=\"9999\"></label>\n              </section>\n              <section class=\"detail-panel\" data-detail-panel=\"presentation\">\n                <label>Présentation du bailleur<textarea name=\"bio\" maxlength=\"500\" placeholder=\"Votre expérience, vos objectifs ou informations utiles...\"></textarea></label>\n              </section>\n              <button class=\"settings-submit\" type=\"submit\">Enregistrer le profil</button>\n            </form>\n          "
    });
    var form = document.getElementById('profileForm');
    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;
    form.elements.phone.value = profile.phone;
    form.elements.role.value = profile.role;
    form.elements.company.value = profile.company;
    form.elements.address.value = profile.address;
    form.elements.propertiesCount.value = profile.propertiesCount;
    form.elements.bio.value = profile.bio;
    document.getElementById('profilePropertyCount').textContent = profile.propertiesCount || '—';
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var updatedProfile = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        role: form.elements.role.value,
        company: form.elements.company.value.trim(),
        address: form.elements.address.value.trim(),
        propertiesCount: form.elements.propertiesCount.value,
        bio: form.elements.bio.value.trim()
      };
      if (!updatedProfile.name) {
        form.elements.name.focus();
        return;
      }
      if (!saveLocalSetting('immogest.profile', JSON.stringify(updatedProfile))) return;
      profile = updatedProfile;
      profileDisplayName.textContent = profile.name;
      profileDisplayEmail.textContent = profile.email || 'GESTIONNAIRE · ESPACE PERSONNEL';
      returnToNavigation();
      showToast('Profil enregistré sur cet appareil.');
    });
  }
  profileEditBtn.addEventListener('click', openProfileDetail);
  // Calcule une empreinte du mot de passe avec un sel aléatoire.
  function hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error('Le chiffrement local n’est pas disponible dans ce navigateur.'));
    }
    var encoder = new TextEncoder();
    var data = encoder.encode(salt + ":" + password);
    return window.crypto.subtle.digest('SHA-256', data).then(function (digest) {
      var bytes = new Uint8Array(digest);
      var hash = '';
      for (var i = 0; i < bytes.length; i += 1) hash += bytes[i].toString(16).padStart(2, '0');
      return hash;
    });
  }
  // Génère le sel utilisé pour l'empreinte du mot de passe.
  function createPasswordSalt() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    var salt = '';
    for (var i = 0; i < bytes.length; i += 1) salt += bytes[i].toString(16).padStart(2, '0');
    return salt;
  }
  // Active les contrôles propres à la section actuellement affichée.
  function bindDetailedSection(section) {
    if (section === 'notifications') {
      (function () {
        var _source5 = detailBody.querySelectorAll('[data-notification-setting]');
        for (var _index5 = 0; _index5 < _source5.length; _index5++) {
          var _item5 = _source5[_index5];
          var _index5 = _index5;
          var _source5 = _source5;
          (function () {
            var control = _item5;
            (function () {
              var key = "immogest.notifications." + control.dataset.notificationSetting;
              control.checked = readLocalSetting(key, 'true') === 'true';
              control.addEventListener('change', function () {
                if (!saveLocalSetting(key, String(control.checked))) control.checked = !control.checked;
              });
            })();
          })();
        }
      })();
      var frequencyForm = document.getElementById('notificationFrequencyForm');
      if (frequencyForm) {
        frequencyForm.elements.frequency.value = readLocalSetting('immogest.notifications.frequency', 'instant');
        frequencyForm.addEventListener('submit', function (event) {
          event.preventDefault();
          if (saveLocalSetting('immogest.notifications.frequency', frequencyForm.elements.frequency.value)) {
            showToast('Fréquence des notifications enregistrée.');
          }
        });
      }
    }
    if (section === 'securite') {
      var passwordConfigured = Boolean(readLocalSetting('immogest.security.passwordHash', ''));
      document.getElementById('passwordStatusText').textContent = function () {
        if (passwordConfigured) {
          return 'Mot de passe local actif';
        } else {
          return 'Aucun mot de passe local configuré';
        }
      }();
      document.getElementById('passwordStatusBadge').textContent = function () {
        if (passwordConfigured) {
          return 'PROTÉGÉ';
        } else {
          return 'À CONFIGURER';
        }
      }();
      (function () {
        var _source6 = detailBody.querySelectorAll('[data-security-setting]');
        for (var _index6 = 0; _index6 < _source6.length; _index6++) {
          var _item6 = _source6[_index6];
          var _index6 = _index6;
          var _source6 = _source6;
          (function () {
            var control = _item6;
            (function () {
              var key = "immogest.security." + control.dataset.securitySetting;
              control.checked = readLocalSetting(key, 'true') === 'true';
              control.addEventListener('change', function () {
                if (!saveLocalSetting(key, String(control.checked))) control.checked = !control.checked;
              });
            })();
          })();
        }
      })();
      var passwordForm = document.getElementById('passwordForm');
      passwordForm.elements.currentPassword.required = passwordConfigured;
      passwordForm.elements.currentPassword.disabled = !passwordConfigured;
      if (!passwordConfigured) {
        passwordForm.elements.currentPassword.placeholder = 'Aucun mot de passe configuré';
      }
      passwordForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var error = document.getElementById('passwordError');
        var currentPassword = passwordForm.elements.currentPassword.value;
        var newPassword = passwordForm.elements.newPassword.value;
        if (newPassword !== passwordForm.elements.confirmPassword.value) {
          error.textContent = 'La confirmation ne correspond pas au nouveau mot de passe.';
          passwordForm.elements.confirmPassword.focus();
          return;
        }
        if (newPassword.length < 8) {
          error.textContent = 'Utilisez au moins 8 caractères.';
          passwordForm.elements.newPassword.focus();
          return;
        }
        var savedHash = readLocalSetting('immogest.security.passwordHash', '');
        var savedSalt = readLocalSetting('immogest.security.passwordSalt', '');
        function enregistrerNouveauMotDePasse() {
          var newSalt = createPasswordSalt();
          return hashPassword(newPassword, newSalt).then(function (newHash) {
            if (!saveLocalSetting('immogest.security.passwordHash', newHash)) return;
            if (!saveLocalSetting('immogest.security.passwordSalt', newSalt)) return;
            if (!saveLocalSetting('immogest.security.passwordChangedAt', new Date().toISOString())) return;
            error.textContent = '';
            passwordForm.reset();
            document.getElementById('passwordStatusText').textContent = 'Mot de passe local actif';
            document.getElementById('passwordStatusBadge').textContent = 'PROTÉGÉ';
            showToast('Modification du mot de passe enregistrée localement.');
          });
        }
        function afficherErreurMotDePasse(passwordError) {
          console.error('Impossible de modifier le mot de passe localement.', passwordError);
          error.textContent = passwordError.message;
        }
        if (savedHash && savedSalt) {
          hashPassword(currentPassword, savedSalt).then(function (currentHash) {
            if (currentHash !== savedHash) {
              error.textContent = 'Le mot de passe actuel est incorrect.';
              passwordForm.elements.currentPassword.focus();
              return;
            }
            return enregistrerNouveauMotDePasse();
          }, afficherErreurMotDePasse);
        } else {
          enregistrerNouveauMotDePasse().then(null, afficherErreurMotDePasse);
        }
      });
    }
    if (section === 'preferences') {
      var preferencesForm = document.getElementById('preferencesForm');
      var currency = readLocalSetting('immogest.preferences.currency', 'eur');
      if (currency !== 'eur' && currency !== 'usd') currency = 'usd';
      var savedPreferences = {
        dateFormat: readLocalSetting('immogest.preferences.dateFormat', 'fr'),
        currency: currency,
        homePage: readLocalSetting('immogest.preferences.homePage', 'bg.html'),
        tips: readLocalSetting('immogest.preferences.tips', 'true') === 'true'
      };
      preferencesForm.elements.dateFormat.value = savedPreferences.dateFormat;
      preferencesForm.elements.currency.value = savedPreferences.currency;
      preferencesForm.elements.homePage.value = savedPreferences.homePage;
      preferencesForm.elements.tips.checked = savedPreferences.tips;
      preferencesForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var values = {
          dateFormat: preferencesForm.elements.dateFormat.value,
          currency: preferencesForm.elements.currency.value,
          homePage: preferencesForm.elements.homePage.value,
          tips: String(preferencesForm.elements.tips.checked)
        };
        saveLocalSetting('immogest.preferences.dateFormat', values.dateFormat);
        saveLocalSetting('immogest.preferences.currency', values.currency);
        saveLocalSetting('immogest.preferences.homePage', values.homePage);
        saveLocalSetting('immogest.preferences.tips', values.tips);
        showToast('Préférences enregistrées.');
      });
    }
    if (section === 'archives') {
      var exportButton = document.getElementById('exportDataBtn');
      exportButton.addEventListener('click', function () {
        var data = {};
        for (var index = 0; index < window.localStorage.length; index += 1) {
          var _key = window.localStorage.key(index);
          data[_key] = window.localStorage.getItem(_key);
        }
        var blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json'
        });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'propify-donnees-locales.json';
        link.click();
        URL.revokeObjectURL(url);
        showToast('Export des données locales créé.');
      });
    }
    if (section === 'residences') {
      var residences = JSON.parse(window.localStorage.getItem('residences') || '[]');
      var properties = JSON.parse(window.localStorage.getItem('biens') || '[]');
      var tenants = JSON.parse(window.localStorage.getItem('tenants') || '[]');
      var associations = JSON.parse(window.localStorage.getItem('immogest_residence_affectations_v1') || '{}');
      var groups = [];
      var standaloneProperties = [];
      var capacity = 0;
      var occupied = 0;
      var residenceCount = 0;

      if (!Array.isArray(residences)) residences = [];
      if (!Array.isArray(properties)) properties = [];
      if (!Array.isArray(tenants)) tenants = [];
      if (residences.length === 0) {
        var oldDatabase = JSON.parse(window.localStorage.getItem('immogest_v3_db') || 'null');
        if (oldDatabase && Array.isArray(oldDatabase.residences)) {
          for (var oldResidenceIndex = 0; oldResidenceIndex < oldDatabase.residences.length; oldResidenceIndex += 1) {
            var oldResidence = oldDatabase.residences[oldResidenceIndex];
            residences.push({
              propertyId: 'legacy-residence-' + oldResidence.id,
              title: oldResidence.name,
              residenceId: oldResidence.id,
              capacity: oldResidence.capacity
            });
          }
          if (tenants.length === 0 && Array.isArray(oldDatabase.tenants)) tenants = oldDatabase.tenants;
        }
      }

      // Ajoute les occupants sans compter deux fois une même personne.
      function addPropertyOccupants(property, occupantIds) {
        var savedOccupants = associations[property.propertyId];
        var occupantIndex;
        if (Array.isArray(savedOccupants)) {
          for (occupantIndex = 0; occupantIndex < savedOccupants.length; occupantIndex += 1) {
            if (occupantIds.indexOf(String(savedOccupants[occupantIndex])) === -1) {
              occupantIds.push(String(savedOccupants[occupantIndex]));
            }
          }
          return;
        }
        for (occupantIndex = 0; occupantIndex < tenants.length; occupantIndex += 1) {
          var tenant = tenants[occupantIndex];
          var assigned = tenant.residencePropertyId === String(property.propertyId);
          if (property.residenceId && tenant.residenceId === property.residenceId) {
            if (!property.apartment || tenant.apartment === property.apartment) assigned = true;
          }
          if (assigned && occupantIds.indexOf(String(tenant.id)) === -1) {
            occupantIds.push(String(tenant.id));
          }
        }
      }

      var propertyList = [];
      var propertyIds = [];
      var propertyIndex;
      for (propertyIndex = 0; propertyIndex < residences.length; propertyIndex += 1) {
        var residenceProperty = residences[propertyIndex];
        if (!residenceProperty || !residenceProperty.propertyId) continue;
        if (propertyIds.indexOf(String(residenceProperty.propertyId)) !== -1) continue;
        propertyIds.push(String(residenceProperty.propertyId));
        propertyList.push(residenceProperty);
      }
      for (propertyIndex = 0; propertyIndex < properties.length; propertyIndex += 1) {
        var savedProperty = properties[propertyIndex];
        if (!savedProperty || !savedProperty.id || propertyIds.indexOf(String(savedProperty.id)) !== -1) continue;
        propertyIds.push(String(savedProperty.id));
        propertyList.push({
          propertyId: savedProperty.id,
          title: savedProperty.name,
          capacity: savedProperty.capacity,
          residenceId: savedProperty.residenceId,
          apartment: savedProperty.apartment
        });
      }

      for (propertyIndex = 0; propertyIndex < propertyList.length; propertyIndex += 1) {
        var property = propertyList[propertyIndex];
        if (Number.isSafeInteger(property.residenceId)) {
          var group = null;
          for (var groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
            if (groups[groupIndex].residenceId === property.residenceId) group = groups[groupIndex];
          }
          if (!group) {
            group = { residenceId: property.residenceId, parent: null, apartments: [] };
            groups.push(group);
          }
          if (property.apartment) group.apartments.push(property);
          else group.parent = property;
        } else {
          standaloneProperties.push(property);
        }
      }

      residenceCount = groups.length + standaloneProperties.length;
      for (var standaloneIndex = 0; standaloneIndex < standaloneProperties.length; standaloneIndex += 1) {
        var standalone = standaloneProperties[standaloneIndex];
        var standaloneCapacity = Number(standalone.capacity || 1);
        var standaloneOccupants = [];
        capacity += standaloneCapacity;
        addPropertyOccupants(standalone, standaloneOccupants);
        occupied += Math.min(standaloneOccupants.length, standaloneCapacity);
      }
      for (var residenceGroupIndex = 0; residenceGroupIndex < groups.length; residenceGroupIndex += 1) {
        var residenceGroup = groups[residenceGroupIndex];
        var groupCapacity = 0;
        var groupOccupants = [];
        if (residenceGroup.parent) groupCapacity = Number(residenceGroup.parent.capacity || 1);
        else {
          for (var apartmentIndex = 0; apartmentIndex < residenceGroup.apartments.length; apartmentIndex += 1) {
            groupCapacity += Number(residenceGroup.apartments[apartmentIndex].capacity || 1);
          }
        }
        capacity += groupCapacity;
        for (var apartmentIndex = 0; apartmentIndex < residenceGroup.apartments.length; apartmentIndex += 1) {
          addPropertyOccupants(residenceGroup.apartments[apartmentIndex], groupOccupants);
        }
        if (residenceGroup.parent) addPropertyOccupants(residenceGroup.parent, groupOccupants);
        occupied += Math.min(groupOccupants.length, groupCapacity);
      }
      var stats = {
        residences: residenceCount,
        capacity,
        occupied,
        available: Math.max(0, capacity - occupied)
      };
      (function () {
        var _source9 = detailBody.querySelectorAll('[data-residence-stat]');
        for (var _index9 = 0; _index9 < _source9.length; _index9++) {
          var _item9 = _source9[_index9];
          var _index9 = _index9;
          var _source9 = _source9;
          (function () {
            var element = _item9;
            (function () {
              element.textContent = String(stats[element.dataset.residenceStat]);
            })();
          })();
        }
      })();
    }
  }
  // Ouvre la section choisie dans le menu des paramètres.
  function openSettingsSection(section) {
    if (section === 'profil') {
      openProfileDetail();
      return;
    }
    var info = sectionDetails[section];
    if (!info) return;
    openDetailView({
      eyebrow: info.eyebrow,
      title: info.title,
      bodyHtml: info.bodyHtml
    });
    bindDetailedSection(section);
  }

  // Fermeture / réouverture du panneau latéral
  function closeDrawerWithAnimation() {
    closeAllPopovers();
    if (document.body.classList.contains('reduced-motion')) {
      appShell.classList.add('drawer-closed');
      reopenDrawerBtn.classList.add('visible');
      showToast('Panneau des paramètres masqué.');
      return;
    }
    navDrawer.classList.remove('initial-opening');
    navDrawer.classList.add('is-closing');
    var handleCloseEnd = function (event) {
      if (event.target !== navDrawer || event.animationName !== 'drawer-slide-out') return;
      navDrawer.removeEventListener('animationend', handleCloseEnd);
      navDrawer.classList.remove('is-closing');
      appShell.classList.add('drawer-closed');
      reopenDrawerBtn.classList.add('visible');
      showToast('Panneau des paramètres masqué.');
    };
    navDrawer.addEventListener('animationend', handleCloseEnd);
  }
  closeDrawerBtn.addEventListener('click', closeDrawerWithAnimation);
  reopenDrawerBtn.addEventListener('click', function () {
    appShell.classList.remove('drawer-closed');
    reopenDrawerBtn.classList.remove('visible');
    navDrawer.classList.remove('initial-opening');
    navDrawer.classList.add('is-opening');
    if (document.body.classList.contains('reduced-motion')) {
      navDrawer.classList.remove('is-opening');
      return;
    }
    var handleOpenEnd = function (event) {
      if (event.target !== navDrawer || event.animationName !== 'drawer-slide-in') return;
      navDrawer.removeEventListener('animationend', handleOpenEnd);
      navDrawer.classList.remove('is-opening');
    };
    navDrawer.addEventListener('animationend', handleOpenEnd);
  });
  (function () {
    var _source0 = navLinks;
    for (var _index0 = 0; _index0 < _source0.length; _index0++) {
      var _item0 = _source0[_index0];
      var _index0 = _index0;
      var _source0 = _source0;
      (function () {
        var link = _item0;
        (function () {
          link.addEventListener('click', function () {
            var section = link.getAttribute('data-section');
            (function () {
              var _source1 = navLinks;
              for (var _index1 = 0; _index1 < _source1.length; _index1++) {
                var _item1 = _source1[_index1];
                var _index1 = _index1;
                var _source1 = _source1;
                (function () {
                  var item = _item1;
                  (function () {
                    return item.classList.remove('is-active');
                  })();
                })();
              }
            })();
            link.classList.add('is-active');
            openSettingsSection(section);
          });
        })();
      })();
    }
  })();

  // Menu déroulant de langue
  langToggleBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = langPopover.classList.contains('open');
    closeAllPopovers();
    if (!isOpen) {
      langPopover.classList.add('open');
      langToggleBtn.setAttribute('aria-expanded', 'true');
    }
  });
  (function () {
    var _source10 = langPopover.querySelectorAll('.popover-option');
    for (var _index10 = 0; _index10 < _source10.length; _index10++) {
      var _item10 = _source10[_index10];
      var _index10 = _index10;
      var _source10 = _source10;
      (function () {
        var option = _item10;
        (function () {
          option.addEventListener('click', function () {
            var langCode = option.getAttribute('data-lang');
            var label = option.getAttribute('data-label');
            var pack = translations[langCode] || translations.fr;
            currentLangLabel.textContent = label;
            announcementText.textContent = pack.banner;
            if (heroStatusMain && heroStatusSub) {
              heroStatusMain.textContent = pack.statusMain;
              heroStatusSub.textContent = pack.statusSub;
            }
            profileEditBtn.textContent = pack.profileButtonLabel;
            (function () {
              var _source11 = navLinks;
              for (var _index11 = 0; _index11 < _source11.length; _index11++) {
                var _item11 = _source11[_index11];
                var _index11 = _index11;
                var _source11 = _source11;
                (function () {
                  var lnk = _item11;
                  (function () {
                    var sec = lnk.getAttribute('data-section');
                    var spanText = lnk.querySelector('span:first-child');
                    if (spanText && pack.labels[sec]) {
                      spanText.textContent = pack.labels[sec];
                    }
                  })();
                })();
              }
            })();
            (function () {
              var _source12 = langPopover.querySelectorAll('.popover-option');
              for (var _index12 = 0; _index12 < _source12.length; _index12++) {
                var _item12 = _source12[_index12];
                var _index12 = _index12;
                var _source12 = _source12;
                (function () {
                  var opt = _item12;
                  (function (_opt$querySelector) {
                    (_opt$querySelector = opt.querySelector('.dot-active')) === null || _opt$querySelector === void 0 || _opt$querySelector.remove();
                    if (opt === option) {
                      var dot = document.createElement('span');
                      dot.className = 'dot-active';
                      opt.appendChild(dot);
                    }
                  })();
                })();
              }
            })();
            closeAllPopovers();
            showToast("Langue : " + label);
          });
        })();
      })();
    }
  })();
  motionToggleBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = motionPopover.classList.contains('open');
    closeAllPopovers();
    if (!isOpen) {
      motionPopover.classList.add('open');
      motionToggleBtn.setAttribute('aria-expanded', 'true');
    }
  });
  toggleParallaxOption.addEventListener('click', function () {
    var nextValue = !parallaxEnabled;
    if (!saveLocalSetting('immogest.motion-enabled', String(nextValue))) return;
    parallaxEnabled = nextValue;
    document.body.classList.toggle('reduced-motion', !parallaxEnabled);
    parallaxDot.style.display = function () {
      if (parallaxEnabled) {
        return 'inline-block';
      } else {
        return 'none';
      }
    }();
    toggleParallaxOption.querySelector('span:first-child').textContent = function () {
      if (parallaxEnabled) {
        return 'Animations activées';
      } else {
        return 'Animations réduites';
      }
    }();
    if (!parallaxEnabled) {
      heroPane.style.setProperty('--px', '0px');
      heroPane.style.setProperty('--py', '0px');
    }
    closeAllPopovers();
    showToast(function () {
      if (parallaxEnabled) {
        return 'Animations activées.';
      } else {
        return 'Animations réduites.';
      }
    }());
  });
  resetViewOption.addEventListener('click', function () {
    appShell.classList.remove('drawer-closed');
    reopenDrawerBtn.classList.remove('visible');
    returnToNavigation();
    (function () {
      var _source13 = navLinks;
      for (var _index13 = 0; _index13 < _source13.length; _index13++) {
        var _item13 = _source13[_index13];
        var _index13 = _index13;
        var _source13 = _source13;
        (function () {
          var link = _item13;
          (function () {
            link.classList.toggle('is-active', link.getAttribute('data-section') === 'profil');
          })();
        })();
      }
    })();
    closeAllPopovers();
    showToast('Panneau des paramètres réaffiché.');
  });
  heroPane.addEventListener('mousemove', function (e) {
    if (!parallaxEnabled || window.innerWidth <= 960) return;
    var rect = heroPane.getBoundingClientRect();
    var normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    var normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    heroPane.style.setProperty('--px', (normX * 14).toFixed(2) + "px");
    heroPane.style.setProperty('--py', (normY * 10).toFixed(2) + "px");
  });
  heroPane.addEventListener('mouseleave', function () {
    heroPane.style.setProperty('--px', '0px');
    heroPane.style.setProperty('--py', '0px');
  });
  detailBackBtn.addEventListener('click', returnToNavigation);
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.drawer-footer')) {
      closeAllPopovers();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (navDrawer.classList.contains('detail-active')) {
        returnToNavigation();
      } else {
        closeAllPopovers();
      }
    }
  });
})();
