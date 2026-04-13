const express = require('express');
/**
 * Point d'entrée du serveur Express.
 *
 * Responsabilités principales :
 * - Charger la configuration depuis `backend/.env` (dotenv).
 * - Initialiser Express + le rendu des vues EJS.
 * - Exposer le frontend statique (`frontend/`) et les pages EJS.
 * - Monter les routes d'API REST sous le préfixe `/api`.
 * - Déduire un "contexte utilisateur" minimal pour les vues (role/email) à partir d'un JWT
 *   présent soit dans l'en-tête `Authorization`, soit dans le cookie `auth_token`.
 *
 * Note :
 * - Le middleware qui décode le JWT sert uniquement à l'affichage (EJS).
 * - La protection des endpoints API se fait via `backend/middleware/auth.middleware.js`.
 */
const dotenv = require('dotenv');
const path = require('path');
const jwt = require('jsonwebtoken');
dotenv.config({ path: path.resolve(__dirname, '.env') });

const sequelize = require('./db');
const User = require('./models/user.model');
const Apprenant = require('./models/apprenant.model');
const Formateur = require('./models/formateur.model');
const Formation = require('./models/formation.model');
const Session = require('./models/session.model');
const Inscription = require('./models/inscription.model');
const Presence = require('./models/presence.model');
const Avis = require('./models/avis.model');

const app = express();
const PORT = process.env.PORT || 3000;

// Déclaration des relations "profil" <-> "compte".
// Un compte (`users`) peut avoir un profil apprenant OU formateur, relié via `id_user`.
Apprenant.belongsTo(User, { foreignKey: 'id_user', as: 'user' });
User.hasOne(Apprenant, { foreignKey: 'id_user', as: 'apprenant' });
Formateur.belongsTo(User, { foreignKey: 'id_user', as: 'user' });
User.hasOne(Formateur, { foreignKey: 'id_user', as: 'formateur' });

/**
 * Récupère un cookie par son nom depuis l'en-tête HTTP `Cookie`.
 *
 * Exemple d'en-tête : "a=1; auth_token=...; theme=dark"
 *
 * @param {import('express').Request} req - Requête Express.
 * @param {string} name - Nom du cookie à lire.
 * @returns {string|undefined} Valeur du cookie (décodée) ou `undefined` si absent.
 */
function getCookie(req, name) {
    const header = req.headers?.cookie;
    if (!header) return undefined;
    const parts = header.split(';').map((p) => p.trim());
    for (const part of parts) {
        if (!part) continue;
        const eqIndex = part.indexOf('=');
        if (eqIndex === -1) continue;
        const key = part.slice(0, eqIndex);
        if (key !== name) continue;
        return decodeURIComponent(part.slice(eqIndex + 1));
    }
    return undefined;
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../frontend')));

const authRoutes = require('./routes/auth.routes');
const formationRoutes = require('./routes/formation.routes');
const formateurRoutes = require('./routes/formateur.routes');
const apprenantRoutes = require('./routes/apprenant.routes');
const sessionRoutes = require('./routes/session.routes');
const inscriptionRoutes = require('./routes/inscription.routes');
const presenceRoutes = require('./routes/presence.routes');
const avisRoutes = require('./routes/avis.routes');

app.use((req, res, next) => {
    // Valeurs par défaut utilisées par les vues EJS (navbar, accès au "panel", etc.)
    res.locals.userRole = 'guest';
    res.locals.userEmail = undefined;

    // On tente de récupérer un token soit via Authorization, soit via cookie.
    const authHeader = req.header('Authorization') || req.header('authorization');
    const cookieToken = getCookie(req, 'auth_token');
    const tokenCandidate = authHeader || cookieToken;
    if (tokenCandidate) {
        try {
            // Supporte les deux formats :
            // - "Bearer <token>"
            // - "<token>" (cookie)
            const tokenString = tokenCandidate.startsWith('Bearer ') ? tokenCandidate.split(' ')[1] : tokenCandidate;
            const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);
            res.locals.userRole = decoded?.role || 'guest';
            res.locals.userEmail = decoded?.email;
        } catch (_) {
            // Ignore invalid tokens for view rendering; API endpoints still use auth middleware.
        }
    }
    next();
});

// Montage des routes d'API : toutes accessibles via /api/<ressource>
app.use('/api', authRoutes);
app.use('/api', formationRoutes);
app.use('/api', formateurRoutes);
app.use('/api', apprenantRoutes);
app.use('/api', sessionRoutes);
app.use('/api', inscriptionRoutes);
app.use('/api', presenceRoutes);
app.use('/api', avisRoutes);

app.get('/', async (req, res) => {
    try {
        // Page d'accueil : on affiche la liste des sessions existantes.
        // On normalise quelques champs (lieu/capacité) pour éviter `undefined` dans la vue.
        const sessionsRaw = await Session.findAll();
        const sessions = sessionsRaw.map((session) => {
            const plain = session.toJSON ? session.toJSON() : session;
            return {
                ...plain,
                lieu: plain.lieu || '-',
                capacite_max: plain.capacite_max ?? '-'
            };
        });
        res.render('index', { userRole: res.locals.userRole, sessions });
    } catch (err) {
        console.error('Error fetching sessions for homepage:', err);
        res.render('index', { userRole: res.locals.userRole, sessions: [], error: 'Failed to load sessions.' });
    }
});

app.get('/login', (req, res) => {
    res.render('login', { userRole: res.locals.userRole });
});

app.get('/register', (req, res) => {
    res.render('register', { userRole: res.locals.userRole });
});

app.get('/formations', (req, res) => {
    res.render('formations', { userRole: res.locals.userRole });
});

app.get('/formateurs', (req, res) => {
    res.render('formateurs', { userRole: res.locals.userRole });
});

app.get('/apprenants', (req, res) => {
    res.render('apprenants', { userRole: res.locals.userRole });
});

app.get('/sessions', (req, res) => {
    res.render('sessions', { userRole: res.locals.userRole });
});

app.get('/inscriptions', (req, res) => {
    res.render('inscriptions', { userRole: res.locals.userRole });
});

app.get('/presences', (req, res) => {
    res.render('presences', { userRole: res.locals.userRole });
});

// Notes/avis : nouvelle URL /notes (on conserve /avis en redirection pour compatibilité).
app.get('/notes', (req, res) => {
    res.render('notes', { userRole: res.locals.userRole });
});

app.get('/avis', (_req, res) => {
    res.redirect(302, '/notes');
});

app.use((req, res) => {
    res.status(404).send('Page not found');
});

let serverInstance;

serverInstance = app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Frontend accessible sur http://localhost:${PORT}`);
});

// Synchronisation Sequelize :
// - `force: false` ne supprime pas les tables existantes.
// - Passer à `true` recrée tout au démarrage (utile en dev, dangereux en prod).
sequelize.sync({ force: false }) // Set to true to drop and re-create tables on every app start
    .then(() => {
        console.log('Base de données synchronisée.');
    })
    .catch(err => {
        console.error('Erreur de synchronisation de la base de données :', err);
    });

module.exports = { app, sequelize, server: serverInstance };

