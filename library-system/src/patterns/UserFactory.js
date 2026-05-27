// ============================================================
//  PATRON DE CONCEPTION #1 : FACTORY
//  Rôle : Créer différents types d'utilisateurs de façon centralisée
// ============================================================

import { Student, Teacher } from '../models/User.js';

class UserFactory {
  static #idCounter = 1;

  static createUser(type, data) {
    const id = `USR-${String(UserFactory.#idCounter++).padStart(4, '0')}`;

    switch (type.toLowerCase()) {
      case 'student':
      case 'etudiant':
        if (!data.studentId) throw new Error("studentId requis pour créer un Étudiant.");
        return new Student(id, data.name, data.email, data.studentId, data.program);

      case 'teacher':
      case 'enseignant':
        if (!data.employeeId) throw new Error("employeeId requis pour créer un Enseignant.");
        return new Teacher(id, data.name, data.email, data.employeeId, data.department);

      default:
        throw new Error(`Type utilisateur inconnu : "${type}". Utilisez "student" ou "teacher".`);
    }
  }

  static resetCounter() {
    UserFactory.#idCounter = 1;
  }
}

export { UserFactory };
