# Document de Conception : Application de Recettes de Cuisine

## Vue d'ensemble

L'application est une plateforme web de partage de recettes de cuisine. Elle permet aux utilisateurs de s'inscrire, se connecter, publier leurs recettes, les modifier, les supprimer et rechercher des recettes par mot-clé. L'architecture suit le modèle MVC avec un rendu côté serveur via EJS et un routage côté client via Page.js.

## Architecture

```mermaid
graph TD
    Client["Navigateur (Page.js + Bootstrap)"]
    Server["Serveur Node.js / Express"]
    EJS["Templates EJS"]
    DB["Base de données SQLite"]
    Auth["Auth Service"]
    Recipe["Recipe Service"]
    Search["Search Service"]

    Client -->|Requêtes HTTP| Server
    Server -->|Rendu| EJS
    Server --> Auth
    Server --> Recipe
    Server --> Search
    Auth --> DB
    Recipe --> DB
    Search --> DB
```

### Flux général

1. Le client envoie une requête HTTP au serveur Express
2. Le middleware de session vérifie l'authentification si nécessaire
3. Le contrôleur approprié traite la requête via les services
4. Les services interagissent avec SQLite via le module `better-sqlite3`
5. Le serveur renvoie une page EJS rendue ou une réponse JSON
6. Page.js gère la navigation côté client sans rechargement complet

## Composants et Interfaces

### Structure des dossiers

```
recipe-app/
├── app.js                  # Point d'entrée Express
├── database/
│   ├── db.js               # Connexion et initialisation SQLite
│   └── schema.sql          # Schéma de la base de données
├── routes/
│   ├── auth.js             # Routes inscription/connexion
│   ├── recettes.js         # Routes CRUD recettes
│   └── recherche.js        # Route de recherche
├── controllers/
│   ├── authController.js
│   ├── recetteController.js
│   └── rechercheController.js
├── services/
│   ├── authService.js
│   ├── recetteService.js
│   └── rechercheService.js
├── middleware/
│   └── auth.js             # Middleware de protection des routes
├── views/
│   ├── layout/
│   │   └── base.ejs        # Layout principal
│   ├── accueil.ejs
│   ├── recette-detail.ejs
│   ├── recette-form.ejs
│   ├── recherche.ejs
│   ├── inscription.ejs
│   └── connexion.ejs
├── public/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── client.js       # Page.js + logique client
└── package.json
```

### Routes Express (serveur)

| Méthode | Route | Description | Auth requise |
|---------|-------|-------------|--------------|
| GET | `/` | Page d'accueil avec liste des recettes | Non |
| GET | `/inscription` | Formulaire d'inscription | Non |
| POST | `/inscription` | Traitement inscription | Non |
| GET | `/connexion` | Formulaire de connexion | Non |
| POST | `/connexion` | Traitement connexion | Non |
| GET | `/deconnexion` | Déconnexion | Oui |
| GET | `/recettes/nouvelle` | Formulaire création recette | Oui |
| POST | `/recettes` | Créer une recette | Oui |
| GET | `/recettes/:id` | Détail d'une recette | Non |
| GET | `/recettes/:id/modifier` | Formulaire modification | Oui |
| POST | `/recettes/:id/modifier` | Traitement modification | Oui |
| POST | `/recettes/:id/supprimer` | Supprimer une recette | Oui |
| GET | `/recherche` | Résultats de recherche | Non |

### Interfaces des services

```javascript
// authService.js
inscrireUtilisateur(username, email, motDePasse) → { id, username, email }
connecterUtilisateur(email, motDePasse) → { id, username, email } | null

// recetteService.js
obtenirToutesRecettes() → [Recette]
obtenirRecetteParId(id) → Recette | null
creerRecette(titre, description, ingredients, etapes, imageUrl, userId) → Recette
modifierRecette(id, titre, description, ingredients, etapes, imageUrl, userId) → Recette
supprimerRecette(id, userId) → boolean
obtenirRecettesParUtilisateur(userId) → [Recette]

// rechercheService.js
rechercherRecettes(motCle) → [Recette]
```

## Modèles de données

### Table `utilisateurs`

```sql
CREATE TABLE IF NOT EXISTS utilisateurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    mot_de_passe TEXT NOT NULL,
    cree_le DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Table `recettes`

```sql
CREATE TABLE IF NOT EXISTS recettes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titre TEXT NOT NULL,
    description TEXT,
    ingredients TEXT NOT NULL,
    etapes TEXT NOT NULL,
    image_url TEXT,
    utilisateur_id INTEGER NOT NULL,
    cree_le DATETIME DEFAULT CURRENT_TIMESTAMP,
    modifie_le DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);
```

### Objet Recette (JavaScript)

```javascript
{
  id: Number,
  titre: String,
  description: String,
  ingredients: String,   // Texte libre, une ligne par ingrédient
  etapes: String,        // Texte libre, une étape par ligne
  image_url: String | null,
  utilisateur_id: Number,
  auteur: String,        // username joint depuis utilisateurs
  cree_le: String,
  modifie_le: String
}
```

## Propriétés de Correction

*Une propriété est une caractéristique ou un comportement qui doit être vrai pour toutes les exécutions valides d'un système — essentiellement, un énoncé formel sur ce que le système doit faire. Les propriétés servent de pont entre les spécifications lisibles par l'humain et les garanties de correction vérifiables par machine.*

### Vue d'ensemble des tests basés sur les propriétés

Les tests basés sur les propriétés (PBT) valident la correction du logiciel en testant des propriétés universelles sur de nombreuses entrées générées. Chaque propriété est une spécification formelle qui doit tenir pour toutes les entrées valides.

**Bibliothèque PBT choisie** : `fast-check` (JavaScript)

---

Propriété 1 : Recherche insensible à la casse
*Pour tout* mot-clé et toute recette dont le titre ou la description contient ce mot-clé (quelle que soit la casse), la fonction de recherche doit retourner cette recette dans les résultats.
**Valide : Requirements 4.1**

---

Propriété 2 : Recherche vide retourne toutes les recettes
*Pour tout* ensemble de recettes en base, une recherche avec un mot-clé vide ou une chaîne blanche doit retourner toutes les recettes disponibles.
**Valide : Requirements 4.4**

---

Propriété 3 : Aller-retour de persistance des recettes
*Pour toute* recette valide créée par un utilisateur, récupérer cette recette depuis la base de données doit produire un objet avec les mêmes champs (titre, description, ingrédients, étapes, image_url, utilisateur_id).
**Valide : Requirements 5.1, 5.3, 9.4**

---

Propriété 4 : Contrôle d'accès modification et suppression
*Pour tout* utilisateur A et toute recette appartenant à un utilisateur B (A ≠ B), toute tentative de modification ou de suppression par A doit être refusée (retourner une erreur 403).
**Valide : Requirements 6.2, 7.2**

---

Propriété 5 : Hachage des mots de passe
*Pour tout* mot de passe en clair soumis à l'inscription, la valeur stockée en base de données ne doit jamais être identique au mot de passe en clair.
**Valide : Requirements 1.5**

---

Propriété 6 : Rejet des recettes avec champs obligatoires vides
*Pour tout* formulaire de recette où le titre, les ingrédients ou les étapes sont vides ou composés uniquement d'espaces, le service doit rejeter la soumission et ne créer aucune recette en base.
**Valide : Requirements 5.2**

---

Propriété 7 : Idempotence de l'initialisation de la base de données
*Pour tout* état de la base de données, appeler la fonction d'initialisation du schéma plusieurs fois de suite ne doit pas provoquer d'erreur et doit laisser le schéma intact.
**Valide : Requirements 9.3**

---

Propriété 8 : Rejet des mots de passe trop courts
*Pour tout* mot de passe de longueur inférieure à 6 caractères, le service d'inscription doit rejeter la demande et ne créer aucun utilisateur en base.
**Valide : Requirements 1.3**

---

## Gestion des erreurs

| Situation | Comportement |
|-----------|-------------|
| Email déjà utilisé à l'inscription | Message d'erreur affiché dans le formulaire |
| Identifiants invalides à la connexion | Message générique sans préciser le champ incorrect |
| Accès à une recette inexistante | Page 404 |
| Tentative de modification/suppression sans être propriétaire | Erreur 403 |
| Champs obligatoires manquants | Validation côté serveur avec messages d'erreur |
| Erreur base de données | Log serveur + message d'erreur générique à l'utilisateur |

## Stratégie de tests

### Approche double

**Tests unitaires** (avec `jest`) :
- Tester les fonctions de service de manière isolée
- Vérifier les cas limites (entrées vides, données invalides)
- Tester les conditions d'erreur

**Tests basés sur les propriétés** (avec `fast-check`) :
- Minimum 100 itérations par test de propriété
- Chaque test référence la propriété du document de conception
- Format de tag : `Feature: recipe-app, Propriété N: <texte>`

### Couverture des tests

| Composant | Type de test | Propriété |
|-----------|-------------|-----------|
| rechercheService | Propriété | Propriété 1, 2 |
| recetteService | Propriété | Propriété 3, 4, 6 |
| authService | Propriété | Propriété 5 |
| Routes Express | Unitaire | Cas limites et erreurs |

### Configuration fast-check

```javascript
// Exemple de configuration
import fc from 'fast-check';

test('Feature: recipe-app, Propriété 1: recherche insensible à la casse', () => {
  fc.assert(
    fc.property(fc.string(), fc.string(), (titre, motCle) => {
      // propriété testée ici
    }),
    { numRuns: 100 }
  );
});
```
