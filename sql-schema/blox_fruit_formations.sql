-- Création de la base de données
-- Schéma "référence" du projet.
-- Ce script :
-- 1) crée la base si besoin
-- 2) crée les tables principales
-- 3) pose des clés étrangères pour assurer la cohérence des données
CREATE DATABASE IF NOT EXISTS blox_fruit_formations
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE blox_fruit_formations;

-- Table des comptes (authentification)
-- Rôle par défaut à la création: 'users'
CREATE TABLE IF NOT EXISTS users (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- mot de passe haché (bcrypt)
    role ENUM('users', 'apprenant', 'formateur', 'admin') NOT NULL DEFAULT 'users',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table pour les apprenants (profil)
-- Les informations de connexion sont dans `users`
CREATE TABLE IF NOT EXISTS apprenants (
    id_apprenant INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL UNIQUE,
    nom VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
);

-- Table pour les formateurs (profil)
-- Les informations de connexion sont dans `users`
CREATE TABLE IF NOT EXISTS formateurs (
    id_formateur INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL UNIQUE,
    nom VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
);

-- Table pour les formations
CREATE TABLE IF NOT EXISTS formations (
    id_formation INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    description TEXT,
    duree VARCHAR(255)
);

-- Table pour les sessions
CREATE TABLE IF NOT EXISTS sessions (
    id_session INT AUTO_INCREMENT PRIMARY KEY,
    id_formation INT NOT NULL,
    id_formateur INT NOT NULL,
    date_debut DATETIME NOT NULL,
    date_fin DATETIME NOT NULL,
    FOREIGN KEY (id_formation) REFERENCES formations(id_formation) ON DELETE NO ACTION ON UPDATE CASCADE,
    FOREIGN KEY (id_formateur) REFERENCES formateurs(id_formateur) ON DELETE NO ACTION ON UPDATE CASCADE
);

-- Table pour les inscriptions des apprenants aux sessions
CREATE TABLE IF NOT EXISTS inscriptions (
    id_inscription INT AUTO_INCREMENT PRIMARY KEY,
    id_apprenant INT NOT NULL,
    id_formation INT NOT NULL,
    id_session INT NOT NULL,
    date_inscription DATETIME NOT NULL,
    FOREIGN KEY (id_apprenant) REFERENCES apprenants(id_apprenant) ON DELETE NO ACTION ON UPDATE CASCADE,
    FOREIGN KEY (id_formation) REFERENCES formations(id_formation) ON DELETE NO ACTION ON UPDATE CASCADE,
    FOREIGN KEY (id_session) REFERENCES sessions(id_session) ON DELETE NO ACTION ON UPDATE CASCADE
);

-- Table pour le suivi des présences aux sessions
CREATE TABLE IF NOT EXISTS presences (
    id_presence INT AUTO_INCREMENT PRIMARY KEY,
    id_session INT NOT NULL,
    id_apprenant INT NOT NULL,
    date_presence DATETIME NOT NULL,
    present BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_session) REFERENCES sessions(id_session) ON DELETE NO ACTION ON UPDATE CASCADE,
    FOREIGN KEY (id_apprenant) REFERENCES apprenants(id_apprenant) ON DELETE NO ACTION ON UPDATE CASCADE
);

-- Table pour les avis des apprenants sur les formations
CREATE TABLE IF NOT EXISTS avis (
    id_avis INT AUTO_INCREMENT PRIMARY KEY,
    id_formation INT NOT NULL,
    id_apprenant INT NOT NULL,
    note INT NOT NULL,
    commentaire TEXT,
    FOREIGN KEY (id_formation) REFERENCES formations(id_formation) ON DELETE NO ACTION ON UPDATE CASCADE,
    FOREIGN KEY (id_apprenant) REFERENCES apprenants(id_apprenant) ON DELETE NO ACTION ON UPDATE CASCADE
);


