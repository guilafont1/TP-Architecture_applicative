/**
 * Fichier controller.js
 *
 * Rôle : faire le lien entre le modèle et la vue (C du MVC).
 *  - Récupère l'instance Singleton du modèle (TaskManager).
 *  - Instancie la vue et s'abonne aux événements utilisateurs
 *    (par exemple, la soumission du formulaire).
 *  - Quand l'utilisateur ajoute une tâche, le contrôleur
 *    appelle la méthode du modèle, puis demande à la vue
 *    de se mettre à jour.
 *
 * Le contrôleur ne décide pas "comment" une tâche est affichée
 * (c'est la responsabilité de la vue) ni "comment" elle est stockée
 * en profondeur (c'est la responsabilité du modèle).
 */

class Controller {
  /**
   * @param {TaskManager} model - instance Singleton du gestionnaire de tâches
   * @param {View} view - instance de la Vue
   */
  constructor(model, view) {
    this.model = model;
    this.view = view;

    // On "branche" le contrôleur sur la vue :
    // lorsqu'une tâche doit être ajoutée, la vue appelle la méthode
    // this.handleAddTask définie ci-dessous.
    this.view.bindAddTask(this.handleAddTask.bind(this));

    // On branche également les actions de modification et de suppression.
    this.view.bindEditTask(this.handleEditTask.bind(this));
    this.view.bindDeleteTask(this.handleDeleteTask.bind(this));

    // On effectue un premier rendu (au départ la liste est vide,
    // mais cette étape montre le cycle complet MVC).
    this.updateView();
  }

  /**
   * Méthode appelée quand l'utilisateur soumet le formulaire d'ajout.
   * Le contrôleur :
   *  1) demande au modèle d'ajouter la tâche,
   *  2) met à jour la vue avec la nouvelle liste des tâches.
   *
   * @param {string} title
   * @param {string} category
   */
  handleAddTask(title, category) {
    this.model.addTask(title, category);
    this.updateView();
  }

  /**
   * Méthode appelée lorsque l'utilisateur souhaite modifier une tâche.
   * Le contrôleur relaie simplement la demande au modèle puis
   * demande à la vue de se re-rendre.
   *
   * @param {number} index
   * @param {string} newTitle
   * @param {string} newCategory
   */
  handleEditTask(index, newTitle, newCategory) {
    this.model.updateTask(index, newTitle, newCategory);
    this.updateView();
  }

  /**
   * Méthode appelée lorsque l'utilisateur souhaite supprimer une tâche.
   *
   * @param {number} index
   */
  handleDeleteTask(index) {
    this.model.deleteTask(index);
    this.updateView();
  }

  /**
   * Met à jour l'affichage de la vue en récupérant
   * la liste de tâches depuis le modèle.
   */
  updateView() {
    const tasks = this.model.getTasks();
    this.view.renderTaskList(tasks);
  }
}

// Point d'entrée de l'application.
// On attend que le DOM soit complètement chargé avant
// de créer les instances MVC, pour être sûr que les éléments HTML
// existent bien (formulaire, liste, etc.).
document.addEventListener("DOMContentLoaded", () => {
  // Récupération de l'instance Singleton du modèle.
  const model = TaskManager.getInstance();

  // Création de la vue.
  const view = new View();

  // Création du contrôleur qui relie modèle et vue.
  // À partir de ce moment, l'application est fonctionnelle.
  const controller = new Controller(model, view);

  // On peut stocker le contrôleur dans window pour le débogage éventuel
  // dans la console du navigateur (ce n'est pas obligatoire).
  window.appController = controller;
});

// Exposer éventuellement la classe Controller (optionnel mais pédagogique).
window.Controller = Controller;

