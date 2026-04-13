/**
 * Routes API : sessions.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture (liste/détail) : `admin` / `formateur` / `apprenant` / `users`
 * - Écriture (create/update/delete) : `admin`
 */

const express = require('express');
const SessionController = require('../controllers/session.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/sessions', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur', 'apprenant', 'users']), SessionController.getAllSessions);

// Admin/Formateur : détail.
router.get('/sessions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur', 'apprenant', 'users']), SessionController.getSessionById);

// Admin : création.
router.post('/sessions', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), SessionController.createSession);

// Admin : mise à jour.
router.put('/sessions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), SessionController.updateSession);

// Admin : suppression.
router.delete('/sessions/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), SessionController.deleteSession);

module.exports = router;
