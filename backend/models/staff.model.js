/**
 * Modèle Sequelize : `staff`.
 *
 * Remarque : ce modèle n'est pas utilisé par les routes actuelles, mais il montre
 * comment :
 * - renommer un attribut côté JS (`id`) et le mapper sur une colonne SQL (`id_staff`)
 * - mapper explicitement un champ (`mot_de_passe`)
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Staff = sequelize.define('Staff', {
    id: { // Define 'id' as the attribute name in the model
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id_staff', // Map 'id' attribute to 'id_staff' column in the database
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    mot_de_passe: { // Change attribute name to 'mot_de_passe'
        type: DataTypes.STRING,
        allowNull: false,
        field: 'mot_de_passe', // Explicitly map to the 'mot_de_passe' column in the database
    },
    role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'admin', // Assuming a default role for staff
    },
}, {
    tableName: 'staff',
    timestamps: false,
    // No need for primaryKey: 'id_staff' here if 'id' is defined with field: 'id_staff'
});

module.exports = Staff;
