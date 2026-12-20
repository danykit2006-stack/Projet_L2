 (function () {
      'use strict';

      // Références DOM principales
      const appShell = document.getElementById('appShell');
      const heroPane = document.getElementById('heroPane');
      const navDrawer = document.getElementById('navDrawer');
      const closeDrawerBtn = document.getElementById('closeDrawerBtn');
      const reopenDrawerBtn = document.getElementById('reopenDrawerBtn');
      const navLinks = Array.from(document.querySelectorAll('.nav-link'));
      const profileEditBtn = document.getElementById('profileEditBtn');
      const navListContainer = document.getElementById('navListContainer');
      const drawerFooter = document.querySelector('.drawer-footer');
      const drawerDetail = document.getElementById('drawerDetail');
      const detailBackBtn = document.getElementById('detailBackBtn');
      const detailEyebrow = document.getElementById('detailEyebrow');
      const detailTitle = document.getElementById('detailTitle');
      const detailBody = document.getElementById('detailBody');

      // Contrôles du pied de navigation
      const langToggleBtn = document.getElementById('langToggleBtn');
      const langPopover = document.getElementById('langPopover');
      const currentLangLabel = document.getElementById('currentLangLabel');

      const motionToggleBtn = document.getElementById('motionToggleBtn');
      const motionPopover = document.getElementById('motionPopover');
      const toggleParallaxOption = document.getElementById('toggleParallaxOption');
      const parallaxDot = document.getElementById('parallaxDot');
      const resetViewOption = document.getElementById('resetViewOption');

      // Toast
      const toastEl = document.getElementById('toast');

      // Textes d'annonce & statut
      const announcementText = document.getElementById('announcementText');
      const heroStatusMain = document.getElementById('heroStatusMain');
      const heroStatusSub = document.getElementById('heroStatusSub');
      const profileDisplayName = document.getElementById('profileDisplayName');
      const profileDisplayEmail = document.getElementById('profileDisplayEmail');

      let toastTimer = null;
      let parallaxEnabled = true;

      const translations = {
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

      const sectionDetails = {
        notifications: {
          eyebrow: 'VOTRE ACTIVITÉ',
          title: 'Notifications',
          bodyHtml: `
            <p class="detail-intro">Configurez les alertes importantes, les canaux de réception et la fréquence des rappels.</p>
            <div class="detail-tabs" role="tablist" aria-label="Sections des notifications">
              <button type="button" class="detail-tab" data-detail-tab="alerts" role="tab" aria-selected="true">Alertes</button>
              <button type="button" class="detail-tab" data-detail-tab="frequency" role="tab" aria-selected="false">Fréquence</button>
            </div>
            <section class="detail-panel" data-detail-panel="alerts">
              <div class="detail-grid">
                <div class="detail-card"><h3>Alertes immobilières</h3><p>Suivez les loyers, les compteurs, les réparations et les nouveaux dossiers.</p></div>
                <div class="detail-card"><h3>Canaux</h3><p>Activez les notifications dans l’application ou les alertes par e-mail.</p></div>
              </div>
              <div class="settings-switch-list">
                <label class="settings-switch"><span>Rappels de loyers et paiements</span><input type="checkbox" data-notification-setting="loyers"></label>
                <label class="settings-switch"><span>Relevés des compteurs</span><input type="checkbox" data-notification-setting="compteurs"></label>
                <label class="settings-switch"><span>Interventions et réparations</span><input type="checkbox" data-notification-setting="reparations"></label>
                <label class="settings-switch"><span>Nouveaux documents et archives</span><input type="checkbox" data-notification-setting="archives"></label>
                <label class="settings-switch"><span>Résumé hebdomadaire par e-mail</span><input type="checkbox" data-notification-setting="resume"></label>
              </div>
            </section>
            <section class="detail-panel" data-detail-panel="frequency">
              <form class="settings-form" id="notificationFrequencyForm">
                <h3>Fréquence des rappels</h3>
                <label>Quand recevoir les rappels
                  <select name="frequency">
                    <option value="instant">Instantanément</option>
                    <option value="daily">Résumé quotidien</option>
                    <option value="weekly">Résumé hebdomadaire</option>
                  </select>
                </label>
                <button class="settings-submit" type="submit">Enregistrer la fréquence</button>
              </form>
            </section>`
        },
        securite: {
          eyebrow: 'PROTECTION DU COMPTE',
          title: 'Sécurité du compte',
          bodyHtml: `
            <p class="detail-intro">Renforcez la protection de votre espace Propify et contrôlez les méthodes de connexion.</p>
            <div class="detail-tabs" role="tablist" aria-label="Sections de sécurité">
              <button type="button" class="detail-tab" data-detail-tab="overview" role="tab" aria-selected="true">Aperçu</button>
              <button type="button" class="detail-tab" data-detail-tab="password" role="tab" aria-selected="false">Mot de passe</button>
              <button type="button" class="detail-tab" data-detail-tab="sessions" role="tab" aria-selected="false">Sessions</button>
            </div>
            <section class="detail-panel" data-detail-panel="overview">
              <div class="security-status"><div><strong>Protection du compte</strong><p id="passwordStatusText">Aucun mot de passe local configuré</p></div><span id="passwordStatusBadge">À CONFIGURER</span></div>
              <div class="detail-grid">
                <div class="detail-card"><h3>Dernière connexion</h3><p>Cette session a été ouverte récemment sur cet appareil.</p></div>
                <div class="detail-card"><h3>Connexion à deux étapes</h3><p>Option recommandée pour protéger les données immobilières.</p></div>
              </div>
            </section>
            <section class="detail-panel" data-detail-panel="password">
              <form class="settings-form" id="passwordForm">
                <h3>Changer le mot de passe</h3>
                <label>Mot de passe actuel<input name="currentPassword" type="password" autocomplete="current-password" required></label>
                <label>Nouveau mot de passe<input name="newPassword" type="password" minlength="8" autocomplete="new-password" required></label>
                <label>Confirmer le nouveau mot de passe<input name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required></label>
                <p class="form-error" id="passwordError" role="alert"></p>
                <button class="settings-submit" type="submit">Modifier le mot de passe</button>
              </form>
            </section>
            <section class="detail-panel" data-detail-panel="sessions">
              <h3>Sessions et accès</h3>
              <label class="settings-switch"><span>Déconnexion automatique après 30 minutes</span><input type="checkbox" data-security-setting="autoLogout"></label>
              <label class="settings-switch"><span>Demander confirmation avant les actions sensibles</span><input type="checkbox" data-security-setting="confirmActions"></label>
            </section>`
        },
        preferences: {
          eyebrow: 'PERSONNALISATION',
          title: 'Préférences',
          bodyHtml: `
            <p class="detail-intro">Adaptez l’affichage, la langue, les animations et la présentation de votre espace.</p>
            <form class="settings-form" id="preferencesForm">
              <div class="detail-tabs" role="tablist" aria-label="Sections des préférences">
                <button type="button" class="detail-tab" data-detail-tab="display" role="tab" aria-selected="true">Affichage</button>
                <button type="button" class="detail-tab" data-detail-tab="start" role="tab" aria-selected="false">Démarrage</button>
              </div>
              <section class="detail-panel" data-detail-panel="display">
                <div class="detail-grid">
                  <div class="detail-card"><h3>Langue</h3><p>Français est actuellement la langue de l’interface.</p></div>
                  <div class="detail-card"><h3>Affichage</h3><p>Vous pouvez réduire les animations depuis le menu Affichage.</p></div>
                </div>
                <label>Format des dates
                  <select name="dateFormat"><option value="fr">JJ/MM/AAAA</option><option value="iso">AAAA-MM-JJ</option></select>
                </label>
                <label>Format des montants
                  <select name="currency"><option value="eur">Euro (€)</option><option value="usd">USD ($)</option></select>
                </label>
              </section>
              <section class="detail-panel" data-detail-panel="start">
                <label>Page d’accueil
                  <select name="homePage"><option value="bg.html">Tableau de bord</option><option value="residences.html">Résidences</option><option value="archives.html">Archives</option></select>
                </label>
                <label class="settings-switch"><span>Afficher les conseils dans l’interface</span><input type="checkbox" name="tips"></label>
              </section>
              <button class="settings-submit" type="submit">Enregistrer les préférences</button>
            </form>`
        },
        residences: {
          eyebrow: 'GESTION IMMOBILIÈRE',
          title: 'Résidences',
          bodyHtml: `
            <p class="detail-intro">Vue détaillée du portefeuille immobilier, des logements et de leur occupation.</p>
            <div class="detail-tabs" role="tablist" aria-label="Sections des résidences">
              <button type="button" class="detail-tab" data-detail-tab="overview" role="tab" aria-selected="true">Vue d’ensemble</button>
              <button type="button" class="detail-tab" data-detail-tab="management" role="tab" aria-selected="false">Gestion</button>
            </div>
            <section class="detail-panel" data-detail-panel="overview">
              <div class="detail-grid">
                <div class="detail-card detail-stat"><span>Résidences</span><strong data-residence-stat="residences">—</strong></div>
                <div class="detail-card detail-stat"><span>Logements</span><strong data-residence-stat="capacity">—</strong></div>
                <div class="detail-card detail-stat"><span>Occupés</span><strong data-residence-stat="occupied">—</strong></div>
                <div class="detail-card detail-stat"><span>Disponibles</span><strong data-residence-stat="available">—</strong></div>
              </div>
            </section>
            <section class="detail-panel" data-detail-panel="management">
              <h3>Gestion du portefeuille</h3>
              <p>Ajoutez une résidence, suivez les logements, associez les locataires et consultez les informations d’occupation.</p>
              <p><a class="settings-link" href="residences.html">Ouvrir la gestion des résidences →</a></p>
            </section>`
        },
        archives: {
          eyebrow: 'DOCUMENTS DE GESTION',
          title: 'Archives et données',
          bodyHtml: `
            <p class="detail-intro">Consultez les documents enregistrés, sauvegardez les données et gérez la conservation.</p>
            <div class="detail-tabs" role="tablist" aria-label="Sections des archives">
              <button type="button" class="detail-tab" data-detail-tab="documents" role="tab" aria-selected="true">Documents</button>
              <button type="button" class="detail-tab" data-detail-tab="data" role="tab" aria-selected="false">Données</button>
            </div>
            <section class="detail-panel" data-detail-panel="documents">
              <div class="detail-grid">
                <div class="detail-card"><h3>Quittances</h3><p>Retrouvez les quittances de loyer par locataire et par période.</p></div>
                <div class="detail-card"><h3>Historique des paiements</h3><p>Consultez les paiements enregistrés et les soldes.</p></div>
                <div class="detail-card"><h3>Conservation</h3><p>Organisez les documents par année et par résidence.</p></div>
              </div>
              <p><a class="settings-link" href="archives.html">Ouvrir les archives complètes →</a></p>
            </section>
            <section class="detail-panel" data-detail-panel="data">
              <h3>Actions sur les données</h3>
              <p>Les informations sont enregistrées dans ce navigateur. Exportez-les avant de changer d’appareil.</p>
              <button type="button" class="settings-submit" id="exportDataBtn">Exporter les données locales</button>
            </section>`
        }
      };

      // Afficher une notification temporaire
      function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.classList.remove('show');
        }, 2800);
      }

      function saveLocalSetting(key, value) {
        try {
          window.localStorage.setItem(key, value);
          return true;
        } catch (error) {
          console.error('Impossible d’enregistrer ce réglage localement.', error);
          showToast('Enregistrement impossible dans ce navigateur.');
          return false;
        }
      }

      function readLocalSetting(key, fallback) {
        try {
          const value = window.localStorage.getItem(key);
          return value === null ? fallback : value;
        } catch (error) {
          console.error('Impossible de lire ce réglage local.', error);
          showToast('Les réglages locaux ne sont pas accessibles.');
          return fallback;
        }
      }

      let profile = {
        name: 'Gestionnaire',
        email: '',
        phone: '',
        role: 'Bailleur',
        company: 'Propify',
        address: '',
        propertiesCount: '',
        bio: ''
      };
      try {
        const savedProfile = JSON.parse(window.localStorage.getItem('immogest.profile') || 'null');
        if (savedProfile && typeof savedProfile === 'object') {
          profile = {
            name: typeof savedProfile.name === 'string' && savedProfile.name.trim() ? savedProfile.name : profile.name,
            email: typeof savedProfile.email === 'string' ? savedProfile.email : '',
            phone: typeof savedProfile.phone === 'string' ? savedProfile.phone : '',
            role: typeof savedProfile.role === 'string' ? savedProfile.role : profile.role,
            company: typeof savedProfile.company === 'string' ? savedProfile.company : profile.company,
            address: typeof savedProfile.address === 'string' ? savedProfile.address : '',
            propertiesCount: typeof savedProfile.propertiesCount === 'string' ? savedProfile.propertiesCount : '',
            bio: typeof savedProfile.bio === 'string' ? savedProfile.bio : ''
          };
        }
      } catch (error) {
        console.error('Le profil enregistré ne peut pas être lu.', error);
        showToast('Le profil enregistré est illisible.');
      }
      profileDisplayName.textContent = profile.name;
      profileDisplayEmail.textContent = profile.email || 'GESTIONNAIRE · ESPACE PERSONNEL';
      parallaxEnabled = readLocalSetting('immogest.motion-enabled', 'true') !== 'false';
      document.body.classList.toggle('reduced-motion', !parallaxEnabled);
      window.setTimeout(() => {
        navDrawer.classList.remove('initial-opening');
      }, 850);
      parallaxDot.style.display = parallaxEnabled ? 'inline-block' : 'none';
      toggleParallaxOption.querySelector('span:first-child').textContent =
        parallaxEnabled ? 'Animations activées' : 'Animations réduites';

      // Afficher un onglet détaillé dans la partie droite
      function openDetailView({ eyebrow, title, bodyHtml }) {
        detailEyebrow.textContent = eyebrow;
        detailTitle.textContent = title;
        detailBody.classList.remove('is-tabbed');
        detailBody.innerHTML = bodyHtml;
        detailBody.scrollTop = 0;
        navListContainer.hidden = true;
        drawerFooter.hidden = true;
        drawerDetail.hidden = false;
        navDrawer.classList.add('detail-active');
        bindDetailTabs();
        detailBackBtn.focus();
      }

      function bindDetailTabs() {
        const tabs = Array.from(detailBody.querySelectorAll('[data-detail-tab]'));
        const panels = Array.from(detailBody.querySelectorAll('[data-detail-panel]'));
        if (!tabs.length || !panels.length) return;

        detailBody.classList.add('is-tabbed');
        const activateTab = (tabName) => {
          tabs.forEach((tab) => {
            const active = tab.dataset.detailTab === tabName;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', String(active));
          });
          panels.forEach((panel) => {
            panel.classList.toggle('is-active', panel.dataset.detailPanel === tabName);
          });
        };

        tabs.forEach((tab) => {
          tab.addEventListener('click', () => activateTab(tab.dataset.detailTab));
        });
        activateTab(tabs[0].dataset.detailTab);
      }

      function returnToNavigation() {
        drawerDetail.hidden = true;
        navDrawer.classList.remove('detail-active');
        navListContainer.hidden = false;
        drawerFooter.hidden = false;
        const activeLink = navLinks.find((link) => link.classList.contains('is-active'));
        if (activeLink) activeLink.focus();
      }

      // Fermer les popovers du bas
      function closeAllPopovers() {
        langPopover.classList.remove('open');
        motionPopover.classList.remove('open');
        langToggleBtn.setAttribute('aria-expanded', 'false');
        motionToggleBtn.setAttribute('aria-expanded', 'false');
      }

      function openProfileDetail() {
        openDetailView({
          eyebrow: 'PROFIL GESTIONNAIRE',
          title: 'Modifier le profil',
          bodyHtml: `
            <form class="settings-form" id="profileForm">
              <p class="detail-intro">Complétez votre fiche bailleur et les informations utilisées dans votre espace.</p>
              <div class="detail-tabs" role="tablist" aria-label="Sections du profil">
                <button type="button" class="detail-tab" data-detail-tab="identity" role="tab" aria-selected="true">Identité</button>
                <button type="button" class="detail-tab" data-detail-tab="portfolio" role="tab" aria-selected="false">Portefeuille</button>
                <button type="button" class="detail-tab" data-detail-tab="presentation" role="tab" aria-selected="false">Présentation</button>
              </div>
              <section class="detail-panel" data-detail-panel="identity">
                <label>Nom complet<input name="name" type="text" maxlength="80" autocomplete="name" required></label>
                <label>Adresse e-mail<input name="email" type="email" maxlength="120" autocomplete="email"></label>
                <label>Téléphone<input name="phone" type="tel" maxlength="30" autocomplete="tel"></label>
                <label>Rôle
                  <select name="role">
                    <option value="Bailleur">Bailleur</option>
                    <option value="Gestionnaire">Gestionnaire</option>
                    <option value="Administrateur">Administrateur</option>
                  </select>
                </label>
              </section>
              <section class="detail-panel" data-detail-panel="portfolio">
                <div class="detail-grid">
                  <div class="detail-card detail-stat"><span>Propriétés</span><strong id="profilePropertyCount">—</strong></div>
                  <div class="detail-card detail-stat"><span>Statut du compte</span><strong>Actif</strong></div>
                </div>
                <label>Nom de la société ou du portefeuille<input name="company" type="text" maxlength="100"></label>
                <label>Adresse postale<input name="address" type="text" maxlength="180" autocomplete="street-address"></label>
                <label>Nombre de propriétés<input name="propertiesCount" type="number" min="0" max="9999"></label>
              </section>
              <section class="detail-panel" data-detail-panel="presentation">
                <label>Présentation du bailleur<textarea name="bio" maxlength="500" placeholder="Votre expérience, vos objectifs ou informations utiles..."></textarea></label>
              </section>
              <button class="settings-submit" type="submit">Enregistrer le profil</button>
            </form>
          `
        });

        const form = document.getElementById('profileForm');
        form.elements.name.value = profile.name;
        form.elements.email.value = profile.email;
        form.elements.phone.value = profile.phone;
        form.elements.role.value = profile.role;
        form.elements.company.value = profile.company;
        form.elements.address.value = profile.address;
        form.elements.propertiesCount.value = profile.propertiesCount;
        form.elements.bio.value = profile.bio;
        document.getElementById('profilePropertyCount').textContent = profile.propertiesCount || '—';
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const updatedProfile = {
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

      async function hashPassword(password, salt) {
        if (!window.crypto || !window.crypto.subtle) {
          throw new Error('Le chiffrement local n’est pas disponible dans ce navigateur.');
        }
        const encoder = new TextEncoder();
        const data = encoder.encode(`${salt}:${password}`);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      }

      function createPasswordSalt() {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
      }

      function bindDetailedSection(section) {
        if (section === 'notifications') {
          detailBody.querySelectorAll('[data-notification-setting]').forEach((control) => {
            const key = `immogest.notifications.${control.dataset.notificationSetting}`;
            control.checked = readLocalSetting(key, 'true') === 'true';
            control.addEventListener('change', () => {
              if (!saveLocalSetting(key, String(control.checked))) control.checked = !control.checked;
            });
          });
          const frequencyForm = document.getElementById('notificationFrequencyForm');
          if (frequencyForm) {
            frequencyForm.elements.frequency.value = readLocalSetting('immogest.notifications.frequency', 'instant');
            frequencyForm.addEventListener('submit', (event) => {
              event.preventDefault();
              if (saveLocalSetting('immogest.notifications.frequency', frequencyForm.elements.frequency.value)) {
                showToast('Fréquence des notifications enregistrée.');
              }
            });
          }
        }

        if (section === 'securite') {
          const passwordConfigured = Boolean(readLocalSetting('immogest.security.passwordHash', ''));
          document.getElementById('passwordStatusText').textContent = passwordConfigured
            ? 'Mot de passe local actif'
            : 'Aucun mot de passe local configuré';
          document.getElementById('passwordStatusBadge').textContent = passwordConfigured ? 'PROTÉGÉ' : 'À CONFIGURER';
          detailBody.querySelectorAll('[data-security-setting]').forEach((control) => {
            const key = `immogest.security.${control.dataset.securitySetting}`;
            control.checked = readLocalSetting(key, 'true') === 'true';
            control.addEventListener('change', () => {
              if (!saveLocalSetting(key, String(control.checked))) control.checked = !control.checked;
            });
          });
          const passwordForm = document.getElementById('passwordForm');
          passwordForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const error = document.getElementById('passwordError');
            const currentPassword = passwordForm.elements.currentPassword.value;
            const newPassword = passwordForm.elements.newPassword.value;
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
            try {
              const savedHash = readLocalSetting('immogest.security.passwordHash', '');
              const savedSalt = readLocalSetting('immogest.security.passwordSalt', '');
              if (savedHash && savedSalt) {
                const currentHash = await hashPassword(currentPassword, savedSalt);
                if (currentHash !== savedHash) {
                  error.textContent = 'Le mot de passe actuel est incorrect.';
                  passwordForm.elements.currentPassword.focus();
                  return;
                }
              }
              const newSalt = createPasswordSalt();
              const newHash = await hashPassword(newPassword, newSalt);
              if (!saveLocalSetting('immogest.security.passwordHash', newHash)) return;
              if (!saveLocalSetting('immogest.security.passwordSalt', newSalt)) return;
              if (!saveLocalSetting('immogest.security.passwordChangedAt', new Date().toISOString())) return;
            } catch (passwordError) {
              console.error('Impossible de modifier le mot de passe localement.', passwordError);
              error.textContent = passwordError.message;
              return;
            }
            error.textContent = '';
            passwordForm.reset();
            document.getElementById('passwordStatusText').textContent = 'Mot de passe local actif';
            document.getElementById('passwordStatusBadge').textContent = 'PROTÉGÉ';
            showToast('Modification du mot de passe enregistrée localement.');
          });
        }

        if (section === 'preferences') {
          const preferencesForm = document.getElementById('preferencesForm');
          const savedPreferences = {
            dateFormat: readLocalSetting('immogest.preferences.dateFormat', 'fr'),
            currency: ['eur', 'usd'].includes(readLocalSetting('immogest.preferences.currency', 'eur'))
              ? readLocalSetting('immogest.preferences.currency', 'eur')
              : 'usd',
            homePage: readLocalSetting('immogest.preferences.homePage', 'bg.html'),
            tips: readLocalSetting('immogest.preferences.tips', 'true') === 'true'
          };
          preferencesForm.elements.dateFormat.value = savedPreferences.dateFormat;
          preferencesForm.elements.currency.value = savedPreferences.currency;
          preferencesForm.elements.homePage.value = savedPreferences.homePage;
          preferencesForm.elements.tips.checked = savedPreferences.tips;
          preferencesForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const values = {
              dateFormat: preferencesForm.elements.dateFormat.value,
              currency: preferencesForm.elements.currency.value,
              homePage: preferencesForm.elements.homePage.value,
              tips: String(preferencesForm.elements.tips.checked)
            };
            Object.entries(values).forEach(([key, value]) => {
              saveLocalSetting(`immogest.preferences.${key}`, value);
            });
            showToast('Préférences enregistrées.');
          });
        }

        if (section === 'archives') {
          const exportButton = document.getElementById('exportDataBtn');
          exportButton.addEventListener('click', () => {
            const data = {};
            for (let index = 0; index < window.localStorage.length; index += 1) {
              const key = window.localStorage.key(index);
              data[key] = window.localStorage.getItem(key);
            }
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'propify-donnees-locales.json';
            link.click();
            URL.revokeObjectURL(url);
            showToast('Export des données locales créé.');
          });
        }

        if (section === 'residences') {
          try {
            const database = JSON.parse(window.localStorage.getItem('immogest_v3_db') || 'null');
            const residences = database && Array.isArray(database.residences) ? database.residences : [];
            const tenants = database && Array.isArray(database.tenants) ? database.tenants : [];
            const capacity = residences.reduce((total, residence) => total + Number(residence.capacity || 0), 0);
            const occupied = tenants.length;
            const stats = {
              residences: residences.length,
              capacity,
              occupied,
              available: Math.max(0, capacity - occupied)
            };
            detailBody.querySelectorAll('[data-residence-stat]').forEach((element) => {
              element.textContent = String(stats[element.dataset.residenceStat]);
            });
          } catch (error) {
            console.error('Impossible de lire les statistiques des résidences.', error);
            showToast('Les statistiques des résidences sont indisponibles.');
          }
        }
      }

      function openSettingsSection(section) {
        if (section === 'profil') {
          openProfileDetail();
          return;
        }
        const info = sectionDetails[section];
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
        const handleCloseEnd = (event) => {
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

      reopenDrawerBtn.addEventListener('click', () => {
        appShell.classList.remove('drawer-closed');
        reopenDrawerBtn.classList.remove('visible');
        navDrawer.classList.remove('initial-opening');
        navDrawer.classList.add('is-opening');
        if (document.body.classList.contains('reduced-motion')) {
          navDrawer.classList.remove('is-opening');
          return;
        }
        const handleOpenEnd = (event) => {
          if (event.target !== navDrawer || event.animationName !== 'drawer-slide-in') return;
          navDrawer.removeEventListener('animationend', handleOpenEnd);
          navDrawer.classList.remove('is-opening');
        };
        navDrawer.addEventListener('animationend', handleOpenEnd);
      });

      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          const section = link.getAttribute('data-section');
          navLinks.forEach((item) => item.classList.remove('is-active'));
          link.classList.add('is-active');
          openSettingsSection(section);
        });
      });

      // Menu déroulant de langue
      langToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = langPopover.classList.contains('open');
        closeAllPopovers();
        if (!isOpen) {
          langPopover.classList.add('open');
          langToggleBtn.setAttribute('aria-expanded', 'true');
        }
      });

      langPopover.querySelectorAll('.popover-option').forEach((option) => {
        option.addEventListener('click', () => {
          const langCode = option.getAttribute('data-lang');
          const label = option.getAttribute('data-label');
          const pack = translations[langCode] || translations.fr;

          currentLangLabel.textContent = label;
          announcementText.textContent = pack.banner;
          if (heroStatusMain && heroStatusSub) {
            heroStatusMain.textContent = pack.statusMain;
            heroStatusSub.textContent = pack.statusSub;
          }
          profileEditBtn.textContent = pack.profileButtonLabel;

          navLinks.forEach((lnk) => {
            const sec = lnk.getAttribute('data-section');
            const spanText = lnk.querySelector('span:first-child');
            if (spanText && pack.labels[sec]) {
              spanText.textContent = pack.labels[sec];
            }
          });

          langPopover.querySelectorAll('.popover-option').forEach((opt) => {
            opt.querySelector('.dot-active')?.remove();
            if (opt === option) {
              const dot = document.createElement('span');
              dot.className = 'dot-active';
              opt.appendChild(dot);
            }
          });

          closeAllPopovers();
          showToast(`Langue : ${label}`);
        });
      });

      motionToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = motionPopover.classList.contains('open');
        closeAllPopovers();
        if (!isOpen) {
          motionPopover.classList.add('open');
          motionToggleBtn.setAttribute('aria-expanded', 'true');
        }
      });

      toggleParallaxOption.addEventListener('click', () => {
        const nextValue = !parallaxEnabled;
        if (!saveLocalSetting('immogest.motion-enabled', String(nextValue))) return;
        parallaxEnabled = nextValue;
        document.body.classList.toggle('reduced-motion', !parallaxEnabled);
        parallaxDot.style.display = parallaxEnabled ? 'inline-block' : 'none';
        toggleParallaxOption.querySelector('span:first-child').textContent =
          parallaxEnabled ? 'Animations activées' : 'Animations réduites';
        if (!parallaxEnabled) {
          heroPane.style.setProperty('--px', '0px');
          heroPane.style.setProperty('--py', '0px');
        }
        closeAllPopovers();
        showToast(parallaxEnabled ? 'Animations activées.' : 'Animations réduites.');
      });

      resetViewOption.addEventListener('click', () => {
        appShell.classList.remove('drawer-closed');
        reopenDrawerBtn.classList.remove('visible');
        returnToNavigation();
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('data-section') === 'profil');
        });
        closeAllPopovers();
        showToast('Panneau des paramètres réaffiché.');
      });

      heroPane.addEventListener('mousemove', (e) => {
        if (!parallaxEnabled || window.innerWidth <= 960) return;
        const rect = heroPane.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        heroPane.style.setProperty('--px', `${(normX * 14).toFixed(2)}px`);
        heroPane.style.setProperty('--py', `${(normY * 10).toFixed(2)}px`);
      });

      heroPane.addEventListener('mouseleave', () => {
        heroPane.style.setProperty('--px', '0px');
        heroPane.style.setProperty('--py', '0px');
      });

      detailBackBtn.addEventListener('click', returnToNavigation);

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.drawer-footer')) {
          closeAllPopovers();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (navDrawer.classList.contains('detail-active')) {
            returnToNavigation();
          } else {
            closeAllPopovers();
          }
        }
      });
    })();