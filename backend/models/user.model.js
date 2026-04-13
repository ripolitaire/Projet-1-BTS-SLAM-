/**
 * Modèle Sequelize : `users` (comptes).
 *
 * Ce modèle représente uniquement l'authentification / l'autorisation :
 * - email + mot de passe (haché)
 * - rôle
 *
 * Les informations de profil (nom/prénom) sont dans :
 * - `apprenants` (voir `backend/models/apprenant.model.js`)
 * - `formateurs` (voir `backend/models/formateur.model.js`)
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const User = sequelize.define('User', {
    id_user: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: DataTypes.ENUM('users', 'apprenant', 'formateur', 'admin'),
        allowNull: false,
        defaultValue: 'users',
    },
}, {
    // Nom réel de la table dans MySQL.
    tableName: 'users',
    // Pas de colonnes createdAt/updatedAt dans ce schéma.
    timestamps: false,
});

module.exports = User;
