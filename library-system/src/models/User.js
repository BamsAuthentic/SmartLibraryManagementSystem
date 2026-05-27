// ============================================================
//  MODÈLE : Utilisateur (Classe Abstraite) + Sous-classes
//  Patron : Héritage & Encapsulation
// ============================================================

class User {
  #id;
  #name;
  #email;
  #borrowedBooks;
  #notifications;

  constructor(id, name, email) {
    if (new.target === User) {
      throw new Error("User est une classe abstraite — instanciez Student ou Teacher.");
    }
    this.#id = id;
    this.#name = name;
    this.#email = email;
    this.#borrowedBooks = [];
    this.#notifications = [];
  }

  // Getters encapsulés
  get id()            { return this.#id; }
  get name()          { return this.#name; }
  get email()         { return this.#email; }
  get borrowedBooks() { return [...this.#borrowedBooks]; }
  get notifications() { return [...this.#notifications]; }

  // Méthode abstraite — doit être surchargée
  getMaxBooks() {
    throw new Error("getMaxBooks() doit être implémentée par les sous-classes.");
  }

  getRole() {
    throw new Error("getRole() doit être implémentée par les sous-classes.");
  }

  addBorrowedBook(bookId) {
    if (this.#borrowedBooks.length >= this.getMaxBooks()) {
      throw new Error(`${this.name} a atteint la limite de ${this.getMaxBooks()} livre(s).`);
    }
    this.#borrowedBooks.push(bookId);
  }

  removeBorrowedBook(bookId) {
    this.#borrowedBooks = this.#borrowedBooks.filter(id => id !== bookId);
  }

  receiveNotification(message) {
    const notif = { message, date: new Date().toISOString(), read: false };
    this.#notifications.push(notif);
  }

  markNotificationsRead() {
    this.#notifications.forEach(n => n.read = true);
  }

  toJSON() {
    return {
      id: this.#id,
      name: this.#name,
      email: this.#email,
      role: this.getRole(),
      maxBooks: this.getMaxBooks(),
      borrowedBooks: this.#borrowedBooks,
      notifications: this.#notifications,
    };
  }
}


// ── Étudiant ────────────────────────────────────────────────
class Student extends User {
  #studentId;
  #program;

  constructor(id, name, email, studentId, program = "Licence") {
    super(id, name, email);
    this.#studentId = studentId;
    this.#program   = program;
  }

  get studentId() { return this.#studentId; }
  get program()   { return this.#program; }

  getMaxBooks() { return 3; }
  getRole()     { return "Étudiant"; }

  toJSON() {
    return { ...super.toJSON(), studentId: this.#studentId, program: this.#program };
  }
}


// ── Enseignant ──────────────────────────────────────────────
class Teacher extends User {
  #department;
  #employeeId;

  constructor(id, name, email, employeeId, department = "Sciences") {
    super(id, name, email);
    this.#employeeId = employeeId;
    this.#department = department;
  }

  get employeeId()  { return this.#employeeId; }
  get department()  { return this.#department; }

  getMaxBooks() { return 10; }
  getRole()     { return "Enseignant"; }

  toJSON() {
    return { ...super.toJSON(), employeeId: this.#employeeId, department: this.#department };
  }
}


export { User, Student, Teacher };
