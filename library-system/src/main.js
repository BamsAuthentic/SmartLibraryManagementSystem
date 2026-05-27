// ============================================================
//  main.js — Point d'entrée principal + Scénario de démonstration
//  Exécuter : node src/main.js
// ============================================================

import { LibrarySystem } from './services/LibrarySystem.js';
import { UserFactory    } from './patterns/UserFactory.js';

const Colors = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  cyan:   '\x1b[36m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  blue:   '\x1b[34m',
  gray:   '\x1b[90m',
};
const c  = Colors;
const hr = () => console.log(c.gray + '─'.repeat(60) + c.reset);
const h1 = (t) => { hr(); console.log(c.bold + c.cyan + `  ${t}` + c.reset); hr(); };
const ok = (m) => console.log(c.green  + '  ✔ ' + c.reset + m);
const warn=(m) => console.log(c.yellow + '  ⚠ ' + c.reset + m);
const err= (m) => console.log(c.red    + '  ✗ ' + c.reset + m);
const info=(m) => console.log(c.blue   + '  ℹ ' + c.reset + m);

// ── 0. Vérification Singleton ──────────────────────────────
h1('0. PATRON SINGLETON — LibrarySystem');

const lib1 = LibrarySystem.getInstance();
const lib2 = LibrarySystem.getInstance();
const isSame = lib1 === lib2;
ok(`lib1 === lib2 → ${isSame}  (même instance)`);
info(`Instance : ${lib1.constructor.name}`);

try {
  // Tenter de créer une seconde instance directement
  new LibrarySystem();
} catch (e) {
  warn(`new LibrarySystem() → Erreur attendue : "${e.message}"`);
}

const lib = lib1;

// ── 1. PATRON FACTORY — Créer des utilisateurs ─────────────
h1('1. PATRON FACTORY — UserFactory.createUser()');

const student1 = lib.addUser('student', {
  name: 'Aminata Diallo',
  email: 'aminata@ucad.sn',
  studentId: 'ETU-2024-001',
  program: 'Informatique L3',
});
ok(`Créé : ${student1.getRole()} — ${student1.name} (${student1.id})`);
info(`  Limite livres : ${student1.getMaxBooks()}`);

const student2 = lib.addUser('student', {
  name: 'Moussa Ndiaye',
  email: 'moussa@ucad.sn',
  studentId: 'ETU-2024-002',
  program: 'Mathématiques M1',
});
ok(`Créé : ${student2.getRole()} — ${student2.name} (${student2.id})`);

const teacher = lib.addUser('teacher', {
  name: 'Prof. Ibrahima Fall',
  email: 'ifall@ucad.sn',
  employeeId: 'PROF-001',
  department: 'Informatique',
});
ok(`Créé : ${teacher.getRole()} — ${teacher.name} (${teacher.id})`);
info(`  Limite livres : ${teacher.getMaxBooks()}`);

// Test type invalide
try {
  UserFactory.createUser('admin', { name: 'X', email: 'x@x.com' });
} catch(e) {
  warn(`Type invalide → Erreur attendue : "${e.message}"`);
}

// ── 2. Gestion des livres ──────────────────────────────────
h1('2. GESTION DES LIVRES — addBook()');

const book1 = lib.addBook(
  'Algorithmes et Structures de Données', 'Thomas Cormen',
  '978-0-262-03384-8', 'Informatique'
);
ok(`[${book1.id}] "${book1.title}" — ${book1.available ? 'Disponible' : 'Emprunté'}`);

const book2 = lib.addBook(
  'Le Petit Prince', 'Antoine de Saint-Exupéry',
  '978-2-07-040850-4', 'Littérature'
);
ok(`[${book2.id}] "${book2.title}" — ${book2.available ? 'Disponible' : 'Emprunté'}`);

const book3 = lib.addBook(
  'Introduction à Python', 'Mark Lutz',
  '978-1-449-35573-9', 'Informatique'
);
ok(`[${book3.id}] "${book3.title}" — ${book3.available ? 'Disponible' : 'Emprunté'}`);

// Test ISBN dupliqué
try {
  lib.addBook('Doublon', 'Auteur', '978-0-262-03384-8', 'Test');
} catch(e) {
  warn(`ISBN dupliqué → Erreur attendue : "${e.message}"`);
}

// ── 3. PATRON OBSERVER — Emprunts + Notifications ──────────
h1('3. PATRON OBSERVER — borrowBook() → NotificationService');

info('Emprunt de book1 par student1...');
const tx1 = lib.borrowBook(student1.id, book1.id, 14);
ok(`Transaction : ${tx1.id} — Échéance : ${tx1.dueDate.toLocaleDateString('fr-FR')}`);

info('Emprunt de book2 par student1...');
const tx2 = lib.borrowBook(student1.id, book2.id, 7);
ok(`Transaction : ${tx2.id} — Échéance : ${tx2.dueDate.toLocaleDateString('fr-FR')}`);

info('Emprunt de book3 par teacher...');
const tx3 = lib.borrowBook(teacher.id, book3.id, 30);
ok(`Transaction : ${tx3.id} — Échéance : ${tx3.dueDate.toLocaleDateString('fr-FR')}`);

// Test : emprunt d'un livre déjà emprunté
try {
  lib.borrowBook(student2.id, book1.id);
} catch(e) {
  warn(`Livre non disponible → Erreur attendue : "${e.message}"`);
}

// ── 4. Consulter livres empruntés ─────────────────────────
h1('4. CONSULTATION — getBorrowedBooks()');

const borrowed = lib.getBorrowedBooks(student1.id);
info(`Livres empruntés par ${student1.name} :`);
borrowed.forEach(({ book, transaction }) => {
  console.log(`  • [${transaction.id}] "${book.title}" — ${transaction.getDaysRemaining()}j restants`);
});

// ── 5. Retour d'un livre ──────────────────────────────────
h1('5. RETOUR — returnBook()');

info(`Retour de "${book2.title}" par ${student1.name}...`);
lib.returnBook(tx2.id);
ok(`Retour enregistré — ${tx2.id}`);
info(`"${book2.title}" est de nouveau : ${book2.available ? 'DISPONIBLE' : 'EMPRUNTÉ'}`);

// ── 6. Simulation retard + Observer notification ───────────
h1('6. SIMULATION RETARD — Observer → BOOK_OVERDUE');

info(`Simulation d'un retard sur ${tx1.id}...`);
lib.simulateOverdue(tx1.id);
warn(`Notification BOOK_OVERDUE envoyée à ${student1.name}`);

// ── 7. Vérification automatique des retards ───────────────
h1('7. VÉRIFICATION RETARDS — checkOverdues()');

const overdues = lib.checkOverdues();
info(`Retards détectés : ${overdues.length}`);
overdues.forEach(({ tx, user, book }) => {
  console.log(`  • ${tx.id} — "${book.title}" → ${user.name}`);
});

// ── 8. Notifications reçues ────────────────────────────────
h1('8. NOTIFICATIONS — User.notifications');

[student1, student2, teacher].forEach(user => {
  const notifs = user.notifications;
  if (notifs.length === 0) return;
  info(`Notifications de ${user.name} (${notifs.length}) :`);
  notifs.forEach(n => console.log(`  → ${n.message}`));
});

// ── 9. Statistiques finales ────────────────────────────────
h1('9. STATISTIQUES — getStats()');

const stats = lib.getStats();
console.table(stats);

// ── 10. Log Observer ──────────────────────────────────────
h1('10. LOG OBSERVER — notificationLog');

const log = lib.notificationLog;
info(`Événements total capturés par NotificationService : ${log.length}`);
log.forEach(entry => {
  const time = new Date(entry.timestamp).toLocaleTimeString('fr-FR');
  console.log(`  [${time}] ${entry.eventType} → ${entry.data.user.name}`);
});

hr();
console.log(c.bold + c.green + '\n   Démonstration complète terminée avec succès !\n' + c.reset);
hr();
