/**
 * Modèle Sequelize : `sessions`.
 *
 * Une session :
 * - référence une formation (`id_formation`)
 * - référence un formateur (`id_formateur`)
 * - possède une date de début et de fin
 *
 * Les associations `belongsTo` sont déclarées en bas du fichier.
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const Formation = require('./formation.model');
const Formateur = require('./formateur.model');

const Session = sequelize.define('Session', {
    id_session: {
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
    id_formateur: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Formateur,
            key: 'id_formateur',
        },
    },
    date_debut: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    date_fin: {
        type: DataTypes.DATE,
        allowNull: false,
    },
}, {
    tableName: 'sessions',
    timestamps: false,
});

// Permet d'inclure les entités liées (ex: `include: [{ as: 'formation' }, { as: 'formateur' }]`).
Session.belongsTo(Formation, { foreignKey: 'id_formation', as: 'formation' });
Session.belongsTo(Formateur, { foreignKey: 'id_formateur', as: 'formateur' });

module.exports = Session;
