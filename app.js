/**
 * @file app.js
 * @description Point d'entrée de l'application RecetteApp.
 *
 * Configure et démarre le serveur Express :
 *  - Moteur de templates EJS
 *  - Middlewares (body-parser, fichiers statiques, sessions)
 *  - Injection de l'utilisateur courant dans res.locals
 *  - Montage de toutes les routes
 *  - Gestionnaires d'erreurs 404 et 500
 *
 * @module app
 */

import express from 'express';
import session from 'express-session';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getDb } from './database/db.js';
import authRouter from './routes/auth.js';
import recettesRouter from './routes/recettes.js';
import rechercheRouter from './routes/recherche.js';
import apiRouter from './routes/api.js';
import { getAccueil } from './controllers/recetteController.js';
import { getFavoris } from './controllers/favorisController.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Initialise la base de données SQLite au démarrage (crée le fichier si absent)
getDb();

// --- Moteur de templates ---
app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

// --- Middlewares globaux ---

/** Décode les corps de requêtes HTML form (application/x-www-form-urlencoded) */
app.use(express.urlencoded({ extended: true }));

/** Décode les corps JSON (pour les requêtes fetch côté client) */
app.use(express.json());

/** Sert les fichiers statiques depuis /public (CSS, JS client, images) */
app.use(express.static(join(__dirname, 'public')));

/**
 * Gestion des sessions utilisateur.
 * La clé secrète est lue depuis SESSION_SECRET en production.
 * saveUninitialized: false évite de créer une session pour les visiteurs anonymes.
 */
app.use(session({
  secret: process.env.SESSION_SECRET || 'recette-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // passer à true en HTTPS (production)
}));

/**
 * Middleware d'injection de l'utilisateur courant.
 * Rend `utilisateur` disponible dans tous les templates EJS sans passer
 * la variable manuellement à chaque res.render().
 */
app.use((req, res, next) => {
  res.locals.utilisateur = req.session.utilisateur || null;
  next();
});

// --- Routes ---

/** Page d'accueil : liste de toutes les recettes */
app.get('/', getAccueil);

/** Routes d'authentification : /inscription, /connexion, /deconnexion */
app.use('/', authRouter);

/** Routes CRUD des recettes : /recettes/* */
app.use('/recettes', recettesRouter);

/** Route de recherche : /recherche?q=... */
app.use('/recherche', rechercheRouter);

/** Routes API JSON : /api/recherche, /api/favoris */
app.use('/api', apiRouter);

/** Page mes favoris */
app.get('/favoris', getFavoris);

// --- Gestionnaires d'erreurs ---

/**
 * Gestionnaire 404 — aucune route ne correspond.
 * Rendu de la vue erreur avec le code 404.
 */
app.use((req, res) => {
  res.status(404).render('erreur', { code: 404, message: 'Pagina non trovata' });
});

/**
 * Gestionnaire d'erreurs générales (500, 403, etc.).
 * Lit err.status si disponible, sinon retourne 500.
 * @param {Error} err - Erreur propagée via next(err)
 */
app.use((err, req, res, next) => {
  console.error(err);
  const code = err.status || 500;
  res.status(code).render('erreur', { code, message: err.message || 'Errore del server' });
});

// --- Démarrage du serveur ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});

export default app;
