/**
 * Contrôleur "sessions".
 *
 * Une session est liée :
 * - à une formation (`id_formation`)
 * - à un formateur (`id_formateur`)
 * et possède des dates (début/fin).
 *
 * Les routes associées sont dans `backend/routes/session.routes.js`.
 * La fonction `toFrontSession` applique une petite normalisation pour le frontend.
 */

const Session = require('../models/session.model');
const Formation = require('../models/formation.model');
const Formateur = require('../models/formateur.model');

/**
 * Normalise l'objet Session (Sequelize) avant envoi au frontend.
 *
 * @param {import('sequelize').Model|object} session
 * @returns {object}
 */
function toFrontSession(session) {
    const plain = session.toJSON ? session.toJSON() : session;
    return {
        ...plain,
        // Champs optionnels côté interface : on évite undefined.
        lieu: plain.lieu || '',
        capacite_max: plain.capacite_max ?? null
    };
}

class SessionController {
    /** Liste toutes les sessions (avec Formation et Formateur). */
    static async getAllSessions(req, res) {
        try {
            const sessions = await Session.findAll({
                include: [{ model: Formation, as: 'formation' }, { model: Formateur, as: 'formateur' }]
            });
            res.status(200).json(sessions.map(toFrontSession));
        } catch (err) {
            console.error('Erreur lors de la recuperation des sessions :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des sessions.' });
        }
    }

    /** Récupère une session par ID (avec Formation et Formateur). */
    static async getSessionById(req, res) {
        const { id } = req.params;
        try {
            const session = await Session.findByPk(id, {
                include: [{ model: Formation, as: 'formation' }, { model: Formateur, as: 'formateur' }]
            });
            if (!session) {
                return res.status(404).json({ message: 'Session non trouvee.' });
            }
            res.status(200).json(toFrontSession(session));
        } catch (err) {
            console.error('Erreur lors de la recuperation de la session :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation de la session.' });
        }
    }

    /** Crée une session (admin uniquement). */
    static async createSession(req, res) {
        const { id_formation, id_formateur, date_debut, date_fin } = req.body;

        if (!id_formation || !id_formateur || !date_debut || !date_fin) {
            return res.status(400).json({ message: 'Champs requis manquants: id_formation, id_formateur, date_debut, date_fin.' });
        }

        try {
            const newSession = await Session.create({ id_formation, id_formateur, date_debut, date_fin });
            res.status(201).json({ message: 'Session creee avec succes.', session: toFrontSession(newSession) });
        } catch (err) {
            console.error('Erreur lors de la creation de la session :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la creation de la session.' });
        }
    }

    /** Met à jour une session (admin uniquement). */
    static async updateSession(req, res) {
        const { id } = req.params;
        const { id_formation, id_formateur, date_debut, date_fin } = req.body;
        try {
            const [updatedRows] = await Session.update({ id_formation, id_formateur, date_debut, date_fin }, {
                where: { id_session: id }
            });

            if (updatedRows === 0) {
                return res.status(404).json({ message: 'Session non trouvee.' });
            }
            res.status(200).json({ message: 'Session mise a jour avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la mise a jour de la session :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour de la session.' });
        }
    }

    /** Supprime une session (admin uniquement). */
    static async deleteSession(req, res) {
        const { id } = req.params;
        try {
            const deletedRows = await Session.destroy({
                where: { id_session: id }
            });

            if (deletedRows === 0) {
                return res.status(404).json({ message: 'Session non trouvee.' });
            }
            res.status(200).json({ message: 'Session supprimee avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la suppression de la session :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de la session.' });
        }
    }
}

module.exports = SessionController;
