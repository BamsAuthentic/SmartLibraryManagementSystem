# 📚 BiblioSys — Système de Gestion de Bibliothèque

> Projet POO complet avec les patrons de conception **Factory**, **Singleton** et **Observer**

---

## 🏗 Architecture du Projet

```
library-system/
├── package.json
├── README.md
│
├── public/
│   └── index.html              ← Interface web interactive (ouvrir dans navigateur)
│
└── src/
    ├── main.js                 ← Point d'entrée + démo console complète
    │
    ├── models/                 ← Sous-système : Classes métier
    │   ├── User.js             → User (abstraite), Student, Teacher
    │   ├── Book.js             → Livre avec état (disponible/emprunté)
    │   └── BorrowTransaction.js→ Transaction d'emprunt / retour
    │
    ├── patterns/               ← Patrons de conception
    │   ├── UserFactory.js      → PATRON FACTORY  — création d'utilisateurs
    │   └── ObserverPattern.js  → PATRON OBSERVER — notifications
    │
    ├── services/
    │   └── LibrarySystem.js    → PATRON SINGLETON — cœur du système
    │
    └── tests/
        └── library.test.js     ← 35+ tests unitaires
```

---

## 🎯 Patrons de Conception Appliqués

### 1. 🏭 FACTORY — `UserFactory`
**Fichier :** `src/patterns/UserFactory.js`

Centralise la création d'objets `User` sans exposer la logique de construction :

```js
// Avant (couplé) :
const u = new Student(id, name, email, studentId, program);

// Après (Factory) :
const u = UserFactory.createUser('student', { name, email, studentId, program });
const t = UserFactory.createUser('teacher', { name, email, employeeId, department });
```

**Avantage :** Ajouter un nouveau type (`Bibliothécaire`, `Externe`) ne modifie que la Factory.

---

### 2. 🔒 SINGLETON — `LibrarySystem`
**Fichier :** `src/services/LibrarySystem.js`

Garantit une seule instance du système central :

```js
const lib1 = LibrarySystem.getInstance(); // crée l'instance
const lib2 = LibrarySystem.getInstance(); // retourne la même

lib1 === lib2; // → true

new LibrarySystem(); // → Error: "Singleton — utilisez getInstance()"
```

**Avantage :** Tous les modules partagent le même état global de la bibliothèque.

---

### 3. 👁 OBSERVER — `NotificationService`
**Fichier :** `src/patterns/ObserverPattern.js`

`LibrarySystem` (Observable) notifie `NotificationService` (Observer) à chaque événement :

```js
// Événements émis automatiquement :
// BOOK_BORROWED  → "Vous avez emprunté X. À rendre avant le DD/MM/YYYY"
// BOOK_RETURNED  → "Retour confirmé de X. Merci !"
// BOOK_OVERDUE   → "⚠️ RETARD : X aurait dû être rendu le ..."
// DUE_SOON       → "🔔 Rappel : X doit être rendu dans N jour(s)"
```

**Avantage :** Ajouter un nouveau canal (email, SMS) = ajouter un Observer, sans toucher `LibrarySystem`.

---

## 🖥 Étapes d'Installation & Exécution sur VSCode

### Prérequis
- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **VSCode** — [code.visualstudio.com](https://code.visualstudio.com)

---

### Étape 1 — Ouvrir le projet dans VSCode

1. Décompressez `library-system.zip`
2. Dans VSCode : **Fichier → Ouvrir le dossier…** → sélectionnez `library-system/`
3. Ouvrez le terminal intégré : **Ctrl+`** (ou Terminal → Nouveau Terminal)

---

### Étape 2 — Lancer la démo console

```bash
node src/main.js
```

Vous verrez dans le terminal :
```
── 0. PATRON SINGLETON ──
  ✔ lib1 === lib2 → true

── 1. PATRON FACTORY ──
  ✔ Créé : Étudiant — Aminata Diallo (USR-0001)
  ✔ Créé : Enseignant — Prof. Ibrahima Fall (USR-0003)

── 3. PATRON OBSERVER ──
  ✔ Transaction : TX-00001 — Échéance : 10/06/2025
...
  ✅ Démonstration complète terminée avec succès !
```

---

### Étape 3 — Lancer les tests unitaires

```bash
node src/tests/library.test.js
```

Résultat attendu :
```
  ── SINGLETON ──
  ✔  getInstance() retourne toujours la même instance
  ✔  new LibrarySystem() lève une erreur

  ── FACTORY ──
  ✔  createUser("student") retourne une instance de Student
  ...

  ══════════════════════════════════════════════
  ✅ 35/35 tests réussis (100%)
  ══════════════════════════════════════════════
```

---

### Étape 4 — Ouvrir l'interface Web

Option A — Directement dans le navigateur :
```
Double-clic sur public/index.html
```

Option B — Avec le serveur Live Server (extension VSCode recommandée) :
1. Installer l'extension **Live Server** dans VSCode
2. Clic droit sur `public/index.html` → **Open with Live Server**
3. Navigateur s'ouvre sur `http://localhost:5500`

---

### Étape 5 — Explorer le code dans VSCode

Extensions VSCode recommandées pour ce projet :
- **ESLint** — vérification syntaxique
- **JavaScript (ES6) code snippets** — autocomplétion
- **Live Server** — serveur web local
- **Better Comments** — coloration des commentaires

Pour naviguer dans le code, utilisez :
- `Ctrl+P` → ouvrir un fichier rapidement
- `Ctrl+Shift+O` → aller à un symbole (classe, méthode)
- `F12` → aller à la définition
- `Shift+F12` → voir toutes les références

---

## 🔧 Utilisation Rapide (API Node.js)

```js
import { LibrarySystem } from './src/services/LibrarySystem.js';

// ── Singleton ──────────────────────────────────────────────
const lib = LibrarySystem.getInstance();

// ── Factory — Ajouter des utilisateurs ─────────────────────
const etudiant = lib.addUser('student', {
  name: 'Fatou Sow', email: 'fatou@ucad.sn',
  studentId: 'ETU-001', program: 'Génie Logiciel'
});

const prof = lib.addUser('teacher', {
  name: 'Dr. Diop', email: 'diop@ucad.sn',
  employeeId: 'PROF-010', department: 'Informatique'
});

// ── Ajouter des livres ──────────────────────────────────────
const livre = lib.addBook(
  'Clean Code', 'Robert C. Martin',
  '978-0-13-235088-4', 'Informatique'
);

// ── Emprunter (Observer notifie automatiquement) ────────────
const tx = lib.borrowBook(etudiant.id, livre.id, 14);
console.log(tx.id); // TX-00001

// ── Retourner ───────────────────────────────────────────────
lib.returnBook(tx.id);

// ── Voir les notifications reçues (Observer) ────────────────
etudiant.notifications.forEach(n => console.log(n.message));

// ── Statistiques ─────────────────────────────────────────────
console.log(lib.getStats());
// { totalUsers: 2, totalBooks: 1, availableBooks: 1, overdueBooks: 0, ... }
```

---

## 📐 Diagramme UML simplifié

```
┌──────────────────┐      ┌─────────────────────┐
│  «abstract»      │      │    UserFactory       │
│     User         │◄─────│  createUser(type)    │
│ + getRole()      │      │  [PATRON FACTORY]    │
│ + getMaxBooks()  │      └─────────────────────┘
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│Student│ │ Teacher │
│max: 3 │ │ max: 10 │
└───────┘ └─────────┘

┌──────────────────────────────────────┐
│          LibrarySystem               │
│        [PATRON SINGLETON]            │
│  - static #instance                  │
│  + getInstance(): LibrarySystem      │
│  + addUser(type, data): User         │
│  + addBook(...): Book                │
│  + borrowBook(uid, bid): Transaction │
│  + returnBook(txId): Transaction     │
│  + checkOverdues(): []               │
│  extends Observable [OBSERVER]       │
└──────────────┬───────────────────────┘
               │ notify(event, data)
               ▼
┌──────────────────────┐
│  NotificationService │
│  [PATRON OBSERVER]   │
│  update(event, data) │
│  → user.receiveNotif │
└──────────────────────┘
```

---

## 📋 Fonctionnalités Implémentées

| Fonctionnalité                        | Statut |
|---------------------------------------|--------|
| Classe abstraite `User`               | ✅     |
| Héritage `Student` / `Teacher`        | ✅     |
| Encapsulation (champs privés `#`)     | ✅     |
| Patron Factory — `UserFactory`        | ✅     |
| Patron Singleton — `LibrarySystem`    | ✅     |
| Patron Observer — `NotificationService` | ✅   |
| Ajouter utilisateurs & livres         | ✅     |
| Emprunter et rendre des livres        | ✅     |
| Limite d'emprunt par rôle             | ✅     |
| Notification emprunt / retour         | ✅     |
| Alerte retard (BOOK_OVERDUE)          | ✅     |
| Simulation de retard (démo)           | ✅     |
| Statistiques du système               | ✅     |
| Interface Web interactive             | ✅     |
| 35+ tests unitaires                   | ✅     |

---

## 👤 Auteur

Projet réalisé dans le cadre du module **Conception Orientée Objet**.
