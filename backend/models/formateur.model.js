/**
 * Modèle Sequelize : `formateurs` (profil formateur).
 *
 * Ce profil est lié à un compte `users` via `id_user` (relation déclarée dans `backend/server.js`).
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Formateur = sequelize.define('Formateur', {
    id_formateur: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_user: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
    },
    nom: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    prenom: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    tableName: 'formateurs', 
    timestamps: false,
});

module.exports = Formateur;
