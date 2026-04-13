/**
 * Routes API : avis.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture : `admin` / `formateur` / `apprenant` / `users`
 * - Écriture : `admin`
 * - Self-service : `users` ou `apprenant` via `/avis/me`
 */

const express = require('express');
const AvisController = require('../controllers/avis.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/avis', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur', 'apprenant', 'users']), AvisController.getAllAvis);

// Apprenant : liste ses notes.
router.get('/avis/me', authMiddleware.verifyToken, authMiddleware.authorizeRole(['users', 'apprenant']), AvisController.getMyAvis);

// Apprenant : crée sa note.
router.post('/avis/me', authMiddleware.verifyToken, authMiddleware.authorizeRole(['users', 'apprenant']), AvisController.createMyAvis);

// Admin/Formateur : détail.
router.get('/avis/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur', 'apprenant', 'users']), AvisController.getAvisById);

// Admin : création.
router.post('/avis', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), AvisController.createAvis);

// Admin : mise à jour.
router.put('/avis/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), AvisController.updateAvis);

// Admin : suppression.
router.delete('/avis/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), AvisController.deleteAvis);

module.exports = router;
