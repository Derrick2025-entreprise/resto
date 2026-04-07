/**
 * @file routes/api.js
 * @description Routes API JSON pour l'autocomplete et les favoris.
 * Utilisées par le client via fetch (pas de rechargement de page).
 * @module routes/api
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { rechercherRecettes } from '../services/rechercheService.js';
import { obtenirFavoris, estFavori, ajouterFavori, retirerFavori } from '../services/favorisService.js';

const router = Router();

/* -------------------------------------------------------
   GET /api/recherche?q=mot  — Autocomplete (JSON)
   Retourne max 6 suggestions de recettes.
   ------------------------------------------------------- */
router.get('/recherche', (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json([]);

  const resultats = rechercherRecettes(q).slice(0, 6).map(r => ({
    id:          r.id,
    titre:       r.titre,
    auteur:      r.auteur,
    image_url:   r.image_url || null,
  }));
  res.json(resultats);
});

/* -------------------------------------------------------
   GET /api/favoris  — Liste des favoris (JSON)
   ------------------------------------------------------- */
router.get('/favoris', requireAuth, (req, res) => {
  const favoris = obtenirFavoris(req.session.utilisateur.id);
  res.json(favoris);
});

/* -------------------------------------------------------
   POST /api/favoris/:id  — Ajouter un favori
   ------------------------------------------------------- */
router.post('/favoris/:id', requireAuth, (req, res) => {
  const recetteId = Number(req.params.id);
  const userId    = req.session.utilisateur.id;
  const ajoute    = ajouterFavori(userId, recetteId);
  const favori    = estFavori(userId, recetteId);
  res.json({ favori, ajoute });
});

/* -------------------------------------------------------
   DELETE /api/favoris/:id  — Retirer un favori
   ------------------------------------------------------- */
router.delete('/favoris/:id', requireAuth, (req, res) => {
  const recetteId = Number(req.params.id);
  const userId    = req.session.utilisateur.id;
  retirerFavori(userId, recetteId);
  res.json({ favori: false });
});

/* -------------------------------------------------------
   GET /api/favoris/:id/statut  — Statut d'un favori
   ------------------------------------------------------- */
router.get('/favoris/:id/statut', requireAuth, (req, res) => {
  const recetteId = Number(req.params.id);
  const userId    = req.session.utilisateur.id;
  res.json({ favori: estFavori(userId, recetteId) });
});

export default router;
