/**
 * Contrôleur d'authentification.
 *
 * Endpoints utilisés par `backend/routes/auth.routes.js` :
 * - POST `/api/register` : création d'un compte (email + mot de passe).
 * - POST `/api/login` : connexion + émission d'un JWT (cookie HttpOnly + réponse JSON).
 * - POST `/api/logout` : déconnexion (expiration du cookie).
 *
 * Choix technique :
 * - Le JWT est renvoyé :
 *   1) dans un cookie `auth_token` (HttpOnly) pour les pages rendues côté serveur,
 *   2) dans le JSON pour le frontend (stocké dans `localStorage` dans certaines vues).
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const Apprenant = require('../models/apprenant.model');
const Formateur = require('../models/formateur.model');

/**
 * Construit l'en-tête Set-Cookie pour stocker le JWT côté navigateur.
 *
 * - `HttpOnly` empêche l'accès au cookie via JavaScript (protection XSS partielle).
 * - `SameSite=Lax` limite l'envoi du cookie dans certains contextes cross-site.
 * - `Max-Age=3600` : 1 heure, cohérent avec l'expiration du JWT.
 *
 * @param {string} token - JWT signé.
 * @returns {string} Valeur prête à être utilisée dans `Set-Cookie`.
 */
function buildAuthCookie(token) {
    // 1h comme le JWT
    return `auth_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=3600`;
}

class AuthController {
    /**
     * Crée un compte utilisateur.
     *
     * Corps attendu (compatibilité) :
     * - `email`
     * - `password` ou `mot_de_passe`
     */
    static async register(req, res) {
        const { email, mot_de_passe, password } = req.body;
        const plainPassword = password || mot_de_passe;

        if (!email || !plainPassword) {
            return res.status(400).json({ message: 'Veuillez fournir un email et un mot de passe.' });
        }

        try {
            const existing = await User.findOne({ where: { email } });
            if (existing) {
                return res.status(409).json({ message: 'Un utilisateur avec cet email existe deja.' });
            }

            const hashedPassword = await bcrypt.hash(plainPassword, 10);
            const newUser = await User.create({
                email,
                password: hashedPassword,
                role: 'users',
            });

            const { password: _password, ...userWithoutPassword } = newUser.toJSON();
            res.status(201).json({
                message: 'Compte utilisateur cree avec succes.',
                user: userWithoutPassword,
            });
        } catch (err) {
            console.error('Erreur lors de la creation du compte :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Un utilisateur avec cet email existe deja.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la creation du compte.' });
        }
    }

    /**
     * Connecte un utilisateur :
     * - Vérifie email + mot de passe (bcrypt).
     * - Signe un JWT contenant `{ id, role, email }` (durée 1h).
     * - Retourne le JWT + des infos de profil (si apprenant/formateur).
     * - Dépose aussi un cookie HttpOnly pour faciliter le rendu des vues EJS.
     */
    static async login(req, res) {
        const { email, mot_de_passe, password } = req.body;
        const plainPassword = password || mot_de_passe;

        if (!email || !plainPassword) {
            return res.status(400).json({ message: 'Veuillez fournir un email et un mot de passe.' });
        }

        try {
            const user = await User.findOne({ where: { email } });

            if (!user) {
                return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
            }

            const isPasswordValid = await bcrypt.compare(plainPassword, user.password);

            if (!isPasswordValid) {
                return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
            }

            const token = jwt.sign(
                { id: user.id_user, role: user.role, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const apprenant = await Apprenant.findOne({ where: { id_user: user.id_user } });
            const formateur = await Formateur.findOne({ where: { id_user: user.id_user } });
            const profile = apprenant || formateur;

            res.setHeader('Set-Cookie', buildAuthCookie(token));
            res.status(200).json({
                message: 'Connexion reussie',
                token,
                user: {
                    id: user.id_user,
                    email: user.email,
                    role: user.role,
                    nom: profile?.nom,
                    prenom: profile?.prenom,
                    apprenantId: apprenant?.id_apprenant,
                    formateurId: formateur?.id_formateur,
                },
            });
        } catch (err) {
            console.error('Erreur lors de la connexion :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
        }
    }

    /**
     * Déconnexion : on expire le cookie `auth_token`.
     * (Le frontend supprime aussi ses données en localStorage.)
     */
    static async logout(_req, res) {
        // Expire le cookie
        res.setHeader('Set-Cookie', 'auth_token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
        res.status(200).json({ message: 'Deconnexion reussie' });
    }
}

module.exports = AuthController;
