/**
 * Routes d'authentification.
 *
 * Préfixe appliqué dans `backend/server.js` : `/api`
 * Donc :
 * - POST `/api/login`
 * - POST `/api/register`
 * - POST `/api/logout`
 */

const express = require('express');
const AuthController = require('../controllers/auth.controller');

const router = express.Router();

// Connexion : renvoie JWT + infos utilisateur.
router.post('/login', AuthController.login);
// Inscription : crée un compte.
router.post('/register', AuthController.register);
// Déconnexion : expire le cookie.
router.post('/logout', AuthController.logout);

module.exports = router;
