// ============================================================
//  PATRON DE CONCEPTION #3 : OBSERVATEUR (Observer)
//  Rôle : Notifier les utilisateurs lors de retards ou événements
// ============================================================

// Interface Observable (simulée en JS)
class Observable {
  constructor() {
    this._observers = new Map(); // eventType -> [callbacks]
  }

  subscribe(eventType, observer) {
    if (!this._observers.has(eventType)) {
      this._observers.set(eventType, []);
    }
    this._observers.get(eventType).push(observer);
  }

  unsubscribe(eventType, observer) {
    if (!this._observers.has(eventType)) return;
    this._observers.set(
      eventType,
      this._observers.get(eventType).filter(obs => obs !== observer)
    );
  }

  notify(eventType, data) {
    if (!this._observers.has(eventType)) return;
    this._observers.get(eventType).forEach(observer => {
      try { observer.update(eventType, data); }
      catch (e) { console.error("Erreur observer:", e); }
    });
  }
}


// Interface Observer
class Observer {
  update(eventType, data) {
    throw new Error("update() doit être implémentée.");
  }
}


// ── Observateur concret : Service de Notification ──────────
class NotificationService extends Observer {
  #log;

  constructor() {
    super();
    this.#log = [];
  }

  get log() { return [...this.#log]; }

  update(eventType, data) {
    const entry = { eventType, data, timestamp: new Date().toISOString() };
    this.#log.push(entry);

    const { user, book, transaction } = data;

    switch (eventType) {
      case 'BOOK_BORROWED':
        user.receiveNotification(
          `📚 Vous avez emprunté "${book.title}". À rendre avant le ${transaction.dueDate.toLocaleDateString('fr-FR')}.`
        );
        break;

      case 'BOOK_RETURNED':
        user.receiveNotification(
          `✅ Retour confirmé de "${book.title}". Merci !`
        );
        break;

      case 'BOOK_OVERDUE':
        user.receiveNotification(
          `⚠️ RETARD : "${book.title}" aurait dû être rendu le ${transaction.dueDate.toLocaleDateString('fr-FR')}. Veuillez le retourner dès que possible.`
        );
        break;

      case 'DUE_SOON':
        user.receiveNotification(
          `🔔 Rappel : "${book.title}" doit être rendu dans ${transaction.getDaysRemaining()} jour(s).`
        );
        break;

      default:
        user.receiveNotification(`ℹ️ Notification : ${eventType}`);
    }

    // Déclencher un event DOM pour l'UI
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('library-notification', { detail: entry }));
    }
  }
}

export { Observable, Observer, NotificationService };
