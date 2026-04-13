/**
 * Contrôleur "formateurs".
 *
 * Un formateur est un profil lié à un compte `users` (voir `id_user`).
 * Les routes associées sont dans `backend/routes/formateur.routes.js`.
 *
 * Les réponses sont enrichies avec l'email/rôle du compte via l'association Sequelize.
 */

const Formateur = require('../models/formateur.model');
const User = require('../models/user.model');
const sequelize = require('../db');
const bcrypt = require('bcryptjs');

/**
 * Normalise/enrichit un formateur pour le frontend.
 *
 * @param {import('sequelize').Model|object} formateur
 * @returns {object}
 */
function toFrontFormateur(formateur) {
    const plain = formateur.toJSON ? formateur.toJSON() : formateur;
    const user = plain.user || plain.User;
    return {
        ...plain,
        email: user?.email,
        role: user?.role,
        // Champs optionnels côté UI.
        fruit_du_demon: plain.fruit_du_demon || '',
        prime: plain.prime ?? 0
    };
}

class FormateurController {
    /** Liste tous les formateurs (admin/formateur). */
    static async getAllFormateurs(req, res) {
        try {
            const formateurs = await Formateur.findAll({
                include: [{ model: User, as: 'user', attributes: ['id_user', 'email', 'role'] }]
            });
            res.status(200).json(formateurs.map(toFrontFormateur));
        } catch (err) {
            console.error('Erreur lors de la recuperation des formateurs :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation des formateurs.' });
        }
    }

    /** Récupère un formateur par ID (admin/formateur). */
    static async getFormateurById(req, res) {
        const { id } = req.params;
        try {
            const formateur = await Formateur.findByPk(id, {
                include: [{ model: User, as: 'user', attributes: ['id_user', 'email', 'role'] }]
            });

            if (!formateur) {
                return res.status(404).json({ message: 'Formateur non trouve.' });
            }

            res.status(200).json(toFrontFormateur(formateur));
        } catch (err) {
            console.error('Erreur lors de la recuperation du formateur :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la recuperation du formateur.' });
        }
    }

    /**
     * Crée un formateur + son compte utilisateur (transaction).
     *
     * Champs attendus :
     * - `nom`, `prenom`, `email`
     * - `password` ou `mot_de_passe`
     * - optionnel : `fruit_du_demon`, `prime`
     */
    static async createFormateur(req, res) {
        const { nom, prenom, email, password, mot_de_passe, fruit_du_demon, prime } = req.body;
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
                role: 'formateur',
            }, { transaction });

            const newFormateur = await Formateur.create({
                id_user: user.id_user,
                nom,
                prenom,
                fruit_du_demon,
                prime
            }, { transaction });

            await transaction.commit();

            const formateurWithUser = {
                ...newFormateur.toJSON(),
                user: { id_user: user.id_user, email: user.email, role: user.role }
            };
            res.status(201).json({ message: 'Formateur cree avec succes.', formateur: toFrontFormateur(formateurWithUser) });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la creation du formateur :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Un utilisateur avec cet email existe deja.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la creation du formateur.' });
        }
    }

    /**
     * Met à jour un formateur et éventuellement son compte (email/mot de passe).
     * Transaction pour la cohérence entre tables.
     */
    static async updateFormateur(req, res) {
        const { id } = req.params;
        const { nom, prenom, email, password, mot_de_passe, fruit_du_demon, prime } = req.body;
        const plainPassword = password || mot_de_passe;
        const updatedFormateurData = { nom, prenom, fruit_du_demon, prime };

        const transaction = await sequelize.transaction();
        try {
            const formateur = await Formateur.findByPk(id, { transaction });
            if (!formateur) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Formateur non trouve.' });
            }

            await Formateur.update(updatedFormateurData, {
                where: { id_formateur: id },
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
                    where: { id_user: formateur.id_user },
                    transaction
                });
            }

            await transaction.commit();
            res.status(200).json({ message: 'Formateur mis a jour avec succes.' });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la mise a jour du formateur :', err);
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ message: 'Un autre formateur utilise deja cet email.' });
            }
            res.status(500).json({ message: 'Erreur serveur lors de la mise a jour du formateur.' });
        }
    }

    /**
     * Supprime un formateur ET son compte associé.
     *
     * Si le formateur est référencé par une session, la suppression peut échouer
     * (contrainte de clé étrangère).
     */
    static async deleteFormateur(req, res) {
        const { id } = req.params;

        const transaction = await sequelize.transaction();
        try {
            const formateur = await Formateur.findByPk(id, { transaction });
            if (!formateur) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Formateur non trouve.' });
            }

            await Formateur.destroy({ where: { id_formateur: id }, transaction });
            await User.destroy({ where: { id_user: formateur.id_user }, transaction });

            await transaction.commit();
            res.status(200).json({ message: 'Formateur supprime avec succes.' });
        } catch (err) {
            try { await transaction.rollback(); } catch (_) {}
            console.error('Erreur lors de la suppression du formateur :', err);

            if (err.name === 'SequelizeForeignKeyConstraintError') {
                return res.status(409).json({
                    message: 'Suppression impossible: ce formateur est lie a une ou plusieurs sessions.'
                });
            }

            res.status(500).json({ message: 'Erreur serveur lors de la suppression du formateur.' });
        }
    }
}

module.exports = FormateurController;
