/**
 * Modèle Sequelize : `formations`.
 *
 * Une formation contient des informations descriptives (nom, description, durée).
 * Les sessions y font référence via `id_formation`.
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Formation = sequelize.define('Formation', {
    id_formation: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nom: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    duree: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    tableName: 'formations',
    timestamps: false,
});

module.exports = Formation;
