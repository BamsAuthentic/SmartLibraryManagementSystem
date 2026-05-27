// ============================================================
//  MODÈLE : Livre
// ============================================================

class Book {
  #id;
  #title;
  #author;
  #isbn;
  #category;
  #available;
  #addedAt;

  constructor(id, title, author, isbn, category = "Général") {
    this.#id        = id;
    this.#title     = title;
    this.#author    = author;
    this.#isbn      = isbn;
    this.#category  = category;
    this.#available = true;
    this.#addedAt   = new Date().toISOString();
  }

  get id()        { return this.#id; }
  get title()     { return this.#title; }
  get author()    { return this.#author; }
  get isbn()      { return this.#isbn; }
  get category()  { return this.#category; }
  get available() { return this.#available; }
  get addedAt()   { return this.#addedAt; }

  checkout() {
    if (!this.#available) throw new Error(`"${this.#title}" est déjà emprunté.`);
    this.#available = false;
  }

  returnBook() {
    this.#available = true;
  }

  toJSON() {
    return {
      id:        this.#id,
      title:     this.#title,
      author:    this.#author,
      isbn:      this.#isbn,
      category:  this.#category,
      available: this.#available,
      addedAt:   this.#addedAt,
    };
  }
}

export { Book };
