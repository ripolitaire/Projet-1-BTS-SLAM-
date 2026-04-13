/**
 * Modèle Sequelize : `apprenants` (profil apprenant).
 *
 * Ce profil est lié à un compte `users` via `id_user` (relation déclarée dans `backend/server.js`).
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Apprenant = sequelize.define('Apprenant', {
    id_apprenant: {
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
    tableName: 'apprenants',
    timestamps: false,
});

module.exports = Apprenant;
