/**
 * Fichier model.js
 *
 * Rôle : contenir la logique métier de l'application.
 * Ici, le modèle est responsable de :
 *  - représenter une tâche (classes Task et AdvancedTask),
 *  - stocker la liste de toutes les tâches,
 *  - fournir des méthodes pour ajouter une tâche.
 *
 * Le modèle est implémenté en Singleton pour garantir
 * qu'il n'existe qu'un seul gestionnaire de tâches dans l'application.
 */

/**
 * Classe de base représentant une tâche générique.
 * Cette classe gère les propriétés communes à toutes les tâches.
 */
class Task {
  /**
   * @param {string} title - Titre de la tâche
   */
  constructor(title) {
    this.title = title;
    // On pourrait ajouter d'autres propriétés communes ici (date, état, etc.).
  }
}

/**
 * Classe AdvancedTask qui hérite de Task.
 *
 * L'idée est de montrer l'héritage simple :
 * AdvancedTask réutilise la logique de Task (le titre)
 * et ajoute la notion de "catégorie" imposée par le sujet.
 */
class AdvancedTask extends Task {
  /**
   * @param {string} title - Titre de la tâche
   * @param {string} category - Catégorie de la tâche (travail, maison, divers)
   */
  constructor(title, category) {
    // On appelle le constructeur de la classe de base (Task)
    super(title);
    this.category = category;
  }
}

/**
 * Classe TaskManager : gestionnaire de tâches.
 *
 * Cette classe gère la liste des tâches et expose des méthodes
 * pour manipuler ces tâches (par exemple : ajout).
 *
 * Elle est implémentée sous forme de Singleton : on empêche la création
 * de plusieurs gestionnaires de tâches pour garder un "état global unique".
 */
class TaskManager {
  constructor() {
    // Si une instance existe déjà, on la renvoie directement.
    // Cela empêche de créer plusieurs gestionnaires de tâches.
    if (TaskManager._instance) {
      return TaskManager._instance;
    }

    /**
     * Tableau interne stockant toutes les tâches.
     * On le considère comme privé par convention (underscore),
     * même si JavaScript ne l'interdit pas techniquement sans #.
     * @type {AdvancedTask[]}
     */
    this._tasks = [];

    // On mémorise l'instance unique dans une propriété statique.
    TaskManager._instance = this;
  }

  /**
   * Méthode statique permettant de récupérer l'unique instance
   * du TaskManager (pattern Singleton).
   * @returns {TaskManager}
   */
  static getInstance() {
    if (!TaskManager._instance) {
      TaskManager._instance = new TaskManager();
    }
    return TaskManager._instance;
  }

  /**
   * Ajoute une nouvelle tâche au tableau interne.
   * Cette méthode crée un objet AdvancedTask, ce qui nous permet
   * d'utiliser l'héritage (Task -> AdvancedTask).
   *
   * @param {string} title - Titre de la tâche
   * @param {string} category - Catégorie de la tâche
   */
  addTask(title, category) {
    const trimmedTitle = title.trim();

    // On évite d'ajouter des tâches vides pour rester cohérent.
    if (trimmedTitle.length === 0) {
      return;
    }

    const newTask = new AdvancedTask(trimmedTitle, category);
    this._tasks.push(newTask);
  }

  /**
   * Met à jour une tâche existante identifiée par son index.
   * Cette méthode permet de modifier le titre et/ou la catégorie.
   *
   * @param {number} index - Position de la tâche dans le tableau
   * @param {string} newTitle - Nouveau titre de la tâche
   * @param {string} newCategory - Nouvelle catégorie de la tâche
   */
  updateTask(index, newTitle, newCategory) {
    const task = this._tasks[index];
    if (!task) {
      // Si l'index n'existe pas, on ne fait rien (gestion simple).
      return;
    }

    const trimmedTitle = newTitle.trim();
    if (trimmedTitle.length === 0) {
      // On ne remplace pas par un titre vide.
      return;
    }

    task.title = trimmedTitle;
    task.category = newCategory;
  }

  /**
   * Supprime une tâche à partir de son index dans le tableau.
   *
   * @param {number} index - Position de la tâche à supprimer
   */
  deleteTask(index) {
    if (index < 0 || index >= this._tasks.length) {
      return;
    }
    this._tasks.splice(index, 1);
  }

  /**
   * Retourne une copie de la liste des tâches.
   * On renvoie une copie (via slice) pour éviter
   * que le contrôleur ou la vue ne modifie directement
   * le tableau interne du modèle.
   *
   * @returns {AdvancedTask[]}
   */
  getTasks() {
    return this._tasks.slice();
  }
}

// On expose explicitement nos classes dans l'espace global (window)
// pour que la vue et le contrôleur puissent les utiliser dans ce TP.
// Dans une vraie application moderne, on utiliserait des modules ES6.
window.Task = Task;
window.AdvancedTask = AdvancedTask;
window.TaskManager = TaskManager;

