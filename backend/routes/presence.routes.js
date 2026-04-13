/**
 * Routes API : présences.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture : `admin` ou `formateur`
 * - Écriture : `admin`
 */

const express = require('express');
const PresenceController = require('../controllers/presence.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/presences', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), PresenceController.getAllPresences);

// Admin/Formateur : détail.
router.get('/presences/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), PresenceController.getPresenceById);

// Admin : création.
router.post('/presences', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), PresenceController.createPresence);

// Admin : mise à jour.
router.put('/presences/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), PresenceController.updatePresence);

// Admin : suppression.
router.delete('/presences/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), PresenceController.deletePresence);

module.exports = router;
