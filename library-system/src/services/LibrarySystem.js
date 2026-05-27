// ============================================================
//  PATRON DE CONCEPTION #2 : SINGLETON
//  Rôle : Un seul système de bibliothèque central
// ============================================================

import { Book } from '../models/Book.js';
import { BorrowTransaction } from '../models/BorrowTransaction.js';
import { UserFactory } from '../patterns/UserFactory.js';
import { Observable, NotificationService } from '../patterns/ObserverPattern.js';

class LibrarySystem extends Observable {
  static #instance = null;

  #users;
  #books;
  #transactions;
  #bookIdCounter;
  #transactionIdCounter;
  #notificationService;

  // Constructeur privé (protégé par le singleton)
  constructor() {
    super();
    if (LibrarySystem.#instance) {
      throw new Error("LibrarySystem est un Singleton — utilisez LibrarySystem.getInstance().");
    }
    this.#users               = new Map();
    this.#books               = new Map();
    this.#transactions        = new Map();
    this.#bookIdCounter       = 1;
    this.#transactionIdCounter = 1;

    // Attacher le service de notification
    this.#notificationService = new NotificationService();
    ['BOOK_BORROWED', 'BOOK_RETURNED', 'BOOK_OVERDUE', 'DUE_SOON'].forEach(evt => {
      this.subscribe(evt, this.#notificationService);
    });
  }

  // ── Accès Singleton ────────────────────────────────────────
  static getInstance() {
    if (!LibrarySystem.#instance) {
      LibrarySystem.#instance = new LibrarySystem();
    }
    return LibrarySystem.#instance;
  }

  // ── Réinitialisation (tests) ────────────────────────────────
  static resetInstance() {
    LibrarySystem.#instance = null;
    UserFactory.resetCounter();
  }

  get notificationLog() {
    return this.#notificationService.log;
  }

  // ──────────────────────────────────────────────────────────
  //  GESTION DES UTILISATEURS
  // ──────────────────────────────────────────────────────────

  addUser(type, data) {
    const user = UserFactory.createUser(type, data);
    if ([...this.#users.values()].some(u => u.email === user.email)) {
      throw new Error(`Un utilisateur avec l'email "${user.email}" existe déjà.`);
    }
    this.#users.set(user.id, user);
    return user;
  }

  getUser(userId) {
    const user = this.#users.get(userId);
    if (!user) throw new Error(`Utilisateur "${userId}" introuvable.`);
    return user;
  }

  getAllUsers() {
    return [...this.#users.values()];
  }

  // ──────────────────────────────────────────────────────────
  //  GESTION DES LIVRES
  // ──────────────────────────────────────────────────────────

  addBook(title, author, isbn, category) {
    if ([...this.#books.values()].some(b => b.isbn === isbn)) {
      throw new Error(`Un livre avec l'ISBN "${isbn}" existe déjà.`);
    }
    const id = `BK-${String(this.#bookIdCounter++).padStart(4, '0')}`;
    const book = new Book(id, title, author, isbn, category);
    this.#books.set(id, book);
    return book;
  }

  getBook(bookId) {
    const book = this.#books.get(bookId);
    if (!book) throw new Error(`Livre "${bookId}" introuvable.`);
    return book;
  }

  getAllBooks() {
    return [...this.#books.values()];
  }

  getAvailableBooks() {
    return [...this.#books.values()].filter(b => b.available);
  }

  searchBooks(query) {
    const q = query.toLowerCase();
    return [...this.#books.values()].filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  }

  // ──────────────────────────────────────────────────────────
  //  SYSTÈME D'EMPRUNT
  // ──────────────────────────────────────────────────────────

  borrowBook(userId, bookId, durationDays = 14) {
    const user = this.getUser(userId);
    const book = this.getBook(bookId);

    // Vérifications
    book.checkout();               // Lance une erreur si déjà emprunté
    user.addBorrowedBook(bookId);  // Lance une erreur si limite atteinte

    const txId = `TX-${String(this.#transactionIdCounter++).padStart(5, '0')}`;
    const tx   = new BorrowTransaction(txId, userId, bookId, durationDays);
    this.#transactions.set(txId, tx);

    // Notification Observateur
    this.notify('BOOK_BORROWED', { user, book, transaction: tx });

    return tx;
  }

  returnBook(transactionId) {
    const tx = this.#transactions.get(transactionId);
    if (!tx) throw new Error(`Transaction "${transactionId}" introuvable.`);
    if (tx.isReturned) throw new Error("Ce livre a déjà été retourné.");

    const user = this.getUser(tx.userId);
    const book = this.getBook(tx.bookId);

    tx.completeReturn();
    book.returnBook();
    user.removeBorrowedBook(book.id);

    // Notification Observateur
    this.notify('BOOK_RETURNED', { user, book, transaction: tx });

    return tx;
  }

  getBorrowedBooks(userId) {
    const user = this.getUser(userId);
    return user.borrowedBooks.map(bookId => ({
      book: this.getBook(bookId),
      transaction: [...this.#transactions.values()].find(
        tx => tx.bookId === bookId && tx.userId === userId && !tx.isReturned
      ),
    }));
  }

  getAllTransactions() {
    return [...this.#transactions.values()];
  }

  getActiveTransactions() {
    return [...this.#transactions.values()].filter(tx => !tx.isReturned);
  }

  // ──────────────────────────────────────────────────────────
  //  VÉRIFICATION DES RETARDS
  // ──────────────────────────────────────────────────────────

  checkOverdues() {
    const results = [];
    this.getActiveTransactions().forEach(tx => {
      if (tx.checkOverdue()) {
        const user = this.getUser(tx.userId);
        const book = this.getBook(tx.bookId);
        this.notify('BOOK_OVERDUE', { user, book, transaction: tx });
        results.push({ tx, user, book });
      }
    });
    return results;
  }

  checkDueSoon(daysThreshold = 3) {
    const results = [];
    this.getActiveTransactions().forEach(tx => {
      const days = tx.getDaysRemaining();
      if (!tx.isOverdue && days >= 0 && days <= daysThreshold) {
        const user = this.getUser(tx.userId);
        const book = this.getBook(tx.bookId);
        this.notify('DUE_SOON', { user, book, transaction: tx });
        results.push({ tx, user, book });
      }
    });
    return results;
  }

  // Simuler un retard pour démonstration
  simulateOverdue(transactionId) {
    const tx = this.#transactions.get(transactionId);
    if (!tx) throw new Error(`Transaction "${transactionId}" introuvable.`);
    tx.simulateOverdue();
    const user = this.getUser(tx.userId);
    const book = this.getBook(tx.bookId);
    this.notify('BOOK_OVERDUE', { user, book, transaction: tx });
    return tx;
  }

  // ──────────────────────────────────────────────────────────
  //  STATISTIQUES
  // ──────────────────────────────────────────────────────────

  getStats() {
    const txAll    = this.getAllTransactions();
    const txActive = this.getActiveTransactions();
    return {
      totalUsers:        this.#users.size,
      totalBooks:        this.#books.size,
      availableBooks:    this.getAvailableBooks().length,
      borrowedBooks:     txActive.length,
      totalTransactions: txAll.length,
      overdueBooks:      txActive.filter(tx => tx.isOverdue).length,
      students:          [...this.#users.values()].filter(u => u.getRole() === 'Étudiant').length,
      teachers:          [...this.#users.values()].filter(u => u.getRole() === 'Enseignant').length,
    };
  }
}

export { LibrarySystem };
