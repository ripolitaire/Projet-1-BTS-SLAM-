/**
 * Modèle Sequelize : `inscriptions`.
 *
 * Une inscription relie un apprenant, une formation et une session.
 * Les associations `belongsTo` permettent d'inclure les objets liés dans les contrôleurs.
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const Apprenant = require('./apprenant.model');
const Formation = require('./formation.model');
const Session = require('./session.model');

const Inscription = sequelize.define('Inscription', {
    id_inscription: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_apprenant: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Apprenant,
            key: 'id_apprenant',
        },
    },
    id_formation: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Formation,
            key: 'id_formation',
        },
    },
    id_session: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Session,
            key: 'id_session',
        },
    },
    date_inscription: {
        type: DataTypes.DATE,
        allowNull: false,
    },
}, {
    tableName: 'inscriptions',
    timestamps: false,
});

// Associations utiles pour `include` côté contrôleurs.
Inscription.belongsTo(Apprenant, { foreignKey: 'id_apprenant', as: 'apprenant' });
Inscription.belongsTo(Formation, { foreignKey: 'id_formation', as: 'formation' });
Inscription.belongsTo(Session, { foreignKey: 'id_session', as: 'session' });

module.exports = Inscription;
