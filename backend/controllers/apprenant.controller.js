/**
 * Contrôleur "apprenants".
 *
 * Un apprenant est un profil lié à un compte `users` (voir `id_user`).
 * Les routes associées sont dans `backend/routes/apprenant.routes.js`.
 *
 * Particularités de ce projet :
 * - Le frontend peut manipuler un champ `pseudo` (nom complet).
 * - On accepte plusieurs formes d'entrée (nom/prénom séparés OU pseudo).
 * - La plupart des réponses API sont "enrichies" avec l'email/rôle du compte lié.
 */

const Apprenant = require('../models/apprenant.model');
const User = require('../models/user.model');
const sequelize = require('../db');
const bcrypt = require('bcryptjs');

/**
 * Construit un "pseudo" lisible à partir de `nom` et `prenom`.
 *
 * @param {string|undefined} nom
 * @param {string|undefined} prenom
 * @returns {string}
 */
function buildPseudo(nom, prenom) {
    return [nom, prenom].filter(Boolean).join(' ').trim();
}

/**
 * Découpe un pseudo (ex: "Nom Prenom") en `{ nom, prenom }`.
 *
 * Règle simple :
 * - le 1er mot devient `nom`
 * - le reste devient `prenom` (ou "N/A" si absent)
 *
 * @param {string|undefined|null} pseudo
 * @returns {{nom: string|undefined, prenom: string|undefined}}
 */
function splitPseudo(pseudo) {
    if (!pseudo) {
        return { nom: undefined, prenom: undefined };
    }

    const trimmedPseudo = pseudo.trim();
    if (!trimmedPseudo) {
        return { nom: undefined, prenom: undefined };
    }

    const parts = trimmedPseudo.split(/\s+/);
    const nom = parts.shift();
    const prenom = parts.length > 0 ? parts.join(' ') : 'N/A';
    return { nom, prenom };
}

/**
 * Normalise/enrichit un apprenant pour le frontend.
 *
 * - Ajoute `email` et `role` depuis l'association User.
 * - Fournit des valeurs par défaut pour certains champs attendus côté UI.
 *
 * @param {import('sequelize').Model|object} apprenant
 * @returns {object}
 */
function toFrontApprenant(apprenant) {
    const plain = apprenant.toJSON ? apprenant.toJSON() : apprenant;
    const user = plain.user || plain.User;
    return {
        ...plain,
        email: user?.email,
        role: user?.role,
        pseudo: plain.pseudo || buildPseudo(plain.nom, plain.prenom),
        // Champs optionnels côté UI.
        niveau_puissance: plain.niveau_puissance ?? 0,
        fruit_du_demon_possede: plain.fruit_du_demon_possede || ''
    };
}

class ApprenantController {
    /** Liste tous les apprenants (admin/formateur). */
    static async getAllApprenants(req, res) {
        try {
            const apprenants = await Apprenant.findAll({
                include: [{ model: User, as: 'user', attributes: ['id_user', 'email', 'role'] }]
            });
            res.status(200).json(apprenants.map(toFrontApprenant));
        } catch (err) {
            console.error('Erreur lors de la recuperation des apprenants :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des apprenants.' });
        }
    }

    /** Récupère un apprenant par ID (admin/formateur). */
    static async getApprenantById(req, res) {
        const { id } = req.params;
        try {
            const apprenant = await Apprenant.findByPk(id, {
                include: [{ model: User, as: 'user', attributes: ['id_user', 'email', 'role'] }]
            });
            if (!apprenant) {
                return res.status(404).json({ message: 'Apprenant non trouve.' });
            }
            res.status(200).json(toFrontApprenant(apprenant));
        } catch (err) {
            console.error('Erreur lors de la recuperation de l\'apprenant :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation de l\'apprenant.' });
        }
    }

    /**
     * Crée un apprenant + son compte utilisateur dans une transaction.
     *
     * Champs attendus :
     * - `email`
     * - `password` ou `mot_de_passe`
     * - `nom`/`prenom` OU `pseudo` (à défaut, on tente de déduire).
     */
    static async createApprenant(req, res) {
        const {
            nom: rawNom,
            prenom: rawPrenom,
            pseudo,
            email,
            password,
            mot_de_passe
        } = req.body;

        const inferredNames = splitPseudo(pseudo);
        const nom = rawNom || inferredNames.nom;
        const prenom = rawPrenom || inferredNames.prenom;
        const plainPassword = password || mot_de_passe;

        if (!nom || !prenom || !email || !plainPassword) {
            return res.status(400).json({ message: 'Veuillez fournir tous les champs obligatoires (nom, prenom, email, password).' });
        }

        const transaction = await sequelize.transaction();
        try {
            const existingUser = await User.findOne({ where: { email }, transaction });
            if (existingUser) {
                await transaction.rollback();
                return res.status(409).json({ message: 'Un utilisateur avec cet email existe deja.' });
            }

            const hashedPassword = await bcrypt.hash(plainPassword, 10);
            const user = await User.create({
                email,
                password: hashedPassword,
                role: 'apprenant',
            }, { transaction });

            const newApprenant = await Apprenant.create({
                id_user: user.id_user,
                nom,
                prenom,
            }, { transaction });

            await transaction.commit();

            const apprenantWithUser = {
                ...newApprenant.toJSON(),
                user: { id_user: user.id_user, email: user.email, role: user.role }
            };
            res.status(201).json({
                message: 'Apprenant cree avec succes.',
                apprenant: toFrontApprenant(apprenantWithUser)
            });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la creation de l\'apprenant :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Un utilisateur avec cet email existe deja.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la creation de l\'apprenant.' });
        }
    }

    /**
     * Met à jour un apprenant et éventuellement son compte (email/mot de passe).
     *
     * Tout se fait dans une transaction pour garder la cohérence entre tables.
     */
    static async updateApprenant(req, res) {
        const { id } = req.params;
        const {
            nom: rawNom,
            prenom: rawPrenom,
            pseudo,
            email,
            password,
            mot_de_passe
        } = req.body;
        const inferredNames = splitPseudo(pseudo);
        const nom = rawNom || inferredNames.nom;
        const prenom = rawPrenom || inferredNames.prenom;
        const plainPassword = password || mot_de_passe;
        const updatedApprenantData = { nom, prenom };

        const transaction = await sequelize.transaction();
        try {
            const apprenant = await Apprenant.findByPk(id, { transaction });
            if (!apprenant) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Apprenant non trouve.' });
            }

            await Apprenant.update(updatedApprenantData, {
                where: { id_apprenant: id },
                transaction
            });

            const userUpdates = {};
            if (email) {
                userUpdates.email = email;
            }
            if (plainPassword) {
                userUpdates.password = await bcrypt.hash(plainPassword, 10);
            }

            if (Object.keys(userUpdates).length > 0) {
                await User.update(userUpdates, {
                    where: { id_user: apprenant.id_user },
                    transaction
                });
            }

            await transaction.commit();
            res.status(200).json({ message: 'Apprenant mis a jour avec succes.' });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la mise a jour de l\'apprenant :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Un autre apprenant utilise deja cet email.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour de l\'apprenant.' });
        }
    }

    /**
     * Supprime un apprenant ET son compte associé.
     *
     * Attention : ceci détruit le compte `users` correspondant.
     */
    static async deleteApprenant(req, res) {
        const { id } = req.params;

        const transaction = await sequelize.transaction();
        try {
            const apprenant = await Apprenant.findByPk(id, { transaction });
            if (!apprenant) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Apprenant non trouve.' });
            }

            await Apprenant.destroy({ where: { id_apprenant: id }, transaction });
            await User.destroy({ where: { id_user: apprenant.id_user }, transaction });

            await transaction.commit();
            res.status(200).json({ message: 'Apprenant supprime avec succes.' });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la suppression de l\'apprenant :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de l\'apprenant.' });
        }
    }
}

module.exports = ApprenantController;
