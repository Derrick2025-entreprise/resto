# Requirements Document

## Introduction

Application web de recettes de cuisine permettant aux utilisateurs de s'inscrire, se connecter, rechercher des recettes, et gérer leur propre collection de recettes (créer, modifier, supprimer). L'application utilise JavaScript ES6, Node.js/Express, SQLite, EJS et Page.js.

## Glossaire

- **System**: L'application web de recettes de cuisine
- **User**: Un visiteur non authentifié
- **Authenticated_User**: Un utilisateur connecté avec un compte
- **Recipe**: Une recette de cuisine avec titre, description, ingrédients, étapes et image
- **Auth_Service**: Le service gérant l'inscription et la connexion
- **Recipe_Service**: Le service gérant les opérations CRUD sur les recettes
- **Search_Service**: Le service gérant la recherche par mot-clé
- **DB**: La base de données SQLite

## Requirements

### Requirement 1 : Inscription des utilisateurs

**User Story:** En tant que visiteur, je veux créer un compte, afin de pouvoir gérer mes propres recettes.

#### Acceptance Criteria

1. WHEN a user submits a registration form with a valid username, email, and password, THE Auth_Service SHALL create a new account and redirect the user to the home page.
2. WHEN a user submits a registration form with an already existing email, THE Auth_Service SHALL return an error message indicating the email is already taken.
3. WHEN a user submits a registration form with a password shorter than 6 characters, THE Auth_Service SHALL reject the registration and display a validation error.
4. IF the registration form is submitted with missing required fields, THEN THE Auth_Service SHALL display an error message for each missing field.
5. THE Auth_Service SHALL hash passwords before storing them in the DB.

---

### Requirement 2 : Connexion des utilisateurs

**User Story:** En tant qu'utilisateur inscrit, je veux me connecter, afin d'accéder à mes recettes et les gérer.

#### Acceptance Criteria

1. WHEN an Authenticated_User submits valid credentials, THE Auth_Service SHALL create a session and redirect the user to the home page.
2. WHEN a user submits invalid credentials, THE Auth_Service SHALL display an error message without revealing which field is incorrect.
3. WHEN an Authenticated_User clicks logout, THE Auth_Service SHALL destroy the session and redirect to the home page.
4. WHILE a user is not authenticated, THE System SHALL restrict access to recipe creation, modification, and deletion pages.

---

### Requirement 3 : Affichage des recettes

**User Story:** En tant qu'utilisateur, je veux voir la liste des recettes disponibles, afin de trouver de l'inspiration culinaire.

#### Acceptance Criteria

1. THE System SHALL display a paginated list of all published recipes on the home page.
2. WHEN a user clicks on a recipe, THE System SHALL display the full recipe detail page with title, description, ingredients, steps, author, and creation date.
3. THE System SHALL display recipe cards with title, a short description, and the author's name.

---

### Requirement 4 : Recherche par mot-clé

**User Story:** En tant qu'utilisateur, je veux rechercher des recettes par mot-clé, afin de trouver rapidement une recette spécifique.

#### Acceptance Criteria

1. WHEN a user enters a keyword and submits the search form, THE Search_Service SHALL return all recipes whose title or description contains the keyword (case-insensitive).
2. WHEN no recipes match the search query, THE Search_Service SHALL display a message indicating no results were found.
3. WHEN search results are displayed, THE System SHALL show the number of results found.
4. IF the search query is empty, THEN THE Search_Service SHALL return all recipes.

---

### Requirement 5 : Création de recettes (CRUD - Create)

**User Story:** En tant qu'utilisateur connecté, je veux créer une nouvelle recette, afin de partager mes créations culinaires.

#### Acceptance Criteria

1. WHEN an Authenticated_User submits a valid recipe form with title, ingredients, and steps, THE Recipe_Service SHALL save the recipe to the DB and redirect to the recipe detail page.
2. IF a recipe form is submitted with a missing title, ingredients, or steps, THEN THE Recipe_Service SHALL reject the submission and display validation errors.
3. THE Recipe_Service SHALL associate the created recipe with the Authenticated_User's account.
4. WHERE an image URL is provided, THE Recipe_Service SHALL store and display the image on the recipe page.

---

### Requirement 6 : Modification de recettes (CRUD - Update)

**User Story:** En tant qu'utilisateur connecté, je veux modifier mes recettes, afin de les corriger ou les améliorer.

#### Acceptance Criteria

1. WHEN an Authenticated_User submits a valid edit form for their own recipe, THE Recipe_Service SHALL update the recipe in the DB and redirect to the updated recipe detail page.
2. IF an Authenticated_User attempts to edit a recipe they do not own, THEN THE Recipe_Service SHALL return a 403 error and display an access denied message.
3. WHEN the edit form is loaded, THE System SHALL pre-fill all fields with the current recipe data.

---

### Requirement 7 : Suppression de recettes (CRUD - Delete)

**User Story:** En tant qu'utilisateur connecté, je veux supprimer mes recettes, afin de retirer du contenu que je ne souhaite plus partager.

#### Acceptance Criteria

1. WHEN an Authenticated_User confirms deletion of their own recipe, THE Recipe_Service SHALL remove the recipe from the DB and redirect to the home page.
2. IF an Authenticated_User attempts to delete a recipe they do not own, THEN THE Recipe_Service SHALL return a 403 error.
3. WHEN a user clicks the delete button, THE System SHALL display a confirmation prompt before proceeding with deletion.

---

### Requirement 8 : Routage client avec Page.js

**User Story:** En tant qu'utilisateur, je veux une navigation fluide sans rechargement complet de page, afin d'avoir une expérience utilisateur agréable.

#### Acceptance Criteria

1. THE System SHALL use Page.js to handle client-side routing for navigation between pages.
2. WHEN a user navigates between pages, THE System SHALL update the URL and render the appropriate view without a full page reload where applicable.

---

### Requirement 9 : Persistance des données

**User Story:** En tant que développeur, je veux que les données soient persistées dans SQLite, afin de garantir la durabilité des informations.

#### Acceptance Criteria

1. THE DB SHALL store users with fields: id, username, email, hashed_password, created_at.
2. THE DB SHALL store recipes with fields: id, title, description, ingredients, steps, image_url, user_id, created_at, updated_at.
3. WHEN the application starts, THE System SHALL initialize the DB schema if it does not already exist.
4. THE Recipe_Service SHALL serialize and deserialize recipe data to and from the DB correctly.
