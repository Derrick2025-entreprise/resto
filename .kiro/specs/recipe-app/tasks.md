# Plan d'implémentation : Application de Recettes de Cuisine

## Vue d'ensemble

Implémentation progressive d'une application web de recettes avec Node.js/Express, SQLite, EJS et Page.js. Chaque tâche s'appuie sur la précédente pour construire l'application de manière incrémentale.

## Tâches

- [x] 1. Initialiser la structure du projet et la base de données
  - Créer `package.json` avec les dépendances : express, ejs, better-sqlite3, bcrypt, express-session, page (client)
  - Créer `database/schema.sql` avec les tables `utilisateurs` et `recettes`
  - Créer `database/db.js` pour la connexion SQLite et l'initialisation automatique du schéma au démarrage
  - Créer `app.js` avec la configuration Express de base (session, EJS, fichiers statiques, body-parser)
  - _Requirements : 9.1, 9.2, 9.3_

- [x]* 1.1 Écrire le test de propriété pour l'idempotence de l'initialisation de la BDD
  - **Propriété 7 : Idempotence de l'initialisation de la base de données**
  - **Valide : Requirements 9.3**

- [x] 2. Implémenter le service et les routes d'authentification
  - [x] 2.1 Créer `services/authService.js` avec `inscrireUtilisateur` et `connecterUtilisateur`
    - Hacher les mots de passe avec bcrypt avant stockage
    - Valider la longueur minimale du mot de passe (6 caractères)
    - Retourner null si les identifiants sont invalides à la connexion
    - _Requirements : 1.1, 1.3, 1.5, 2.1, 2.2_

  - [x]* 2.2 Écrire le test de propriété pour le hachage des mots de passe
    - **Propriété 5 : Hachage des mots de passe**
    - **Valide : Requirements 1.5**

  - [x]* 2.3 Écrire le test de propriété pour le rejet des mots de passe trop courts
    - **Propriété 8 : Rejet des mots de passe trop courts**
    - **Valide : Requirements 1.3**

  - [x] 2.4 Créer `middleware/auth.js` pour protéger les routes nécessitant une authentification
    - Rediriger vers `/connexion` si l'utilisateur n'est pas en session
    - _Requirements : 2.4_

  - [x] 2.5 Créer `routes/auth.js` et `controllers/authController.js`
    - GET/POST `/inscription` : afficher le formulaire et traiter l'inscription
    - GET/POST `/connexion` : afficher le formulaire et traiter la connexion
    - GET `/deconnexion` : détruire la session et rediriger
    - _Requirements : 1.1, 1.2, 1.4, 2.1, 2.3_

- [x] 3. Créer les templates EJS de base
  - Créer `views/layout/base.ejs` avec la navbar Bootstrap (liens : Accueil, Nouvelle recette, Connexion/Déconnexion selon session)
  - Créer `views/inscription.ejs` et `views/connexion.ejs` avec formulaires Bootstrap et affichage des erreurs
  - Créer `public/css/style.css` pour les styles personnalisés
  - _Requirements : 1.4, 2.2_

- [x] 4. Implémenter le service et les routes des recettes (CRUD)
  - [x] 4.1 Créer `services/recetteService.js` avec toutes les méthodes CRUD
    - `obtenirToutesRecettes`, `obtenirRecetteParId`, `creerRecette`, `modifierRecette`, `supprimerRecette`
    - Joindre le username de l'auteur dans les requêtes SELECT
    - Vérifier que `utilisateur_id` correspond avant toute modification ou suppression
    - _Requirements : 5.1, 5.3, 6.1, 6.2, 7.1, 7.2_

  - [x]* 4.2 Écrire le test de propriété pour l'aller-retour de persistance des recettes
    - **Propriété 3 : Aller-retour de persistance des recettes**
    - **Valide : Requirements 5.1, 5.3, 9.4**

  - [x]* 4.3 Écrire le test de propriété pour le contrôle d'accès modification/suppression
    - **Propriété 4 : Contrôle d'accès modification et suppression**
    - **Valide : Requirements 6.2, 7.2**

  - [x]* 4.4 Écrire le test de propriété pour le rejet des recettes avec champs vides
    - **Propriété 6 : Rejet des recettes avec champs obligatoires vides**
    - **Valide : Requirements 5.2**

  - [x] 4.5 Créer `routes/recettes.js` et `controllers/recetteController.js`
    - GET `/recettes/nouvelle` (protégé) : formulaire de création
    - POST `/recettes` (protégé) : traitement création avec validation
    - GET `/recettes/:id` : détail d'une recette
    - GET `/recettes/:id/modifier` (protégé) : formulaire pré-rempli
    - POST `/recettes/:id/modifier` (protégé) : traitement modification
    - POST `/recettes/:id/supprimer` (protégé) : suppression avec vérification propriétaire
    - _Requirements : 5.1, 5.2, 5.4, 6.1, 6.2, 6.3, 7.1, 7.2, 7.3_

- [x] 5. Créer les templates EJS pour les recettes
  - Créer `views/accueil.ejs` avec la liste des recettes en cartes Bootstrap
  - Créer `views/recette-detail.ejs` avec tous les champs, boutons modifier/supprimer si propriétaire
  - Créer `views/recette-form.ejs` réutilisable pour création et modification
  - Ajouter confirmation JavaScript avant suppression
  - _Requirements : 3.1, 3.2, 3.3, 5.4, 6.3, 7.3_

- [x] 6. Implémenter le service et la route de recherche
  - [x] 6.1 Créer `services/rechercheService.js` avec `rechercherRecettes(motCle)`
    - Requête SQL avec `LIKE` insensible à la casse sur titre et description
    - Retourner toutes les recettes si le mot-clé est vide
    - _Requirements : 4.1, 4.2, 4.4_

  - [x]* 6.2 Écrire le test de propriété pour la recherche insensible à la casse
    - **Propriété 1 : Recherche insensible à la casse**
    - **Valide : Requirements 4.1**

  - [x]* 6.3 Écrire le test de propriété pour la recherche vide
    - **Propriété 2 : Recherche vide retourne toutes les recettes**
    - **Valide : Requirements 4.4**

  - [x] 6.4 Créer `routes/recherche.js`, `controllers/rechercheController.js` et `views/recherche.ejs`
    - GET `/recherche?q=motcle` : afficher les résultats avec le nombre trouvé
    - _Requirements : 4.1, 4.2, 4.3, 4.4_

- [x] 7. Point de contrôle — S'assurer que tous les tests passent
  - S'assurer que tous les tests passent, demander à l'utilisateur si des questions se posent.

- [x] 8. Intégrer Page.js pour le routage côté client
  - Créer `public/js/client.js` avec Page.js
  - Définir les routes client pour la navigation (accueil, détail recette, recherche)
  - Mettre à jour l'URL sans rechargement complet lors de la navigation
  - Brancher la barre de recherche pour utiliser le routage client
  - _Requirements : 8.1, 8.2_

- [x] 9. Câbler toutes les routes dans `app.js` et finaliser
  - Importer et monter toutes les routes (`auth`, `recettes`, `recherche`) dans `app.js`
  - Ajouter la gestion des erreurs 404 et 403
  - Ajouter la route GET `/` qui appelle le contrôleur de la page d'accueil
  - Vérifier que le schéma SQLite est initialisé au démarrage
  - _Requirements : 3.1, 9.3_

- [x] 10. Point de contrôle final — S'assurer que tous les tests passent
  - S'assurer que tous les tests passent, demander à l'utilisateur si des questions se posent.

## Notes

- Les tâches marquées `*` sont optionnelles et peuvent être ignorées pour un MVP plus rapide
- Chaque tâche référence les requirements spécifiques pour la traçabilité
- Les tests de propriétés utilisent `fast-check` avec minimum 100 itérations
- Les tests unitaires utilisent `jest`
- Les points de contrôle garantissent une validation incrémentale
