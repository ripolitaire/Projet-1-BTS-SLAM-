const { Sequelize } = require('sequelize');
/**
 * Connexion à la base de données via Sequelize (MySQL).
 *
 * Les variables attendues dans `backend/.env` :
 * - `DB_NAME` : nom de la base.
 * - `DB_USER` : utilisateur MySQL.
 * - `DB_PASSWORD` : mot de passe MySQL.
 * - `DB_HOST` : hôte MySQL (ex: localhost).
 *
 * Notes :
 * - `logging: false` évite d'afficher toutes les requêtes SQL dans la console.
 * - `utf8mb4` permet de stocker correctement les accents et certains caractères spéciaux.
 */
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

// Instance Sequelize partagée par tous les modèles (voir `backend/models/*.model.js`).
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false, // Set to true to see SQL queries in console
    dialectOptions: {
        charset: 'utf8mb4',
    },
    define: {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
    },
});

sequelize.authenticate()
    .then(() => {
        console.log('Connecté à la base de données MySQL avec Sequelize.');
    })
    .catch(err => {
        console.error('Erreur de connexion à la base de données avec Sequelize :', err);
    });

module.exports = sequelize;

