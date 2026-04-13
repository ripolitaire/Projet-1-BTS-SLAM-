/**
 * Routes API : inscriptions.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture (liste/détail) : `admin` ou `formateur`
 * - CRUD "global" : `admin`
 * - Self-service : `users` ou `apprenant` via `/inscriptions/me`
 */

const express = require('express');
const InscriptionController = require('../controllers/inscription.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/inscriptions', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), InscriptionController.getAllInscriptions);

// Admin/Formateur : détail.
router.get('/inscriptions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), InscriptionController.getInscriptionById);

// Admin : création.
router.post('/inscriptions', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), InscriptionController.createInscription);

// Inscription côté apprenant (self-service)
router.post('/inscriptions/me', authMiddleware.verifyToken, authMiddleware.authorizeRole(['users', 'apprenant']), InscriptionController.createSelfInscription);
// (Note) La ligne de commentaire ci-dessus est un ancien texte encodé ; celle-ci explicite l'intention.

// Admin : mise à jour.
router.put('/inscriptions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), InscriptionController.updateInscription);

// Admin : suppression.
router.delete('/inscriptions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), InscriptionController.deleteInscription);

module.exports = router;
