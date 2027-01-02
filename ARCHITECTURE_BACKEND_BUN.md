# Architecture Backend & Base de données avec Bun — Projet_L2 (Propify)

> **Note importante** : Aucun fichier MLD (`.sql`, `.drawio`, `.loo`, image ou PDF) n’a été trouvé dans le dépôt `Projet_L2`. L’analyse ci-dessous s’appuie donc sur l’ensemble des pages HTML, formulaires et scripts JavaScript existants. Le schéma relationnel proposé est prêt à être **comparé et ajusté à votre MLD**.

---

## 1. Résumé de l’inspection du dépôt

**Application** : **Propify** (anciennement *ImmoGest* — le préfixe `immogest.*` est encore présent dans `localStorage`), un gestionnaire de patrimoine immobilier et de loyers (contexte RDC / Kinshasa : *Limete*, *Gombe*, *SNEL*, *REGIDESO*, *USD*, *+243*, *Mobile Money*, *Carte d’électeur*).

**Environnement détecté** : **Bun `1.5.0`** est déjà installé localement. Il intègre nativement TypeScript, `Bun.serve()`, `bun:sqlite`, `Bun.sql` (PostgreSQL/MySQL/SQLite), `Bun.password` (Argon2id/bcrypt), le chargement automatique de `.env` et `bun test`.

### Pages actives vs fichiers dupliqués

| Statut | Fichiers | Remarque |
| :--- | :--- | :--- |
| **Pages actives** | `login.html`, `bg.html` (tableau de bord), `residences.html`, `locataire.html`, `paiement.html`, `compteur.html`, `prestataire.html`, `archives.html`, `parametre.html` | Liées entre elles par la barre de navigation. |
| **Doublons / maquettes** | `index.html`, `bg-opti.html`, `prestataire1.html`, `js/login.js` | `login.html` utilise un `<script>` inline et **n’importe pas** `js/login.js`. `prestataire1.html` pointe encore vers `index.html`. |

### Inventaire des clés `localStorage` actuelles (~18 clés)

Toutes les données sont actuellement dispersées dans le navigateur, parfois en double ou en format fragile :

- **Biens & résidences** : `residences`, `biens`, `deleted_residences`, `immogest_residence_affectations_v1`
- **Locataires & baux** : `tenants`, `locataire_page_tenants`, `deleted_tenants`, `terminated_contracts`, `immogest_v3_db`
- **Finance & charges** : `payments`, `invoices`, `compteur_page_invoices`
- **Maintenance** : `prestataires`, `interventions` (stockés sous forme de **tableaux positionnels** `[logement, travaux, prestataire, date, "120 $", ...]`)
- **Archives & alertes** : `archives`, `notifications`
- **Compte & préférences** : `immogest.profile`, `immogest.security.*`, `immogest.notifications.*`, `immogest.preferences.*`, `immogest.motion-enabled`

### Anomalies structurelles repérées dans le frontend

1. **Identifiants codés en dur et incohérents** : `dayan` / `smash` dans `login.html:981` et `dayan` / `Smash` dans `js/login.js:242`.
2. **Mot de passe client faible** : `js/parametre.js` (lignes 280–388) stocke un hash SHA-256 dans `localStorage`.
3. **Carnet de locataire non persisté** : `notebookRecords` dans `js/locataire.js` est perdu à chaque rechargement.
4. **Formats de dates et montants mélangés** : `"03 Déc. 2026"`, `"2026-12"`, `"2026-12-05"` et montants en chaînes formatées (`"120 $"`).
5. **Clés de suppression manuelles** : `deleted_tenants` et `deleted_residences` contournent l’absence de `ON DELETE` / *soft delete*.
6. **Bug mineur repéré** : `js/script.js:554` affiche deux `<option value="USD">` identiques dans le sélecteur de devise (alors que `js/parametre.js` gère `eur` et `usd`).
7. **41 usages de `innerHTML =`** dans `js/`, avec plusieurs interpolations non échappées (voir section 6).

---

## 2. Choix techniques & dépendances (Bun 1.5)

### Quel moteur de base de données choisir ?

| Critère | **SQLite (`bun:sqlite`)** ⭐ recommandé pour L2 | **PostgreSQL (`Bun.sql` ou `postgres`)** |
| :--- | :--- | :--- |
| Installation | **Aucune** (intégré dans Bun, un seul fichier `data/propify.db`) | Serveur externe ou Docker requis |
| Performances | Très rapides en mono-serveur (jusqu’à des milliers de biens/paiements) | Idéal pour forte concurrence / multi-serveurs |
| Intégrité relationnelle | Très bonne **si** `PRAGMA foreign_keys = ON` est activé | Complète (types `NUMERIC`, `ENUM`, `TIMESTAMPTZ`, `UUID`) |
| Déploiement / soutenance | Copier le projet suffit (zéro dépendance infra) | Nécessite un hébergeur Postgres (Neon, Supabase, VPS) |
| Évolution future | Migration simple vers Postgres grâce à Drizzle ORM | Déjà prêt pour la prod distribuée |

> **Recommandation** : démarrez avec **SQLite (`bun:sqlite`)** en mode `WAL` + `Drizzle ORM`. Si votre soutenance ou hébergement impose PostgreSQL/MySQL, le passage est très rapide car le schéma Drizzle reste presque identique.

### Deux options d’architecture pour les dépendances

#### Option A — Minimale (100 % Bun natif + Zod)
Adaptée si vous devez limiter au maximum les bibliothèques externes en L2 :
- Serveur & routage : **`Bun.serve()`** (routeur intégré dans Bun)
- BDD : **`bun:sqlite`** (intégré)
- Mots de passe : **`Bun.password`** (Argon2id intégré)
- Validation : **`zod`** (seule vraie dépendance runtime)
- Dev : **`@types/bun`**

#### Option B — Structurée & recommandée (Hono + Drizzle + Zod) ⭐

| Dépendance | Type | Rôle |
| :--- | :--- | :--- |
| `hono` | runtime | Framework HTTP ultra-léger, conçu pour Bun (routeur propre, middlewares CORS, logger, secureHeaders, cookies). |
| `drizzle-orm` | runtime | ORM TypeScript léger, requêtes typées et protégées contre l’injection SQL, fonctionne avec `bun:sqlite` et PostgreSQL. |
| `zod` | runtime | Validation stricte des requêtes HTTP (corps JSON, query params, IDs) + génération des types TS. |
| `drizzle-kit` | dev | Génération et exécution des migrations SQL versionnées + `drizzle-kit studio` pour visualiser la BDD. |
| `@types/bun` | dev | Typage TypeScript des API natives de Bun. |

*Dépendances optionnelles selon vos besoins futurs :*
- `pdfkit` (ou `@react-pdf/renderer` / `typst` CLI) : pour générer de vraies **quittances PDF** au lieu des fichiers `.txt` actuels (`paiement.js`, `archives.js`).
- `pino` : logs JSON structurés (facultatif en L2 ; le middleware `logger` de Hono suffit au début).
- `vitest` : inutile ici, **`bun test`** est déjà intégré et rapide.

**Installation rapide (Option B) :**
```bash
bun init -y
bun add hono drizzle-orm zod
bun add -d drizzle-kit @types/bun
```

---

## 3. Organisation du projet recommandée

Pour garder le frontend actuel fonctionnel sans tout réécrire d’un coup, **servez les fichiers HTML/CSS/JS statiques depuis Bun** (même origine → zéro problème CORS et cookies `HttpOnly` faciles à gérer) :

```text
Projet_L2/
├── .env.example                 # Variables d'environnement documentées (sans secrets)
├── .env                         # Ignoré par Git (.gitignore)
├── .gitignore
├── package.json
├── tsconfig.json
├── drizzle.config.ts            # Config Drizzle Kit (SQLite / Postgres)
├── data/                        # Ignoré par Git (stocke propify.db et backups)
│   └── backups/
├── public/                      # Frontend actuel déplacé ici (nettoyé)
│   ├── login.html
│   ├── bg.html
│   ├── residences.html
│   ├── locataire.html
│   ├── paiement.html
│   ├── compteur.html
│   ├── prestataire.html
│   ├── archives.html
│   ├── parametre.html
│   ├── css/
│   ├── images/
│   ├── video/
│   └── js/
│       ├── api.js               # Client fetch() centralisé (gestion 401, erreurs, JSON)
│       └── ...                  # Scripts existants migrés progressivement
└── src/
    ├── index.ts                 # Point d'entrée Bun.serve()
    ├── app.ts                   # Instance Hono, middlewares globaux, montage des routes
    ├── config/
    │   └── env.ts               # Validation Zod des variables d'environnement au démarrage
    ├── db/
    │   ├── index.ts             # Connexion SQLite (WAL + foreign_keys) + instance Drizzle
    │   ├── schema.ts            # Schéma relationnel complet (aligné sur votre MLD)
    │   ├── migrations/          # Fichiers SQL versionnés générés par drizzle-kit
    │   └── seed.ts              # Données de démonstration (Palmiers, Étoile, Mbala, etc.)
    ├── middleware/
    │   ├── auth.ts              # Vérification du cookie de session -> c.set("user", ...)
    │   ├── error.ts             # Gestion centralisée des erreurs (sans fuite de stack trace)
    │   └── rateLimit.ts         # Limitation de tentatives (login, reset mot de passe)
    ├── lib/
    │   ├── crypto.ts            # Hash/verify Argon2id (Bun.password) + tokens aléatoires
    │   ├── money.ts             # Conversions centimes <-> unités monétaires
    │   ├── dates.ts             # Helpers ISO-8601 et périodes YYYY-MM
    │   └── references.ts        # Génération transactionnelle CTR-001, LOC-2026-001, REC-2026-001
    └── modules/                 # Découpage par domaine métier (routes + schemas Zod + service)
        ├── auth/                # login, register, logout, me, password
        ├── dashboard/           # KPIs et résumé global
        ├── properties/          # résidences & logements (units)
        ├── tenants/             # locataires & carnet mensuel
        ├── leases/              # contrats de bail & résiliation
        ├── payments/            # loyers, paiements & quittances
        ├── invoices/            # factures SNEL & REGIDESO
        ├── providers/           # prestataires & interventions
        ├── archives/            # dossiers annuels & export JSON/CSV
        ├── notifications/       # alertes persistantes & échéances calculées
        └── settings/            # profil bailleur & préférences
```

**Pourquoi ce découpage par `modules/` ?**
Chaque module contient :
- `<nom>.routes.ts` : définition des endpoints HTTP et statut de réponse
- `<nom>.schema.ts` : schémas Zod (validation entrée)
- `<nom>.service.ts` : logique métier + requêtes BDD (ex. calcul du solde dû et du statut `paid`/`partial`/`overdue` côté serveur)

---

## 4. Schéma de base de données proposé (à aligner avec votre MLD)

### Diagramme Entité-Relation (ER)

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "possède"
    USERS ||--|| USER_PREFERENCES : "configure"
    USERS ||--o{ RESIDENCES : "gère"
    USERS ||--o{ TENANTS : "gère"
    USERS ||--o{ PROVIDERS : "gère"
    USERS ||--o{ NOTIFICATIONS : "reçoit"
    USERS ||--o{ AUDIT_LOGS : "génère"

    RESIDENCES ||--o{ UNITS : "contient"
    TENANTS ||--o{ LEASES : "signe"
    UNITS ||--o{ LEASES : "est loué par"

    LEASES ||--o{ PAYMENTS : "génère"
    LEASES ||--o{ NOTEBOOK_ENTRIES : "suit"
    LEASES ||--o{ ARCHIVE_DOCUMENTS : "archive"
    UNITS ||--o{ UTILITY_INVOICES : "reçoit"
    TENANTS o|--o{ UTILITY_INVOICES : "concerne"

    RESIDENCES o|--o{ INTERVENTIONS : "subit"
    UNITS o|--o{ INTERVENTIONS : "subit"
    PROVIDERS ||--o{ INTERVENTIONS : "réalise"
```

### Correspondance `localStorage` → Tables SQL

| Clé `localStorage` actuelle | Table(s) SQL cible(s) |
| :--- | :--- |
| *(identifiants hardcodés)* + `immogest.profile` | `users`, `sessions` |
| `immogest.preferences.*`, `immogest.notifications.*`, `immogest.security.*`, `immogest.motion-enabled` | `user_preferences` |
| `residences`, `biens`, `deleted_residences` | `residences` + `units` (avec `deleted_at`) |
| `tenants`, `locataire_page_tenants`, `deleted_tenants`, `immogest_v3_db` | `tenants` (avec `deleted_at`) |
| `immogest_residence_affectations_v1`, `terminated_contracts` | `leases` (table d’association porteuse du contrat) |
| `notebookRecords` *(non persisté actuellement)* | `notebook_entries` |
| `payments` | `payments` |
| `invoices`, `compteur_page_invoices` | `utility_invoices` |
| `prestataires` | `providers` |
| `interventions` | `interventions` |
| `archives` | `archive_documents` (+ agrégations SQL par année) |
| `notifications` | `notifications` (+ calcul dynamique des échéances ≤ 7 jours) |

### Règles de modélisation essentielles

1. **Montants en entiers (`INTEGER`, en centimes)** : ex. `400.00 $` → `40000`. Évite les erreurs d’arrondi flottant (`0.1 + 0.2 !== 0.3`). *(En PostgreSQL, `NUMERIC(12,2)` est aussi un très bon choix.)*
2. **Dates strictement en ISO-8601** : `YYYY-MM-DD` pour les dates métier (`due_date`, `paid_at`), `YYYY-MM` pour les périodes mensuelles (`period`), et timestamps UTC ISO pour `created_at` / `updated_at`. Le formatage français (`"03 Déc. 2026"`) se fait **uniquement à l’affichage**.
3. **Séparer `residences` (immeubles) et `units` (logements louables)** : dans le front actuel, une résidence et ses appartements sont mélangés dans le même tableau `residences`. Un bien indépendant (villa/maison) est une résidence avec 1 seul `unit` (ou un `unit` avec `residence_id = NULL`).
4. **Modéliser le bail dans une table `leases`** : au lieu de stocker l’appartement, le loyer et la caution directement dans `tenants`, `leases` garde tout l’historique (un locataire peut changer de logement, et un logement peut avoir plusieurs locataires successifs).
5. **Conserver l’historique financier (`soft delete` + `ON DELETE RESTRICT`)** : ne jamais supprimer physiquement un locataire ou un logement qui possède des paiements ou factures. Utiliser `deleted_at` (soft delete) et `status = 'terminated'` pour les baux rompus.
6. **Contrainte d’unicité sur les clés métier** :
   - `UNIQUE (owner_id, email)` sur `users` (ou `UNIQUE(email)` / `UNIQUE(username)`)
   - `UNIQUE (owner_id, matricule)` sur `tenants`
   - `UNIQUE (owner_id, contract_number)` sur `leases`
   - `UNIQUE (owner_id, receipt_number)` sur `payments`
   - Index unique partiel : **un seul bail actif par logement** (`CREATE UNIQUE INDEX idx_active_lease_unit ON leases(unit_id) WHERE status = 'active'`).
   - `UNIQUE (lease_id, period)` sur `notebook_entries`
7. **Pragmas SQLite obligatoires à chaque ouverture** :
   - `PRAGMA foreign_keys = ON;` (désactivé par défaut en SQLite !)
   - `PRAGMA journal_mode = WAL;` (meilleure concurrence lecture/écriture)
   - `PRAGMA busy_timeout = 5000;`
8. **Index recommandés** : `payments(lease_id, period)`, `payments(status, due_date)`, `utility_invoices(provider, status, due_date)`, `interventions(status, payment_status)`, `notifications(owner_id, is_read, created_at)`, `sessions(expires_at)`.

---

## 5. Conception des routes API REST

Toutes les routes API sont préfixées par **`/api/v1`**. Sauf `/auth/login`, `/auth/register` et `/health`, **toutes exigent une session valide**.

### Format de réponse homogène

```json
// Succès (liste paginée)
{
  "data": [...],
  "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }
}

// Erreur
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Le montant doit être strictement positif.",
    "details": [{ "field": "amountCents", "message": "Expected > 0" }]
  }
}
```

### Tableau complet des routes

#### Système & Authentification
| Méthode | Route | Description | Codes HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Vérifie que le serveur et la BDD répondent | `200` |
| `POST` | `/api/v1/auth/register` | Crée un compte bailleur + préférences par défaut | `201`, `400`, `409` |
| `POST` | `/api/v1/auth/login` | Vérifie les identifiants (Argon2id) + pose le cookie `HttpOnly` | `200`, `401`, `429` |
| `POST` | `/api/v1/auth/logout` | Supprime la session en BDD + efface le cookie | `204` |
| `GET` | `/api/v1/auth/me` | Retourne le profil connecté et ses préférences | `200`, `401` |
| `PATCH` | `/api/v1/auth/password` | Change le mot de passe + invalide les autres sessions | `204`, `400`, `401` |

#### Profil, Paramètres & Tableau de bord
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/settings/profile` | Lit le profil bailleur (`name`, `email`, `phone`, `company`, `address`, `bio`) |
| `PATCH` | `/api/v1/settings/profile` | Met à jour le profil bailleur |
| `GET` | `/api/v1/settings/preferences` | Lit les préférences (alertes, fréquence, format date, devise, page accueil, animations) |
| `PATCH` | `/api/v1/settings/preferences` | Met à jour les préférences |
| `GET` | `/api/v1/dashboard/summary?period=2026-12` | Agrège côté SQL : résidences, logements occupés/libres, loyers attendus/encaissés/restants, derniers paiements, alertes |

#### Résidences & Logements (`properties`)
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/residences?search=&page=1&limit=20` | Liste des résidences avec taux d’occupation calculé |
| `POST` | `/api/v1/residences` | Crée une résidence (et optionnellement un logement initial) |
| `GET` | `/api/v1/residences/:id` | Détail d’une résidence + ses logements |
| `PATCH` | `/api/v1/residences/:id` | Modifie une résidence |
| `DELETE` | `/api/v1/residences/:id` | Soft delete (refusé en `409` si un bail actif existe) |
| `GET` | `/api/v1/units?residenceId=&available=true` | Liste des logements (filtre disponibles pour le formulaire locataire) |
| `POST` | `/api/v1/residences/:id/units` | Ajoute un appartement / logement dans une résidence |
| `PATCH` | `/api/v1/units/:id` | Modifie un logement (`monthlyRentCents`, `rentDueDay`, `rooms`, `bedrooms`, etc.) |
| `DELETE` | `/api/v1/units/:id` | Soft delete (refusé en `409` si occupé) |

#### Locataires & Contrats (`tenants`, `leases`)
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/tenants?search=&status=all|active|inactive&page=1` | Recherche/filtre serveur (nom, matricule, téléphone, contrat) |
| `POST` | `/api/v1/tenants` | Crée un locataire (et éventuellement son bail initial dans une **transaction**) |
| `GET` | `/api/v1/tenants/:id` | Fiche complète + bail actif + historique baux |
| `PATCH` | `/api/v1/tenants/:id` | Modifie le dossier locataire |
| `DELETE` | `/api/v1/tenants/:id` | Soft delete (préserve l’historique financier) |
| `GET` | `/api/v1/tenants/:id/notebook?year=2026` | Lit les 12 lignes du carnet mensuel |
| `PUT` | `/api/v1/tenants/:id/notebook/:year` | Enregistre (upsert) les entrées du carnet |
| `GET` | `/api/v1/leases?status=active` | Liste des baux |
| `POST` | `/api/v1/leases` | Crée / affecte un bail (`tenantId`, `unitId`, loyer, échéance, caution) |
| `POST` | `/api/v1/leases/:id/terminate` | Rompt le contrat (`status = 'terminated'`, `end_date = aujourd'hui`, libère le logement) |

#### Paiements & Quittances (`payments`)
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/payments?search=&status=&period=&sort=&dir=&page=1&limit=10` | Liste filtrée/triée/paginée + totaux |
| `POST` | `/api/v1/payments` | Enregistre un paiement — **le serveur recalcule** `expectedAmountCents`, `dueAmountCents`, `status` et génère `REC-YYYY-NNN` |
| `GET` | `/api/v1/payments/:id` | Détail d’un paiement |
| `PATCH` | `/api/v1/payments/:id` | Modifie un paiement (avec recalcul serveur) |
| `DELETE` | `/api/v1/payments/:id` | Supprime / annule un paiement (tracé dans `audit_logs`) |
| `GET` | `/api/v1/payments/:id/receipt` | Données structurées ou PDF téléchargeable de la quittance |

#### Compteurs SNEL / REGIDESO (`invoices`)
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/invoices?provider=SNEL|REGIDESO&status=&search=` | Liste des factures + totaux SNEL/REGIDESO/impayés |
| `POST` | `/api/v1/invoices` | Crée une facture |
| `PATCH` | `/api/v1/invoices/:id` | Modifie une facture ou bascule son statut (`paid` ↔ `unpaid`) |
| `DELETE` | `/api/v1/invoices/:id` | Supprime une facture |

#### Prestataires & Interventions (`providers`, `interventions`)
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/providers` | Liste des prestataires |
| `POST` | `/api/v1/providers` | Ajoute un prestataire |
| `PATCH` | `/api/v1/providers/:id` | Modifie un prestataire |
| `DELETE` | `/api/v1/providers/:id` | Soft delete (garde le lien historique sur les interventions) |
| `GET` | `/api/v1/interventions?status=&paymentStatus=` | Liste des interventions + totaux (en cours, terminées) |
| `POST` | `/api/v1/interventions` | Enregistre une intervention |
| `PATCH` | `/api/v1/interventions/:id` | Modifie une intervention ou son état de paiement |
| `DELETE` | `/api/v1/interventions/:id` | Supprime une intervention |

#### Archives & Notifications
| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/archives/years` | Résumé par année (loyers encaissés, attendus, nb docs) |
| `GET` | `/api/v1/archives/years/:year?search=` | Documents archivés d’une année (baux, EDL, quittances, cautions) |
| `POST` | `/api/v1/archives/documents` | Ajoute un document d’archive (ex. état des lieux, décompte de caution) |
| `GET` | `/api/v1/archives/export` | Export complet JSON (remplace l’export `localStorage` de `parametre.html`) |
| `GET` | `/api/v1/notifications?unreadOnly=false&limit=30` | Notifications stockées + échéances ≤ 7 jours calculées |
| `PATCH` | `/api/v1/notifications/:id/read` | Marque une notification comme lue |
| `POST` | `/api/v1/notifications/read-all` | Marque tout comme lu |

---

## 6. Sécurité : constats actuels & plan de protection

### Vulnérabilités repérées dans l’existant

| Sévérité | Fichier / endroit | Problème | Correctif |
| :--- | :--- | :--- | :--- |
| **Critique** | `login.html:981`, `js/login.js:242` | Mot de passe en clair côté client (`dayan` / `smash` et `Smash`), contournable via DevTools ou accès direct à `bg.html`. | Auth serveur + `Bun.password` (Argon2id) + protection de toutes les routes et pages. |
| **Critique** | `js/parametre.js:280-388` | Hachage SHA-256 rapide côté navigateur dans `localStorage` (cassable rapidement en brute-force). | Supprimer le hash client ; utiliser `Bun.password.hash()` côté serveur (Argon2id avec sel aléatoire). |
| **Haute** | `js/script.js:348,400,464-466` & `js/paiement.js:434,441,1043` | Interpolations directes dans `innerHTML` et `onclick="openReceiptPreview('...')"` → **risque XSS** si un nom/libellé contient `<script>` ou `'`. | Utiliser `textContent`, `addEventListener` et échapper systématiquement toute donnée affichée. |
| **Haute** | Toutes les pages internes | Aucune vérification de session / isolation des données. | Middleware auth serveur + filtrage **systématique** par `owner_id = user.id` (anti-IDOR). |
| **Moyenne** | `paiement.js` / `compteur.js` | Calculs métier (`expectedAmount`, `dueAmount`, `status`) faits côté client. | Ne jamais faire confiance au client : **tout recalculer côté serveur** dans une transaction. |

### Checklist sécurité backend Bun

1. **Mots de passe** : utiliser exclusivement `Bun.password.hash(password, { algorithm: "argon2id" })` et `Bun.password.verify()`.
2. **Sessions serveur (recommandé plutôt qu’un JWT en `localStorage`)** :
   - Générer un token aléatoire de 32 octets (`crypto.getRandomValues`).
   - Stocker uniquement son **hash SHA-256** dans la table `sessions` (si la BDD fuit, les tokens ne sont pas réutilisables).
   - Envoyer le token via cookie **`HttpOnly; SameSite=Lax; Path=/`** (+ **`Secure`** en HTTPS / production).
   - Expiration (ex. 24 h, ou 30 min d’inactivité si l’option `autoLogout` de `parametre.html` est cochée).
   - Sur `POST /auth/login`, répondre avec un **message générique** (*"Identifiants incorrects"*) pour éviter l’énumération de comptes.
3. **Isolation multi-utilisateurs (anti-IDOR)** : chaque requête SQL de lecture, modification ou suppression doit inclure `WHERE id = ? AND owner_id = ?`. Un utilisateur connecté ne doit jamais pouvoir lire ou modifier les données d’un autre en changeant un ID dans l’URL.
4. **Injection SQL** : toujours passer par Drizzle ORM ou les requêtes préparées (`db.query("... WHERE id = ?").get(id)`). Zéro concaténation de chaînes SQL.
5. **Validation des entrées** : schéma **Zod** obligatoire sur chaque `POST`/`PATCH`/`PUT`, avec longueurs max (`max(120)`), bornes numériques (`min(1).max(28)` pour `rentDueDay`, `amountCents > 0`), et listes fermées (`z.enum(["SNEL", "REGIDESO"])`).
6. **En-têtes HTTP & CSRF** :
   - Middleware `secureHeaders()` de Hono (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`).
   - Ajouter une **Content-Security-Policy (CSP)** stricte (dès que les `<script>`/`onclick` inline seront déplacés dans des fichiers `.js`).
   - Vérifier l’en-tête `Origin` sur les requêtes mutantes (`POST`/`PUT`/`PATCH`/`DELETE`) en complément de `SameSite=Lax`.
   - CORS strict : si le front est servi par Bun sur la même origine, **ne pas activer `origin: "*"`**.
7. **Limitation de débit (rate limiting)** : bloquer temporairement après ex. 5–10 tentatives échouées par IP/email sur `/api/v1/auth/login`.
8. **Secrets & configuration** :
   - Ne jamais commiter `.env`, `data/*.db`, ni les mots de passe dans le dépôt.
   - Ajouter un `.gitignore` contenant `node_modules/`, `.env`, `data/*.db*`, `data/backups/`.
9. **Erreurs propres** : ne jamais renvoyer les messages internes SQLite ou la stack trace au client (logger côté serveur, renvoyer un JSON d’erreur standardisé).
10. **Sauvegardes** : prévoir un script simple `bun run db:backup` (ex. `VACUUM INTO 'data/backups/propify-YYYY-MM-DD.db'`).
11. **Rappel RGPD / confidentialité** : les numéros de téléphone et pièces d’identité (`idDoc`, carte d’électeur, passeport) sont des données personnelles sensibles — ne les exposer que sur la fiche détail et jamais dans des endpoints publics ou des logs.

---

## 7. Plan de migration progressif (`localStorage` → API Bun)

1. **Nettoyer la structure** : déplacer les fichiers actifs dans `public/` et archiver/supprimer les doublons (`bg-opti.html`, `prestataire1.html`, `index.html`, ancien `js/login.js` inline fusionné dans `public/js/login.js`).
2. **Initialiser Bun + Drizzle + SQLite** : créer `package.json`, `.env`, `.gitignore`, `src/db/index.ts` et `src/db/schema.ts` aligné sur votre MLD.
3. **Générer la migration et le seed** : `bunx drizzle-kit generate && bunx drizzle-kit migrate && bun run src/db/seed.ts`.
4. **Mettre en place l’authentification** : routes `/auth/*`, cookie `HttpOnly`, protection des pages HTML internes et redirection vers `/login.html` si `401`.
5. **Créer `public/js/api.js`** : un petit wrapper `fetch()` centralisé (envoi `credentials: "same-origin"`, gestion JSON, redirection automatique sur `401`).
6. **Migrer module par module** (ordre logique des dépendances) :
   1. `residences.html` + `units`
   2. `locataire.html` + `leases` + `notebook_entries`
   3. `paiement.html` + `payments` (et recalcul serveur)
   4. `compteur.html` + `utility_invoices`
   5. `prestataire.html` + `providers` + `interventions`
   6. `archives.html` + `archive_documents`
   7. `bg.html` (tableau de bord branché sur `/dashboard/summary`)
   8. `parametre.html` (profil, préférences, mot de passe, export JSON)
7. **Importer vos données existantes** *(optionnel)* : utiliser le bouton *"Exporter les données locales"* déjà présent dans `parametre.html` (`propify-donnees-locales.json`) et écrire un script `src/db/import-local.ts` pour injecter ces données en base.
8. **Ajouter des tests** avec `bun test` (au moins : login, refus `401` sans session, isolation entre deux utilisateurs `owner_id`, calcul du solde d’un paiement partiel, refus de suppression d’un logement occupé).

---

## 8. Exemples de code de démarrage

### `package.json` (scripts utiles)

```json
{
  "name": "propify-backend",
  "type": "module",
  "scripts": {
    "dev": "bun --watch src/index.ts",
    "start": "bun src/index.ts",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:seed": "bun src/db/seed.ts",
    "db:backup": "bun src/db/backup.ts",
    "test": "bun test"
  }
}
```

### `.env.example`

```env
PORT=3000
NODE_ENV=development
DATABASE_PATH=./data/propify.db
SESSION_TTL_HOURS=24
COOKIE_SECURE=false
```

### `src/db/index.ts` (SQLite via `bun:sqlite` + Drizzle)

```ts
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as schema from "./schema";

const dbPath = process.env.DATABASE_PATH ?? "./data/propify.db";
mkdirSync(dirname(dbPath), { recursive: true });

export const sqlite = new Database(dbPath);
sqlite.exec("PRAGMA foreign_keys = ON;");
sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA busy_timeout = 5000;");

export const db = drizzle(sqlite, { schema });
```

### Extrait de `src/db/schema.ts` (cœur métier)

```ts
import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(), // Argon2id via Bun.password
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("owner"), // owner | manager | admin
  createdAt: text("created_at").notNull(),
});

export const residences = sqliteTable("residences", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(), // Résidence | Immeuble | Maison | Autre
  commune: text("commune").notNull(),
  quartier: text("quartier").notNull(),
  address: text("address").notNull(),
  capacity: integer("capacity").notNull().default(1),
  imageUrl: text("image_url"),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").notNull(),
});

export const units = sqliteTable("units", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  residenceId: text("residence_id").notNull().references(() => residences.id, { onDelete: "restrict" }),
  label: text("label").notNull(), // ex. "Appt A1"
  monthlyRentCents: integer("monthly_rent_cents").notNull(), // ex. 40000 = 400.00 $
  currency: text("currency").notNull().default("USD"),
  rentDueDay: integer("rent_due_day").notNull().default(5), // 1..28
  bedrooms: integer("bedrooms"),
  rooms: integer("rooms"),
  deletedAt: text("deleted_at"),
});

export const tenants = sqliteTable("tenants", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  matricule: text("matricule").notNull(),
  lastName: text("last_name").notNull(),
  middleName: text("middle_name"),
  firstName: text("first_name").notNull(),
  phone: text("phone").notNull(),
  profession: text("profession"),
  idDocType: text("id_doc_type"),
  idDocNumber: text("id_doc_number"),
  emergencyContact: text("emergency_contact"),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").notNull(),
}, (t) => [
  uniqueIndex("idx_tenants_owner_matricule").on(t.ownerId, t.matricule),
]);

export const leases = sqliteTable("leases", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tenantId: text("tenant_id").notNull().references(() => tenants.id, { onDelete: "restrict" }),
  unitId: text("unit_id").notNull().references(() => units.id, { onDelete: "restrict" }),
  contractNumber: text("contract_number").notNull(),
  monthlyRentCents: integer("monthly_rent_cents").notNull(),
  currency: text("currency").notNull().default("USD"),
  rentDueDay: integer("rent_due_day").notNull().default(5),
  depositCents: integer("deposit_cents").notNull().default(0),
  startDate: text("start_date").notNull(), // YYYY-MM-DD
  endDate: text("end_date"),
  status: text("status").notNull().default("active"), // active | terminated
}, (t) => [
  uniqueIndex("idx_leases_owner_contract").on(t.ownerId, t.contractNumber),
  index("idx_leases_unit_status").on(t.unitId, t.status),
]);
```

*(À compléter selon votre MLD avec `sessions`, `user_preferences`, `payments`, `utility_invoices`, `notebook_entries`, `providers`, `interventions`, `archive_documents`, `notifications`, `audit_logs`.)*

### Exemple de hachage & vérification de mot de passe (`Bun.password`)

```ts
export async function hashPassword(plain: string): Promise<string> {
  return Bun.password.hash(plain, { algorithm: "argon2id" });
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return Bun.password.verify(plain, hash);
}
```

### Exemple de route sécurisée avec calcul serveur (`POST /api/v1/payments`)

```ts
import { Hono } from "hono";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "../../db";
import { leases, payments } from "../../db/schema";

const createPaymentSchema = z.object({
  leaseId: z.string().min(1),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  amountCents: z.number().int().positive(),
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  method: z.enum(["Virement bancaire", "Mobile Money", "Espèces", "Carte"]),
});

export const paymentsRoutes = new Hono();

paymentsRoutes.post("/", async (c) => {
  const user = c.get("user");
  const parsed = createPaymentSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, 400);
  }

  const { leaseId, period, amountCents, paidAt, method } = parsed.data;

  // Vérifie que le bail appartient bien à l'utilisateur connecté (anti-IDOR)
  const [lease] = await db
    .select()
    .from(leases)
    .where(and(eq(leases.id, leaseId), eq(leases.ownerId, user.id)));

  if (!lease) {
    return c.json({ error: { code: "NOT_FOUND", message: "Contrat introuvable." } }, 404);
  }

  // Tous les montants et le statut sont recalculés côté serveur
  const expectedAmountCents = lease.monthlyRentCents;
  const dueAmountCents = Math.max(expectedAmountCents - amountCents, 0);
  const status = amountCents >= expectedAmountCents ? "paid" : "partial";

  const [created] = await db.insert(payments).values({
    id: crypto.randomUUID(),
    ownerId: user.id,
    leaseId: lease.id,
    period,
    amountCents,
    expectedAmountCents,
    dueAmountCents,
    status,
    paidAt,
    method,
    createdAt: new Date().toISOString(),
  }).returning();

  return c.json({ data: created }, 201);
});
```

---

## 9. Prochaine étape conseillée

Si vous partagez votre **MLD** (texte, image, SQL ou capture *Looping*/*Draw.io*), je pourrai :
1. Vérifier les cardinalités et clés étrangères par rapport à l’existant (`Projet_L2`),
2. Générer directement le fichier `src/db/schema.ts` exact + les migrations SQL et le `seed.ts` avec vos données actuelles.
