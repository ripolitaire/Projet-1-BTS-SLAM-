/**
 * Modèle Sequelize : `presences`.
 *
 * Une présence relie un apprenant et une session à une date avec un booléen `present`.
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const Session = require('./session.model');
const Apprenant = require('./apprenant.model');

const Presence = sequelize.define('Presence', {
    id_presence: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_session: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Session,
            key: 'id_session',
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
    date_presence: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    present: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    tableName: 'presences',
    timestamps: false,
});

// Associations utiles pour inclure session/apprenant dans les requêtes.
Presence.belongsTo(Session, { foreignKey: 'id_session', as: 'session' });
Presence.belongsTo(Apprenant, { foreignKey: 'id_apprenant', as: 'apprenant' });

module.exports = Presence;
