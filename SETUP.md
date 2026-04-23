# YangoSup — Guide de démarrage

## Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript
- **UI**: Tailwind CSS (mobile-first)
- **Backend**: Firebase (Firestore + Authentication)
- **Déploiement**: Vercel

---

## 1. Installation

```bash
cd YangoSup
npm install
```

---

## 2. Configuration Firebase

### 2.1 Créer un projet Firebase
1. Aller sur [console.firebase.google.com](https://console.firebase.google.com)
2. Créer un nouveau projet (ex: `yangosup`)
3. Activer **Authentication** → Email/Password
4. Activer **Firestore Database** (mode production)
5. Dans Firestore, déployer les règles du fichier `firestore.rules`

### 2.2 Créer le premier utilisateur admin
Dans Firebase Console → Authentication → Ajouter un utilisateur :
- Email: `admin@yangosup.com`
- Mot de passe: choisissez un mot de passe fort

### 2.3 Copier les clés Firebase
1. Firebase Console → Paramètres du projet → Vos applications → Ajouter une app web
2. Copier les valeurs de configuration

### 2.4 Créer le fichier .env.local
```bash
cp .env.local.example .env.local
```

Remplir `.env.local` avec vos vraies valeurs :
```
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=yangosup.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=yangosup
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=yangosup.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## 3. Démarrer en développement

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

---

## 4. Données de démonstration

Après connexion, aller dans **Paramètres** → **Insérer les données demo**.

Cela insère dans Firebase :
- 5 chauffeurs (dont 1 inactif)
- 4 assurances (dont 2 expirant bientôt)
- 4 frais

---

## 5. Déploiement sur Vercel

```bash
npm install -g vercel
vercel
```

Configurer les variables d'environnement dans le dashboard Vercel (même que .env.local).

---

## Structure du projet

```
src/
├── app/               # Pages Next.js (App Router)
│   ├── login/         # Page de connexion
│   ├── dashboard/     # Tableau de bord
│   ├── chauffeurs/    # Gestion des chauffeurs
│   ├── versements/    # Saisie des versements
│   ├── frais/         # Gestion des frais
│   └── parametres/    # Paramètres + assurances + export
├── components/
│   ├── ui/            # Composants réutilisables (Button, Input, Modal...)
│   ├── layout/        # AppLayout + BottomNav
│   ├── dashboard/     # StatCard, AlertCard
│   ├── chauffeurs/    # ChauffeurCard, ChauffeurForm
│   ├── versements/    # VersementRow, VersementForm
│   ├── frais/         # FraisCard, FraisForm
│   └── assurances/    # AssuranceCard, AssuranceForm
├── contexts/          # AuthContext (Firebase Auth)
├── hooks/             # useChauffeurs, useVersements, useFrais, useAssurances
├── lib/               # firebase.ts, utils.ts, mockData.ts
└── types/             # Interfaces TypeScript
```

---

## Collections Firestore

| Collection   | Champs principaux |
|--------------|-------------------|
| `chauffeurs` | nom, telephone, montantJournalier, jourRepos, statut, immatriculation |
| `versements` | chauffeurId, chauffeurNom, date, montantAttendu, montantVerse, statut, commentaire |
| `frais`      | type, montant, date, immatriculation, commentaire |
| `assurances` | nomVehicule, immatriculation, dateDebut, dateFin, montant, commentaire |

---

## Règles métier

- Chauffeur : 6 jours de travail + 1 jour de repos (configurable)
- Statut versement auto-calculé : `paye` (versé ≥ attendu), `partiel` (0 < versé < attendu), `non_paye` (versé = 0)
- Alertes assurances : détection automatique des expirations dans 3 jours
- Export : CSV par collection ou JSON complet

---

## Démo screenshots

L'app est optimisée mobile (max-width 448px centré) avec :
- Header indigo sticky
- Navigation bottom fixe (5 onglets)
- Cartes blanches avec ombres légères
- Modals en bottom sheet sur mobile
