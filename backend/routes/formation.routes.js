/**
 * Routes API : formations.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Donc :
 * - GET    `/api/formations`        (public)
 * - GET    `/api/formations/:id`    (public)
 * - POST   `/api/formations`        (admin)
 * - PUT    `/api/formations/:id`    (admin)
 * - DELETE `/api/formations/:id`    (admin)
 */

const express = require('express');
const FormationController = require('../controllers/formation.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Public : liste.
router.get('/formations', FormationController.getAllFormations);

// Public : détail.
router.get('/formations/:id', FormationController.getFormationById);

// Admin : création.
router.post('/formations', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormationController.createFormation);

// Admin : mise à jour.
router.put('/formations/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormationController.updateFormation);

// Admin : suppression.
router.delete('/formations/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), FormationController.deleteFormation);

module.exports = router;
