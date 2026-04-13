/**
 * Modèle Sequelize : `avis`.
 *
 * Un avis est rédigé par un apprenant sur une formation :
 * - `note` est validée entre 1 et 5 (validation Sequelize).
 * - `commentaire` est optionnel.
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const Formation = require('./formation.model');
const Apprenant = require('./apprenant.model');

const Avis = sequelize.define('Avis', {
    id_avis: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_formation: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Formation,
            key: 'id_formation',
        },
    },
    id_apprenant: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Apprenant,
            key: 'id_apprenant',
        },
    },
    note: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5,
        },
    },
    commentaire: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'avis',
    timestamps: false,
});

// Associations utiles pour inclure formation/apprenant dans les requêtes.
Avis.belongsTo(Formation, { foreignKey: 'id_formation', as: 'formation' });
Avis.belongsTo(Apprenant, { foreignKey: 'id_apprenant', as: 'apprenant' });

module.exports = Avis;
