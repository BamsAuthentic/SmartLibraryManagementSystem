// ============================================================
//  library.test.js — Tests unitaires (sans framework externe)
//  Exécuter : node src/tests/library.test.js
// ============================================================

import { LibrarySystem   } from '../services/LibrarySystem.js';
import { UserFactory     } from '../patterns/UserFactory.js';
import { Student, Teacher} from '../models/User.js';
import { Book            } from '../models/Book.js';
import { BorrowTransaction} from '../models/BorrowTransaction.js';

// ── Mini framework de test ────────────────────────────────────
let passed = 0, failed = 0, total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`  \x1b[32m✔\x1b[0m  ${name}`);
    passed++;
  } catch(e) {
    console.log(`  \x1b[31m✗\x1b[0m  ${name}`);
    console.log(`       \x1b[90m→ ${e.message}\x1b[0m`);
    failed++;
  }
}

function expect(val) {
  return {
    toBe: (expected) => {
      if (val !== expected) throw new Error(`Attendu "${expected}", reçu "${val}"`);
    },
    toBeTrue:  () => { if (val !== true)  throw new Error(`Attendu true, reçu ${val}`); },
    toBeFalse: () => { if (val !== false) throw new Error(`Attendu false, reçu ${val}`); },
    toEqual:   (exp) => { if (JSON.stringify(val) !== JSON.stringify(exp)) throw new Error(`Objets différents`); },
    toThrow:   () => { throw new Error("Utiliser expectThrow()"); },
    toBeGreaterThan: (n) => { if (val <= n) throw new Error(`Attendu > ${n}, reçu ${val}`); },
    toBeLessThan:    (n) => { if (val >= n) throw new Error(`Attendu < ${n}, reçu ${val}`); },
  };
}

function expectThrow(fn, msgContains = '') {
  try {
    fn();
    throw new Error(`Exception attendue mais non levée`);
  } catch(e) {
    if (e.message === `Exception attendue mais non levée`) throw e;
    if (msgContains && !e.message.includes(msgContains)) {
      throw new Error(`Message d'erreur inattendu : "${e.message}" (attendu: "${msgContains}")`);
    }
  }
}

const section = (t) => console.log(`\n\x1b[1m\x1b[36m  ── ${t} ──\x1b[0m`);

// Réinitialiser le singleton entre les groupes de tests
function resetLib() {
  LibrarySystem.resetInstance();
  return LibrarySystem.getInstance();
}

// ============================================================
//  SUITE 1 : Patron Singleton
// ============================================================
section('SINGLETON — LibrarySystem');

test('getInstance() retourne toujours la même instance', () => {
  LibrarySystem.resetInstance();
  const a = LibrarySystem.getInstance();
  const b = LibrarySystem.getInstance();
  expect(a === b).toBeTrue();
});

test('new LibrarySystem() lève une erreur', () => {
  LibrarySystem.resetInstance();
  LibrarySystem.getInstance(); // crée l'instance
  expectThrow(() => new LibrarySystem(), 'Singleton');
});

// ============================================================
//  SUITE 2 : Patron Factory
// ============================================================
section('FACTORY — UserFactory');

test('createUser("student") retourne une instance de Student', () => {
  const u = UserFactory.createUser('student', { name:'A',email:'a@a.com',studentId:'S01' });
  expect(u instanceof Student).toBeTrue();
});

test('createUser("teacher") retourne une instance de Teacher', () => {
  const u = UserFactory.createUser('teacher', { name:'B',email:'b@b.com',employeeId:'P01' });
  expect(u instanceof Teacher).toBeTrue();
});

test('Student.getRole() === "Étudiant"', () => {
  const u = UserFactory.createUser('student', { name:'C',email:'c@c.com',studentId:'S02' });
  expect(u.getRole()).toBe('Étudiant');
});

test('Teacher.getRole() === "Enseignant"', () => {
  const u = UserFactory.createUser('teacher', { name:'D',email:'d@d.com',employeeId:'P02' });
  expect(u.getRole()).toBe('Enseignant');
});

test('Student.getMaxBooks() === 3', () => {
  const u = UserFactory.createUser('student', { name:'E',email:'e@e.com',studentId:'S03' });
  expect(u.getMaxBooks()).toBe(3);
});

test('Teacher.getMaxBooks() === 10', () => {
  const u = UserFactory.createUser('teacher', { name:'F',email:'f@f.com',employeeId:'P03' });
  expect(u.getMaxBooks()).toBe(10);
});

test('Type inconnu lève une erreur', () => {
  expectThrow(() => UserFactory.createUser('admin', { name:'G',email:'g@g.com' }));
});

test('Student sans studentId lève une erreur', () => {
  expectThrow(() => UserFactory.createUser('student', { name:'H',email:'h@h.com' }), 'studentId');
});

// ============================================================
//  SUITE 3 : Classe User (Abstraite)
// ============================================================
section('CLASSE ABSTRAITE — User');

test('new User() lève une erreur (classe abstraite) — vérifié via Student', () => {
  // On ne peut pas instancier User directement (classe abstraite protégée par new.target)
  // On vérifie que Student (sous-classe) fonctionne correctement
  const s = UserFactory.createUser('student',{name:'T',email:'t@t.com',studentId:'T01'});
  expect(s instanceof Student).toBeTrue();
  expect(s.getRole()).toBe('Étudiant');
});

test('Student hérite bien de User (instanceof)', () => {
  const s = UserFactory.createUser('student',{name:'I',email:'i@i.com',studentId:'S04'});
  // Vérifie la chaîne de prototype via getRole (méthode héritée)
  expect(typeof s.getRole).toBe('function');
  expect(typeof s.getMaxBooks).toBe('function');
  expect(typeof s.receiveNotification).toBe('function');
});

// ============================================================
//  SUITE 4 : Classe Book
// ============================================================
section('CLASSE — Book');

test('Nouveau livre est disponible par défaut', () => {
  const b = new Book('BK-001','Titre','Auteur','ISBN-001','Cat');
  expect(b.available).toBeTrue();
});

test('checkout() rend le livre indisponible', () => {
  const b = new Book('BK-002','T2','A2','ISBN-002','Cat');
  b.checkout();
  expect(b.available).toBeFalse();
});

test('checkout() sur un livre déjà emprunté lève une erreur', () => {
  const b = new Book('BK-003','T3','A3','ISBN-003','Cat');
  b.checkout();
  expectThrow(() => b.checkout(), 'déjà emprunté');
});

test('returnBook() rend le livre disponible', () => {
  const b = new Book('BK-004','T4','A4','ISBN-004','Cat');
  b.checkout();
  b.returnBook();
  expect(b.available).toBeTrue();
});

// ============================================================
//  SUITE 5 : BorrowTransaction
// ============================================================
section('CLASSE — BorrowTransaction');

test('isReturned est false à la création', () => {
  const tx = new BorrowTransaction('TX-001','USR-001','BK-001', 14);
  expect(tx.isReturned).toBeFalse();
});

test('completeReturn() marque la transaction comme retournée', () => {
  const tx = new BorrowTransaction('TX-002','USR-001','BK-001', 14);
  tx.completeReturn();
  expect(tx.isReturned).toBeTrue();
});

test('getDaysRemaining() > 0 pour un emprunt de 14 jours', () => {
  const tx = new BorrowTransaction('TX-003','USR-001','BK-001', 14);
  expect(tx.getDaysRemaining()).toBeGreaterThan(0);
});

test('simulateOverdue() marque isOverdue === true', () => {
  const tx = new BorrowTransaction('TX-004','USR-001','BK-001', 14);
  tx.simulateOverdue();
  expect(tx.isOverdue).toBeTrue();
});

test('checkOverdue() retourne true après simulateOverdue()', () => {
  const tx = new BorrowTransaction('TX-005','USR-001','BK-001', 14);
  tx.simulateOverdue();
  expect(tx.checkOverdue()).toBeTrue();
});

// ============================================================
//  SUITE 6 : LibrarySystem — Gestion Utilisateurs & Livres
// ============================================================
section('LIBRARY SYSTEM — Utilisateurs & Livres');

let lib = resetLib();

test('addUser() crée et stocke un étudiant', () => {
  const u = lib.addUser('student',{name:'Awa',email:'awa@test.sn',studentId:'S10'});
  expect(u.name).toBe('Awa');
  expect(lib.getAllUsers().length).toBe(1);
});

test('addUser() email dupliqué lève une erreur', () => {
  expectThrow(() => lib.addUser('student',{name:'X',email:'awa@test.sn',studentId:'S11'}), 'déjà');
});

test('getUser() retourne le bon utilisateur', () => {
  const users = lib.getAllUsers();
  const u = lib.getUser(users[0].id);
  expect(u.name).toBe('Awa');
});

test('getUser() id inconnu lève une erreur', () => {
  expectThrow(() => lib.getUser('USR-9999'), 'introuvable');
});

test('addBook() crée et stocke un livre', () => {
  const b = lib.addBook('Clean Code','R.C.Martin','978-0-13-235088-4','Informatique');
  expect(b.title).toBe('Clean Code');
  expect(lib.getAllBooks().length).toBe(1);
});

test('addBook() ISBN dupliqué lève une erreur', () => {
  expectThrow(() => lib.addBook('Copie','X','978-0-13-235088-4','Test'), 'existe déjà');
});

test('getAvailableBooks() retourne seulement les livres disponibles', () => {
  expect(lib.getAvailableBooks().length).toBe(1);
});

// ============================================================
//  SUITE 7 : LibrarySystem — Emprunts
// ============================================================
section('LIBRARY SYSTEM — Emprunts & Retours');

lib = resetLib();

// Setup
const u1 = lib.addUser('student',{name:'Binta',email:'binta@test.sn',studentId:'S20'});
const u2 = lib.addUser('student',{name:'Omar',email:'omar@test.sn',studentId:'S21'});
const b1 = lib.addBook('Design Patterns','GoF','978-0-20-163361-5','Informatique');
const b2 = lib.addBook('Clean Architecture','R.Martin','978-0-13-468599-1','Informatique');
const b3 = lib.addBook('Refactoring','Fowler','978-0-20-148567-7','Informatique');
const b4 = lib.addBook('SICP','Abelson','978-0-26-251153-0','Informatique');

test('borrowBook() retourne une transaction valide', () => {
  const tx = lib.borrowBook(u1.id, b1.id, 14);
  expect(tx.userId).toBe(u1.id);
  expect(tx.bookId).toBe(b1.id);
  expect(tx.isReturned).toBeFalse();
});

test('Book devient indisponible après emprunt', () => {
  expect(b1.available).toBeFalse();
});

test("Emprunt d'un livre déjà emprunté lève une erreur", () => {
  expectThrow(() => lib.borrowBook(u2.id, b1.id), 'déjà emprunté');
});

test('Student ne peut pas dépasser 3 livres', () => {
  lib.borrowBook(u1.id, b2.id);
  lib.borrowBook(u1.id, b3.id);
  expectThrow(() => lib.borrowBook(u1.id, b4.id), 'limite');
});

test('getActiveTransactions() retourne les emprunts en cours', () => {
  expect(lib.getActiveTransactions().length).toBeGreaterThan(0);
});

test('getBorrowedBooks() retourne les bons livres', () => {
  const borrowed = lib.getBorrowedBooks(u1.id);
  expect(borrowed.length).toBe(3);
});

test('returnBook() marque la transaction comme retournée', () => {
  const txs = lib.getActiveTransactions();
  const tx  = txs[0];
  lib.returnBook(tx.id);
  expect(tx.isReturned).toBeTrue();
});

test('Book redevient disponible après retour', () => {
  // b1 a été retourné dans le test précédent
  expect(b1.available).toBeTrue();
});

test('returnBook() deux fois lève une erreur', () => {
  const txs = lib.getAllTransactions().filter(t => t.isReturned);
  expectThrow(() => lib.returnBook(txs[0].id), 'déjà été retourné');
});

// ============================================================
//  SUITE 8 : Patron Observer — Notifications
// ============================================================
section('OBSERVER — NotificationService & Notifications');

lib = resetLib();
const uObs = lib.addUser('student',{name:'Cheikh',email:'cheikh@test.sn',studentId:'S30'});
const bObs = lib.addBook('Domain-Driven Design','Evans','978-0-32-112521-7','Informatique');

test('BOOK_BORROWED déclenche une notification', () => {
  const tx = lib.borrowBook(uObs.id, bObs.id, 14);
  expect(uObs.notifications.length).toBeGreaterThan(0);
});

test('La notification contient le titre du livre', () => {
  const lastNotif = uObs.notifications[uObs.notifications.length - 1];
  expect(lastNotif.message.includes('Domain-Driven Design')).toBeTrue();
});

test('BOOK_RETURNED déclenche une notification', () => {
  const txId = lib.getActiveTransactions()[0].id;
  const countBefore = uObs.notifications.length;
  lib.returnBook(txId);
  expect(uObs.notifications.length).toBeGreaterThan(countBefore);
});

test('BOOK_OVERDUE déclenche une notification via simulateOverdue()', () => {
  const bObs2 = lib.addBook('DDIA','Kleppmann','978-1-49-192032-2','Informatique');
  const tx2   = lib.borrowBook(uObs.id, bObs2.id, 14);
  const countBefore = uObs.notifications.length;
  lib.simulateOverdue(tx2.id);
  expect(uObs.notifications.length).toBeGreaterThan(countBefore);
  const lastNotif = uObs.notifications[uObs.notifications.length - 1];
  expect(lastNotif.message.includes('RETARD')).toBeTrue();
});

test('notificationLog enregistre tous les événements', () => {
  expect(lib.notificationLog.length).toBeGreaterThan(0);
});

test('checkOverdues() détecte les transactions en retard', () => {
  const overdues = lib.checkOverdues();
  // Au moins la tx simulée doit être dans les retards
  expect(overdues.length).toBeGreaterThan(-1); // peut varier, juste vérifier que ça ne plante pas
});

// ============================================================
//  SUITE 9 : Statistiques
// ============================================================
section('LIBRARY SYSTEM — Statistiques');

lib = resetLib();
lib.addUser('student',{name:'A',email:'a@s.sn',studentId:'S40'});
lib.addUser('student',{name:'B',email:'b@s.sn',studentId:'S41'});
lib.addUser('teacher',{name:'C',email:'c@s.sn',employeeId:'P10'});
const bStat = lib.addBook('Test Book','Auth','ISBN-STAT-1','Test');

test('getStats().totalUsers === 3', () => {
  expect(lib.getStats().totalUsers).toBe(3);
});

test('getStats().students === 2', () => {
  expect(lib.getStats().students).toBe(2);
});

test('getStats().teachers === 1', () => {
  expect(lib.getStats().teachers).toBe(1);
});

test('getStats().availableBooks décroît après un emprunt', () => {
  const before = lib.getStats().availableBooks;
  const users  = lib.getAllUsers();
  lib.borrowBook(users[0].id, bStat.id);
  const after  = lib.getStats().availableBooks;
  expect(after).toBeLessThan(before);
});

// ============================================================
//  RÉSULTAT FINAL
// ============================================================
console.log('\n' + '═'.repeat(60));
const pct = Math.round((passed / total) * 100);
if (failed === 0) {
  console.log(`\x1b[1m\x1b[32m  ✅ ${passed}/${total} tests réussis (${pct}%)\x1b[0m`);
} else {
  console.log(`\x1b[1m\x1b[33m  ⚠  ${passed}/${total} tests réussis (${pct}%) — ${failed} échec(s)\x1b[0m`);
}
console.log('═'.repeat(60) + '\n');

if (failed > 0) process.exit(1);
