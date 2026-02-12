/**
 * Fichier view.js
 *
 * Rôle : gérer tout ce qui concerne l'affichage (Vue du modèle MVC).
 * - Récupère les éléments du DOM (formulaire, liste <ul>, etc.).
 * - Affiche la liste des tâches à partir des données du modèle.
 * - Fournit une API simple pour que le contrôleur puisse
 *   mettre à jour l'affichage après une action de l'utilisateur.
 *
 * Ce fichier contient également l'implémentation de la notion d'abstraction
 * demandée dans le sujet :
 *  - Classe abstraite TaskRenderer avec une méthode render(task).
 *  - Trois classes concrètes (WorkTaskRenderer, HomeTaskRenderer, MiscTaskRenderer)
 *    qui héritent de TaskRenderer et adaptent le rendu selon la catégorie.
 */

/**
 * Classe abstraite TaskRenderer.
 *
 * JavaScript ne propose pas officiellement de classes "abstract" comme en Java/C#,
 * mais on peut simuler ce comportement en créant une classe de base
 * qui définit une méthode "render" qui lève une erreur si elle n'est pas
 * redéfinie dans une classe fille.
 */
class TaskRenderer {
  /**
   * Méthode censée rendre (afficher) une tâche.
   * Ici, on la laisse volontairement non implémentée.
   *
   * @param {AdvancedTask} task - tâche à afficher
   * @returns {HTMLLIElement}
   */
  render(task) {
    // Si on arrive ici, c'est que la classe fille n'a pas surchargé la méthode.
    throw new Error(
      "La méthode abstract 'render(task)' doit être implémentée dans une classe fille de TaskRenderer."
    );
  }
}

/**
 * Classe concrète pour le rendu des tâches de catégorie "travail".
 */
class WorkTaskRenderer extends TaskRenderer {
  render(task) {
    const li = document.createElement("li");
    li.className = "task-item";

    const titleElement = document.createElement("p");
    titleElement.className = "task-title";
    titleElement.textContent = task.title;

    const categoryElement = document.createElement("span");
    categoryElement.className = "task-category-label category-travail";
    categoryElement.textContent = "Travail";

    li.appendChild(titleElement);
    li.appendChild(categoryElement);

    return li;
  }
}

/**
 * Classe concrète pour le rendu des tâches de catégorie "maison".
 */
class HomeTaskRenderer extends TaskRenderer {
  render(task) {
    const li = document.createElement("li");
    li.className = "task-item";

    const titleElement = document.createElement("p");
    titleElement.className = "task-title";
    titleElement.textContent = task.title;

    const categoryElement = document.createElement("span");
    categoryElement.className = "task-category-label category-maison";
    categoryElement.textContent = "Maison";

    li.appendChild(titleElement);
    li.appendChild(categoryElement);

    return li;
  }
}

/**
 * Classe concrète pour le rendu des tâches de catégorie "divers".
 */
class MiscTaskRenderer extends TaskRenderer {
  render(task) {
    const li = document.createElement("li");
    li.className = "task-item";

    const titleElement = document.createElement("p");
    titleElement.className = "task-title";
    titleElement.textContent = task.title;

    const categoryElement = document.createElement("span");
    categoryElement.className = "task-category-label category-divers";
    categoryElement.textContent = "Divers";

    li.appendChild(titleElement);
    li.appendChild(categoryElement);

    return li;
  }
}

/**
 * Classe View : représente la vue principale de l'application.
 *
 * Elle ne connaît pas la logique métier (elle ne décide pas comment
 * les tâches sont créées ou stockées). Elle se contente :
 *  - d'afficher ce que lui donne le contrôleur,
 *  - de fournir au contrôleur un moyen pratique de récupérer
 *    les valeurs saisies dans le formulaire.
 */
class View {
  constructor() {
    /**
     * Élément racine de la liste des tâches.
     * @type {HTMLUListElement}
     */
    this.taskListElement = document.getElementById("task-list");

    /**
     * Formulaire d'ajout de tâche.
     * @type {HTMLFormElement}
     */
    this.taskForm = document.getElementById("task-form");

    // Champs du formulaire
    this.taskTitleInput = document.getElementById("task-title");
    this.taskCategorySelect = document.getElementById("task-category");

    // On prépare un "dictionnaire" de renderers en fonction de la catégorie.
    // Cela illustre bien l'utilisation de l'abstraction via TaskRenderer.
    this.renderers = {
      travail: new WorkTaskRenderer(),
      maison: new HomeTaskRenderer(),
      divers: new MiscTaskRenderer(),
    };

    /**
     * Gestionnaires (callbacks) fournis par le contrôleur
     * pour modifier ou supprimer une tâche.
     * On les initialise avec des fonctions vides par défaut.
     */
    this.editTaskHandler = () => {};
    this.deleteTaskHandler = () => {};
  }

  /**
   * Permet au contrôleur de s'abonner à l'événement "submit" du formulaire.
   * Le contrôleur fournit un callback qui sera appelé lorsqu'une tâche
   * doit être ajoutée.
   *
   * @param {(title: string, category: string) => void} handler
   */
  bindAddTask(handler) {
    this.taskForm.addEventListener("submit", (event) => {
      event.preventDefault(); // On empêche le rechargement de la page.

      const title = this.taskTitleInput.value;
      const category = this.taskCategorySelect.value;

      // On délègue l'action au contrôleur via le handler.
      handler(title, category);

      // On vide le champ texte pour que l'utilisateur puisse saisir une nouvelle tâche rapidement.
      this.taskTitleInput.value = "";
      // La catégorie reste sélectionnée, ce qui peut être pratique.
    });
  }

  /**
   * Permet au contrôleur de fournir une fonction de modification
   * de tâche. La vue se contentera d'appeler ce callback
   * lorsqu'un utilisateur souhaite modifier une tâche.
   *
   * @param {(index: number, newTitle: string, newCategory: string) => void} handler
   */
  bindEditTask(handler) {
    this.editTaskHandler = handler;
  }

  /**
   * Permet au contrôleur de fournir une fonction de suppression
   * de tâche. La vue se contentera d'appeler ce callback
   * lorsqu'un utilisateur souhaite supprimer une tâche.
   *
   * @param {(index: number) => void} handler
   */
  bindDeleteTask(handler) {
    this.deleteTaskHandler = handler;
  }

  /**
   * Affiche toutes les tâches fournies par le contrôleur.
   *
   * @param {AdvancedTask[]} tasks
   */
  renderTaskList(tasks) {
    // On nettoie d'abord la liste HTML.
    this.taskListElement.innerHTML = "";

    // Pour chaque tâche, on utilise le renderer adapté en fonction de la catégorie.
    tasks.forEach((task, index) => {
      const renderer = this.renderers[task.category];

      // Si on ne trouve pas de renderer (catégorie inconnue),
      // on peut appliquer un fallback simple.
      const li = renderer
        ? renderer.render(task)
        : this._renderFallbackTask(task);

      // On garde en mémoire l'index de la tâche dans un attribut
      // data-* pour pouvoir le récupérer lors des actions utilisateur.
      li.dataset.index = String(index);

      // Ajout des boutons "Modifier" et "Supprimer" pour chaque tâche.
      const actionsContainer = this._createActionsContainer(task, index);
      li.appendChild(actionsContainer);

      this.taskListElement.appendChild(li);
    });
  }

  /**
   * Méthode privée (par convention) utilisée si aucune catégorie
   * ne correspond à un renderer connu.
   *
   * @param {AdvancedTask} task
   * @returns {HTMLLIElement}
   */
  _renderFallbackTask(task) {
    const li = document.createElement("li");
    li.className = "task-item";

    const titleElement = document.createElement("p");
    titleElement.className = "task-title";
    titleElement.textContent = task.title + " (catégorie inconnue)";

    li.appendChild(titleElement);
    return li;
  }

  /**
   * Crée le conteneur d'actions (boutons Modifier / Supprimer)
   * pour une tâche.
   *
   * Le code reste volontairement simple (alertes / prompts)
   * afin de se concentrer sur le rôle MVC et la communication
   * avec le contrôleur.
   *
   * @param {AdvancedTask} task
   * @param {number} index
   * @returns {HTMLDivElement}
   */
  _createActionsContainer(task, index) {
    const container = document.createElement("div");
    container.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "task-action-btn edit-btn";
    editButton.textContent = "Modifier";

    editButton.addEventListener("click", () => {
      /**
       * Ici, on utilise SweetAlert2 (Swal.fire) pour afficher
       * une modale de type "formulaire" plus travaillée :
       *  - champ texte pour le titre,
       *  - liste déroulante pour la catégorie,
       *  - petit texte explicatif et icône.
       */
      Swal.fire({
        title: "Modifier la tâche",
        html: `
          <p style="margin:0 0 10px;font-size:0.9rem;color:#555;">
            Ajustez le titre et la catégorie de votre tâche puis cliquez sur <strong>Enregistrer</strong>.
          </p>

          <label for="swal-input-title" style="display:block;text-align:left;margin-bottom:4px;font-weight:bold;font-size:0.85rem;">
            Titre
          </label>
          <input
            id="swal-input-title"
            class="swal2-input"
            value="${task.title.replace(/"/g, "&quot;")}"
            placeholder="Saisir le titre de la tâche"
          />

          <label for="swal-input-category" style="display:block;text-align:left;margin:10px 0 4px;font-weight:bold;font-size:0.85rem;">
            Catégorie
          </label>
          <select id="swal-input-category" class="swal2-select" style="width:100%;">
            <option value="travail" ${
              task.category === "travail" ? "selected" : ""
            }>Travail (rouge)</option>
            <option value="maison" ${
              task.category === "maison" ? "selected" : ""
            }>Maison (bleu)</option>
            <option value="divers" ${
              task.category === "divers" ? "selected" : ""
            }>Divers (vert)</option>
          </select>
        `,
        icon: "info",
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Enregistrer",
        cancelButtonText: "Annuler",
        confirmButtonColor: "#4e6cfb",
        cancelButtonColor: "#6c757d",
        backdrop: true,
        /**
         * didOpen est appelé quand la popup est insérée dans le DOM.
         * On en profite pour transformer le <select> classique
         * en Select2 pour un rendu plus agréable.
         */
        didOpen: (popup) => {
          const categorySelect = popup.querySelector(
            "#swal-input-category"
          );
          if (categorySelect && window.$) {
            $(categorySelect).select2({
              dropdownParent: $(popup),
              width: "100%",
              minimumResultsForSearch: Infinity, // Pas de barre de recherche, 3 options suffisent
            });
          }
        },
        preConfirm: () => {
          const titleInput = /** @type {HTMLInputElement} */ (
            document.getElementById("swal-input-title")
          );
          const categorySelect = /** @type {HTMLSelectElement} */ (
            document.getElementById("swal-input-category")
          );

          const newTitle = titleInput.value.trim();
          const newCategory = categorySelect.value;

          if (newTitle.length === 0) {
            // On affiche un petit message d'erreur intégré à la modal.
            Swal.showValidationMessage(
              "Le titre de la tâche ne peut pas être vide."
            );
            return;
          }

          return {
            newTitle,
            newCategory,
          };
        },
      }).then((result) => {
        if (!result.isConfirmed || !result.value) {
          return;
        }

        const { newTitle, newCategory } = result.value;
        // On délègue la mise à jour réelle au contrôleur via le handler.
        this.editTaskHandler(index, newTitle, newCategory);

        // Petit feedback visuel après enregistrement.
        Swal.fire({
          title: "Tâche mise à jour",
          text: "Les modifications ont bien été enregistrées.",
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      });
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "task-action-btn delete-btn";
    deleteButton.textContent = "Supprimer";

    deleteButton.addEventListener("click", () => {
      // Utilisation d'une modale de confirmation SweetAlert2
      // au lieu de window.confirm pour une meilleure intégration visuelle.
      Swal.fire({
        title: "Supprimer la tâche ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#e53935",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      }).then((result) => {
        if (result.isConfirmed) {
          this.deleteTaskHandler(index);
          Swal.fire({
            title: "Supprimée",
            text: "La tâche a bien été supprimée.",
            icon: "success",
            timer: 1200,
            showConfirmButton: false,
          });
        }
      });
    });

    container.appendChild(editButton);
    container.appendChild(deleteButton);

    return container;
  }
}

// Exposer la vue et les TaskRenderers dans l'espace global pour le contrôleur.
window.TaskRenderer = TaskRenderer;
window.WorkTaskRenderer = WorkTaskRenderer;
window.HomeTaskRenderer = HomeTaskRenderer;
window.MiscTaskRenderer = MiscTaskRenderer;
window.View = View;

