// ============================================================
//  MODÈLE : Transaction d'Emprunt
// ============================================================

class BorrowTransaction {
  #id;
  #userId;
  #bookId;
  #borrowDate;
  #dueDate;
  #returnDate;
  #isOverdue;

  constructor(id, userId, bookId, durationDays = 14) {
    this.#id         = id;
    this.#userId     = userId;
    this.#bookId     = bookId;
    this.#borrowDate = new Date();
    this.#dueDate    = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    this.#returnDate = null;
    this.#isOverdue  = false;
  }

  get id()          { return this.#id; }
  get userId()      { return this.#userId; }
  get bookId()      { return this.#bookId; }
  get borrowDate()  { return this.#borrowDate; }
  get dueDate()     { return this.#dueDate; }
  get returnDate()  { return this.#returnDate; }
  get isReturned()  { return this.#returnDate !== null; }
  get isOverdue()   { return this.#isOverdue; }

  completeReturn() {
    this.#returnDate = new Date();
    this.#isOverdue  = false;
  }

  checkOverdue() {
    if (!this.isReturned && new Date() > this.#dueDate) {
      this.#isOverdue = true;
      return true;
    }
    return false;
  }

  // Simuler un retard (pour tests / démonstration)
  simulateOverdue() {
    this.#dueDate   = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.#isOverdue = true;
  }

  getDaysRemaining() {
    if (this.isReturned) return 0;
    const diff = this.#dueDate - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  toJSON() {
    return {
      id:          this.#id,
      userId:      this.#userId,
      bookId:      this.#bookId,
      borrowDate:  this.#borrowDate.toISOString(),
      dueDate:     this.#dueDate.toISOString(),
      returnDate:  this.#returnDate ? this.#returnDate.toISOString() : null,
      isReturned:  this.isReturned,
      isOverdue:   this.#isOverdue,
      daysRemaining: this.getDaysRemaining(),
    };
  }
}

export { BorrowTransaction };
