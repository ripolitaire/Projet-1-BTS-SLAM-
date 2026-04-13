/**
 * Script utilitaire : création d'un compte administrateur en base.
 *
 * Fonctionnement :
 * - Se connecte à MySQL via `mysql2/promise` en utilisant les variables de `.env`.
 * - Insère un utilisateur avec le rôle `admin` dans la table `users`.
 * - Affiche les identifiants dans la console.
 *
 * Attention :
 * - Le mot de passe est codé en dur ici (à modifier avant usage réel).
 * - À exécuter uniquement en environnement de développement.
 */

require('dotenv').config({ path: '../.env' });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function creerAdmin() {
    try {
        // Connexion à la base MySQL (valeurs par défaut si non définies dans .env).
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'blox_fruit_formations',
        });

        // Identifiants du compte admin à créer.
        const motDePasseClair = 'azertyazerty';
        const motDePasseHash = await bcrypt.hash(motDePasseClair, 10);

        // Insertion parametrée pour éviter les injections SQL.
        const [result] = await connection.execute(
            `INSERT INTO users (email, password, role)
             VALUES (?, ?, ?)`,
            ['admin@example.com', motDePasseHash, 'admin']
        );

        console.log('Admin cree avec succes !');
        console.log(' Email    : admin@example.com');
        console.log(' Password : azertyazerty');
        console.log(' ID       :', result.insertId);

        await connection.end();
    } catch (error) {
        // Gestion simple du cas "email déjà présent".
        if (error.code === 'ER_DUP_ENTRY') {
            console.error("Cet email existe deja dans la base de donnees");
        } else {
            console.error('Erreur complete:', error.message);
        }
        process.exit(1);
    }
}

creerAdmin();
