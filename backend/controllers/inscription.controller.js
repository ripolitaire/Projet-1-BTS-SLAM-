/**
 * Contrôleur "inscriptions".
 *
 * Une inscription relie :
 * - un apprenant (`id_apprenant`)
 * - une session (`id_session`)
 * - une formation (`id_formation`)
 *
 * Les routes associées sont dans `backend/routes/inscription.routes.js`.
 *
 * Particularité :
 * - Endpoint "self-service" : `/inscriptions/me`
 *   Un utilisateur `users` peut s'inscrire à une session ; s'il n'a pas encore de profil apprenant,
 *   on le crée, puis on peut faire évoluer son rôle de `users` vers `apprenant`.
 */

const Inscription = require('../models/inscription.model');
const Apprenant = require('../models/apprenant.model');
const Formation = require('../models/formation.model');
const Session = require('../models/session.model');
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

/**
 * Normalise l'inscription renvoyée au frontend.
 *
 * @param {import('sequelize').Model|object} inscription
 * @returns {object}
 */
function toFrontInscription(inscription) {
    const plain = inscription.toJSON ? inscription.toJSON() : inscription;
    return {
        ...plain,
        statut: plain.statut || 'en attente'
    };
}

/**
 * Détermine l'ID de formation à utiliser :
 * - si `idFormation` est fourni, on le prend,
 * - sinon, on déduit la formation depuis la session.
 *
 * @param {number|undefined|null} idSession
 * @param {number|undefined|null} idFormation
 * @returns {Promise<number|null>}
 */
async function resolveFormationId(idSession, idFormation) {
    if (idFormation) {
        return idFormation;
    }

    if (!idSession) {
        return null;
    }

    const session = await Session.findByPk(idSession);
    return session ? session.id_formation : null;
}

/**
 * Construit le cookie `auth_token` (1h) pour refléter un éventuel changement de rôle.
 *
 * @param {string} token
 * @returns {string}
 */
function buildAuthCookie(token) {
    return `auth_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=3600`;
}

class InscriptionController {
    /** Liste toutes les inscriptions (admin/formateur). */
    static async getAllInscriptions(req, res) {
        try {
            const inscriptions = await Inscription.findAll({
                include: [{ model: Apprenant, as: 'apprenant' }, { model: Formation, as: 'formation' }, { model: Session, as: 'session' }]
            });
            res.status(200).json(inscriptions.map(toFrontInscription));
        } catch (err) {
            console.error('Erreur lors de la recuperation des inscriptions :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des inscriptions.' });
        }
    }

    /** Récupère une inscription par ID (admin/formateur). */
    static async getInscriptionById(req, res) {
        const { id } = req.params;
        try {
            const inscription = await Inscription.findByPk(id, {
                include: [{ model: Apprenant, as: 'apprenant' }, { model: Formation, as: 'formation' }, { model: Session, as: 'session' }]
            });
            if (!inscription) {
                return res.status(404).json({ message: 'Inscription non trouvee.' });
            }
            res.status(200).json(toFrontInscription(inscription));
        } catch (err) {
            console.error('Erreur lors de la recuperation de l inscription :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation de l inscription.' });
        }
    }

    /** Crée une inscription (admin). */
    static async createInscription(req, res) {
        const id_apprenant = req.body.id_apprenant;
        const id_session = req.body.id_session;
        const id_formation = await resolveFormationId(id_session, req.body.id_formation);
        const date_inscription = req.body.date_inscription || new Date();

        if (!id_apprenant || !id_session || !id_formation) {
            return res.status(400).json({ message: 'Champs requis manquants: id_apprenant, id_session, id_formation.' });
        }

        try {
            const newInscription = await Inscription.create({ id_apprenant, id_formation, id_session, date_inscription });
            res.status(201).json({ message: 'Inscription creee avec succes.', inscription: toFrontInscription(newInscription) });
        } catch (err) {
            console.error('Erreur lors de la creation de l inscription :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Cet apprenant est deja inscrit a cette session.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la creation de l inscription.' });
        }
    }

    /**
     * Inscription self-service (utilisateur connecté).
     *
     * - Utilise `req.user` (injecté par `AuthMiddleware.verifyToken`).
     * - Crée un profil apprenant si nécessaire.
     * - Empêche les doublons d'inscription sur la même session.
     * - Si l'utilisateur était encore `users`, met à jour son rôle en `apprenant`
     *   et renvoie un nouveau JWT (cookie + JSON).
     */
    static async createSelfInscription(req, res) {
        const userId = req.user?.id;
        const userEmail = req.user?.email;
        const userRole = req.user?.role;
        const id_session = req.body.id_session;
        const id_formation = await resolveFormationId(id_session, req.body.id_formation);
        const date_inscription = req.body.date_inscription || new Date();
        const nom = req.body.nom;
        const prenom = req.body.prenom;

        if (!userId) {
            return res.status(401).json({ message: 'Accès refusé. Utilisateur non identifié.' });
        }

        if (!id_session || !id_formation) {
            return res.status(400).json({ message: 'Champs requis manquants: id_session, id_formation.' });
        }

        try {
            const session = await Session.findByPk(id_session);
            if (!session) {
                return res.status(404).json({ message: 'Session introuvable.' });
            }

            let apprenant = await Apprenant.findOne({ where: { id_user: userId } });
            if (!apprenant) {
                if (!nom || !prenom) {
                    return res.status(400).json({ message: 'Veuillez fournir votre nom et votre prénom pour créer votre profil apprenant.' });
                }
                apprenant = await Apprenant.create({ id_user: userId, nom, prenom });
            }

            const already = await Inscription.findOne({
                where: { id_apprenant: apprenant.id_apprenant, id_session }
            });
            if (already) {
                return res.status(409).json({ message: 'Vous êtes déjà inscrit à cette session.' });
            }

            const newInscription = await Inscription.create({
                id_apprenant: apprenant.id_apprenant,
                id_formation,
                id_session,
                date_inscription,
            });

            let nextRole = userRole;
            let newToken;
            if (userRole === 'users') {
                await User.update({ role: 'apprenant' }, { where: { id_user: userId } });
                nextRole = 'apprenant';
                newToken = jwt.sign(
                    { id: userId, role: nextRole, email: userEmail },
                    process.env.JWT_SECRET,
                    { expiresIn: '1h' }
                );
                res.setHeader('Set-Cookie', buildAuthCookie(newToken));
            }

            res.status(201).json({
                message: 'Inscription créée avec succès.',
                inscription: toFrontInscription(newInscription),
                apprenant: {
                    id_apprenant: apprenant.id_apprenant,
                    nom: apprenant.nom,
                    prenom: apprenant.prenom,
                },
                role: nextRole,
                token: newToken,
            });
        } catch (err) {
            console.error('Erreur lors de la création de l inscription (self) :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la création de l inscription.' });
        }
    }

    /** Met à jour une inscription (admin). */
    static async updateInscription(req, res) {
        const { id } = req.params;
        const existing = await Inscription.findByPk(id);

        if (!existing) {
            return res.status(404).json({ message: 'Inscription non trouvee.' });
        }

        const id_apprenant = req.body.id_apprenant || existing.id_apprenant;
        const id_session = req.body.id_session || existing.id_session;
        const id_formation = await resolveFormationId(id_session, req.body.id_formation || existing.id_formation);
        const date_inscription = req.body.date_inscription || existing.date_inscription;

        try {
            await Inscription.update({ id_apprenant, id_formation, id_session, date_inscription }, {
                where: { id_inscription: id }
            });
            res.status(200).json({ message: 'Inscription mise a jour avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la mise a jour de l inscription :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Cet apprenant est deja inscrit a cette session.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour de l inscription.' });
        }
    }

    /** Supprime une inscription (admin). */
    static async deleteInscription(req, res) {
        const { id } = req.params;
        try {
            const deletedRows = await Inscription.destroy({
                where: { id_inscription: id }
            });

            if (deletedRows === 0) {
                return res.status(404).json({ message: 'Inscription non trouvee.' });
            }
            res.status(200).json({ message: 'Inscription supprimee avec succes.' });
        } catch (err) {
            console.error('Erreur lors de la suppression de l inscription :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de l inscription.' });
        }
    }
}

module.exports = InscriptionController;
