/**
 * Contrôleur "présences".
 *
 * Une présence relie un apprenant et une session à une date, avec un booléen `present`.
 * Les routes associées sont dans `backend/routes/presence.routes.js`.
 *
 * Particularités :
 * - Le frontend peut envoyer `est_present` au lieu de `present`.
 * - Certaines actions passent par une `id_inscription` (on la résout en (session, apprenant)).
 */

const Presence = require('../models/presence.model');
const Session = require('../models/session.model');
const Apprenant = require('../models/apprenant.model');
const Inscription = require('../models/inscription.model');

/**
 * Résout les références nécessaires pour une présence.
 *
 * Entrées possibles côté frontend :
 * - Soit `{ id_session, id_apprenant }`
 * - Soit `{ id_inscription }` (on retrouve la session et l'apprenant via l'inscription)
 *
 * @param {object} body
 * @returns {Promise<{id_session: number|undefined, id_apprenant: number|undefined, id_inscription: number|undefined}>}
 */
async function resolvePresenceRefs(body) {
    let id_session = body.id_session;
    let id_apprenant = body.id_apprenant;
    const id_inscription = body.id_inscription;

    if ((!id_session || !id_apprenant) && id_inscription) {
        const inscription = await Inscription.findByPk(id_inscription);
        if (inscription) {
            id_session = inscription.id_session;
            id_apprenant = inscription.id_apprenant;
        }
    }

    return { id_session, id_apprenant, id_inscription };
}

/**
 * Enrichit la présence avec des champs utiles pour le frontend :
 * - `id_inscription` (si elle existe pour (session, apprenant))
 * - `est_present` (alias de `present`)
 *
 * @param {import('sequelize').Model|object} presence
 * @returns {Promise<object>}
 */
async function enrichPresence(presence) {
    const plain = presence.toJSON ? presence.toJSON() : presence;

    let id_inscription = null;
    try {
        const inscription = await Inscription.findOne({
            where: {
                id_session: plain.id_session,
                id_apprenant: plain.id_apprenant
            }
        });
        id_inscription = inscription ? inscription.id_inscription : null;
    } catch (err) {
        id_inscription = null;
    }

    return {
        ...plain,
        id_inscription,
        est_present: plain.present
    };
}

class PresenceController {
    /** Liste toutes les présences (avec Session et Apprenant). */
    static async getAllPresences(req, res) {
        try {
            const presences = await Presence.findAll({
                include: [{ model: Session, as: 'session' }, { model: Apprenant, as: 'apprenant' }]
            });

            const enriched = await Promise.all(presences.map(enrichPresence));
            res.status(200).json(enriched);
        } catch (err) {
            console.error('Erreur lors de la recuperation des presences :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des presences.' });
        }
    }

    /** Récupère une présence par ID. */
    static async getPresenceById(req, res) {
        const { id } = req.params;
        try {
            const presence = await Presence.findByPk(id, {
                include: [{ model: Session, as: 'session' }, { model: Apprenant, as: 'apprenant' }]
            });
            if (!presence) {
                return res.status(404).json({ message: 'Presence non trouvee.' });
            }

            const enriched = await enrichPresence(presence);
            res.status(200).json(enriched);
        } catch (err) {
            console.error('Erreur lors de la recuperation de la presence :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation de la presence.' });
        }
    }

    /** Crée une présence (admin uniquement). */
    static async createPresence(req, res) {
        const { id_session, id_apprenant } = await resolvePresenceRefs(req.body);
        const date_presence = req.body.date_presence;
        // `present` est prioritaire si c'est un booléen, sinon on lit `est_present`.
        const present = typeof req.body.present === 'boolean' ? req.body.present : !!req.body.est_present;

        if (!id_session || !id_apprenant || !date_presence) {
            return res.status(400).json({ message: 'Champs requis manquants: id_session, id_apprenant, date_presence.' });
        }

        try {
            const newPresence = await Presence.create({ id_session, id_apprenant, date_presence, present });
            const enriched = await enrichPresence(newPresence);
            res.status(201).json({ message: 'Presence creee avec succes.', presence: enriched });
        } catch (err) {
            console.error('Erreur lors de la creation de la presence :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Une presence existe deja pour cette session, cet apprenant et cette date.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la creation de la presence.' });
        }
    }

    /** Met à jour une présence existante (admin uniquement). */
    static async updatePresence(req, res) {
        const { id } = req.params;
        const existing = await Presence.findByPk(id);

        if (!existing) {
            return res.status(404).json({ message: 'Presence non trouvee.' });
        }

        const resolved = await resolvePresenceRefs(req.body);
        const id_session = resolved.id_session || existing.id_session;
        const id_apprenant = resolved.id_apprenant || existing.id_apprenant;
        const date_presence = req.body.date_presence || existing.date_presence;

        let present = existing.present;
        if (typeof req.body.present === 'boolean') {
            present = req.body.present;
        } else if (typeof req.body.est_present !== 'undefined') {
            present = !!req.body.est_present;
        }

        try {
            await Presence.update({ id_session, id_apprenant, date_presence, present }, {
                where: { id_presence: id }
            });

            res.status(200).json({ message: 'Presence mise a jour avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la mise a jour de la presence :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Une presence existe deja pour cette session, cet apprenant et cette date.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour de la presence.' });
        }
    }

    /** Supprime une présence (admin uniquement). */
    static async deletePresence(req, res) {
        const { id } = req.params;
        try {
            const deletedRows = await Presence.destroy({
                where: { id_presence: id }
            });

            if (deletedRows === 0) {
                return res.status(404).json({ message: 'Presence non trouvee.' });
            }
            res.status(200).json({ message: 'Presence supprimee avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la suppression de la presence :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de la presence.' });
        }
    }
}

module.exports = PresenceController;
