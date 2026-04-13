const express = require('express');
/**
 * Routes API : formateurs.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture : `admin` ou `formateur`
 * - Écriture : `admin`
 */
const FormateurController = require('../controllers/formateur.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/formateurs', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), FormateurController.getAllFormateurs);

// Admin/Formateur : détail.
router.get('/formateurs/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), FormateurController.getFormateurById);

// Admin : création.
router.post('/formateurs', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormateurController.createFormateur);

// Admin : mise à jour.
router.put('/formateurs/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormateurController.updateFormateur);

// Admin : suppression.
router.delete('/formateurs/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormateurController.deleteFormateur);

module.exports = router;
