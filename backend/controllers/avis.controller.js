/**
 * Contrôleur "avis".
 *
 * Un avis est lié à :
 * - une formation (`id_formation`)
 * - un apprenant (`id_apprenant`)
 * et contient une `note` (1..5) et un `commentaire`.
 *
 * Les routes associées sont dans `backend/routes/avis.routes.js`.
 */

const Avis = require('../models/avis.model');
const Formation = require('../models/formation.model');
const Apprenant = require('../models/apprenant.model');

class AvisController {
    /** Liste tous les avis (admin/formateur). */
    static async getAllAvis(req, res) {
        try {
            const avis = await Avis.findAll({
                include: [{ model: Formation, as: 'formation' }, { model: Apprenant, as: 'apprenant' }],
                order: [['id_avis', 'DESC']],
            });
            res.status(200).json(avis);
        } catch (err) {
            console.error('Erreur lors de la récupération des avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la récupération des avis.' });
        }
    }

    /** Liste les avis de l'utilisateur courant (apprenant). */
    static async getMyAvis(req, res) {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'Accès refusé. Utilisateur non identifié.' });
        }

        try {
            const apprenant = await Apprenant.findOne({ where: { id_user: userId } });
            if (!apprenant) {
                // Pas de profil apprenant => pas de notes personnelles (on renvoie un tableau vide).
                return res.status(200).json([]);
            }

            const avis = await Avis.findAll({
                where: { id_apprenant: apprenant.id_apprenant },
                include: [{ model: Formation, as: 'formation' }],
                order: [['id_avis', 'DESC']],
            });

            res.status(200).json(avis);
        } catch (err) {
            console.error('Erreur lors de la récupération de mes avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la récupération de vos avis.' });
        }
    }

    /** Récupère un avis par ID (admin/formateur). */
    static async getAvisById(req, res) {
        const { id } = req.params;
        try {
            const avis = await Avis.findByPk(id, {
                include: [{ model: Formation, as: 'formation' }, { model: Apprenant, as: 'apprenant' }]
            });
            if (!avis) {
                return res.status(404).json({ message: 'Avis non trouvé.' });
            }
            res.status(200).json(avis);
        } catch (err) {
            console.error('Erreur lors de la récupération de l\'avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la récupération de l\'avis.' });
        }
    }

    /** Crée un avis (admin). */
    static async createAvis(req, res) {
        const { id_formation, id_apprenant, note, commentaire } = req.body;
        try {
            const newAvis = await Avis.create({ id_formation, id_apprenant, note, commentaire });
            res.status(201).json({ message: 'Avis créé avec succès.', avis: newAvis });
        } catch (err) {
            console.error('Erreur lors de la création de l\'avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la création de l\'avis.' });
        }
    }

    /** Crée un avis pour l'utilisateur courant (apprenant). */
    static async createMyAvis(req, res) {
        const userId = req.user?.id;
        const { id_formation, note, commentaire, nom, prenom } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Accès refusé. Utilisateur non identifié.' });
        }

        if (!id_formation || note === undefined || note === null) {
            return res.status(400).json({ message: 'Champs requis manquants: id_formation, note.' });
        }

        const parsedFormationId = parseInt(id_formation);
        const parsedNote = parseInt(note);

        if (!Number.isFinite(parsedFormationId)) {
            return res.status(400).json({ message: 'id_formation invalide.' });
        }

        if (!Number.isFinite(parsedNote) || parsedNote < 1 || parsedNote > 5) {
            return res.status(400).json({ message: 'La note doit être comprise entre 1 et 5.' });
        }

        try {
            let apprenant = await Apprenant.findOne({ where: { id_user: userId } });
            if (!apprenant) {
                const safeNom = (nom || '').trim();
                const safePrenom = (prenom || '').trim();
                if (!safeNom || !safePrenom) {
                    return res.status(400).json({
                        message: 'Profil apprenant manquant. Indiquez votre nom et votre prénom pour laisser une note (ou inscrivez-vous à une session).',
                        needsProfile: true,
                    });
                }
                apprenant = await Apprenant.create({ id_user: userId, nom: safeNom, prenom: safePrenom });
            }

            const newAvis = await Avis.create({
                id_formation: parsedFormationId,
                id_apprenant: apprenant.id_apprenant,
                note: parsedNote,
                commentaire: commentaire || null,
            });

            res.status(201).json({ message: 'Note envoyée avec succès.', avis: newAvis });
        } catch (err) {
            console.error("Erreur lors de la création de l'avis :", err);
            res.status(500).json({ message: 'Erreur serveur lors de la création de votre note.' });
        }
    }

    /** Met à jour un avis (admin). */
    static async updateAvis(req, res) {
        const { id } = req.params;
        const { id_formation, id_apprenant, note, commentaire } = req.body;
        try {
            const [updatedRows] = await Avis.update({ id_formation, id_apprenant, note, commentaire }, {
                where: { id_avis: id }
            });

            if (updatedRows === 0) {
                return res.status(404).json({ message: 'Avis non trouvé.' });
            }
            res.status(200).json({ message: 'Avis mis à jour avec succès.' });
        } catch (err) {
            console.error('Erreur lors de la mise à jour de l\'avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la mise à jour de l\'avis.' });
        }
    }

    /** Supprime un avis (admin). */
    static async deleteAvis(req, res) {
        const { id } = req.params;
        try {
            const deletedRows = await Avis.destroy({
                where: { id_avis: id }
            });

            if (deletedRows === 0) {
                return res.status(404).json({ message: 'Avis non trouvé.' });
            }
            res.status(200).json({ message: 'Avis supprimé avec succès.' });
        } catch (err) {
            console.error('Erreur lors de la suppression de l\'avis :', err);
            res.status(500).json({ message: 'Erreur serveur lors de la suppression de l\'avis.' });
        }
    }
}

module.exports = AvisController;
