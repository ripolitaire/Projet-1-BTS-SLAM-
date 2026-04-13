/**
 * Routes API : apprenants.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Rôles :
 * - Lecture : `admin` ou `formateur`
 * - Écriture : `admin`
 */

const express = require('express');
const ApprenantController = require('../controllers/apprenant.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Admin/Formateur : liste.
router.get('/apprenants', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), ApprenantController.getAllApprenants);

// Admin/Formateur : détail.
router.get('/apprenants/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin', 'formateur']), ApprenantController.getApprenantById);

// Admin : création.
router.post('/apprenants', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), ApprenantController.createApprenant);

// Admin : mise à jour.
router.put('/apprenants/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), ApprenantController.updateApprenant);

// Admin : suppression.
router.delete('/apprenants/:id', authMiddleware.verifyToken, authMiddleware.authorizeRole(['admin']), ApprenantController.deleteApprenant);

module.exports = router;
