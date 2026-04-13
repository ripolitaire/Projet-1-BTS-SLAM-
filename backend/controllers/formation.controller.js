/**
 * Contrôleur "formations".
 *
 * Ce fichier gère les opérations CRUD sur la ressource Formation.
 * Les routes associées sont dans `backend/routes/formation.routes.js`.
 *
 * Particularité :
 * - Le frontend utilise parfois des noms de champs différents (ex: `nom_formation`).
 * - La fonction `toFrontFormation` normalise l'objet renvoyé côté API.
 */

const Formation = require('../models/formation.model');

/**
 * Transforme un objet Sequelize `Formation` en objet JSON "prêt pour le frontend".
 *
 * @param {import('sequelize').Model|object} formation
 * @returns {object}
 */
function toFrontFormation(formation) {
    const plain = formation.toJSON ? formation.toJSON() : formation;
    return {
        ...plain,
        // Alias pour compatibilité avec certains écrans/formulaires.
        nom_formation: plain.nom,
        duree_heures: plain.duree,
        // Champ non stocké en base dans ce projet : valeur par défaut.
        niveau_requis: plain.niveau_requis || 'Debutant'
    };
}

class FormationController {
    /** Liste toutes les formations. */
    static async getAllFormations(req, res) {
        try {
            const formations = await Formation.findAll();
            res.status(200).json(formations.map(toFrontFormation));
        } catch (err) {
            console.error('Erreur lors de la recuperation des formations :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des formations.' });
        }
    }

    /** Récupère une formation par son identifiant (id_formation). */
    static async getFormationById(req, res) {
        const { id } = req.params;
        try {
            const formation = await Formation.findByPk(id);
            if (!formation) {
                return res.status(404).json({ message: 'Formation non trouvee.' });
            }
            res.status(200).json(toFrontFormation(formation));
        } catch (err) {
            console.error('Erreur lors de la recuperation de la formation :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation de la formation.' });
        }
    }

    /** Crée une formation (admin uniquement). */
    static async createFormation(req, res) {
        const nom = req.body.nom || req.body.nom_formation;
        const description = req.body.description;
        const duree = req.body.duree || req.body.duree_heures;

        if (!nom) {
            return res.status(400).json({ message: 'Le nom de la formation est obligatoire.' });
        }

        try {
            const newFormation = await Formation.create({ nom, description, duree });
            res.status(201).json({
                message: 'Formation creee avec succes.',
                formation: toFrontFormation(newFormation)
            });
        } catch (err) {
            console.error('Erreur lors de la creation de la formation :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la creation de la formation.' });
        }
    }

    /** Met à jour une formation existante (admin uniquement). */
    static async updateFormation(req, res) {
        const { id } = req.params;
        const nom = req.body.nom || req.body.nom_formation;
        const description = req.body.description;
        const duree = req.body.duree || req.body.duree_heures;

        try {
            const [updatedRows] = await Formation.update({ nom, description, duree }, {
                where: { id_formation: id }
            });

            if (updatedRows === 0) {
                return res.status(404).json({ message: 'Formation non trouvee.' });
            }
            res.status(200).json({ message: 'Formation mise a jour avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la mise a jour de la formation :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour de la formation.' });
        }
    }

    /** Supprime une formation (admin uniquement). */
    static async deleteFormation(req, res) {
        const { id } = req.params;
        try {
            const deletedRows = await Formation.destroy({
                where: { id_formation: id }
            });

            if (deletedRows === 0) {
                return res.status(404).json({ message: 'Formation non trouvee.' });
            }
            res.status(200).json({ message: 'Formation supprimee avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la suppression de la formation :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de la formation.' });
        }
    }
}

module.exports = FormationController;
