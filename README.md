# Projet BTS SIO SLAM â€“ Bloc 2 : Gestion de Formations "Blox Fruit"

## Introduction / Contexte

Ce projet consiste en la création d'une application web (client léger) pour un organisme de formation fictif, adapté à l'univers de "Blox Fruit". L'objectif est de gérer les formations, les formateurs (staff), les apprenants (recrues), les sessions d'entraînement, les inscriptions et les présences, ainsi que les avis des apprenants, le tout dans un contexte de gestion du personnel et des entraînements pour les joueurs de Blox Fruit.

L'application web permettra au personnel administratif (Game Masters) de gérer l'ensemble du système.

## Objectifs du projet

### Fonctionnels
*   **Gestion des entités "Blox Fruit"**: Créer, modifier et supprimer des formations (ex: Entraînement Haki), des formateurs (ex: Capitaines du Nouveau Monde), des apprenants (ex: Nouvelles Recrues), et des sessions d'entraînement.
*   **Gestion des inscriptions et présences**: Permettre aux Game Masters d'inscrire les recrues aux sessions et de suivre leur présence.
*   **Consultation des avis**: Visualiser les retours et évaluations des recrues sur les entraînements et les formateurs.
*   **Authentification**: Système de connexion avec rôles (admin / Formateur…. ).
### Techniques
*   **Architecture MVC**: Implémentation d'une architecture Model-View-Controller pour le backend (Node.js/Express) et le frontend (JavaScript) de l'application web.
*   **API RESTful**: Développement d'une API robuste avec Node.js et Express pour servir les données.
*   **Base de données relationnelle**: Utilisation de MySQL pour stocker toutes les données, avec un schéma bien défini et des relations entre les tables.
*   **Tests**: Mise en place de tests unitaires pour l'API (Mocha, Supertest) et tests d'intégration (Postman).

## Analyse et conception

### Modèle Conceptuel de Données (MCD) / Modèle Logique de Données (MLD)

Le schéma de base de données SQL pour phpMyAdmin (XAMPP), adapté à l'univers "Blox Fruit", est disponible dans le fichier `sql-schema/blox_fruit_formations.sql`. Il inclut les relations entre les tables.

### Architecture MVC

*   **Backend (Node.js + Express)**:
    *   **Modèles**: Gèrent l'interaction avec la base de données MySQL. Définissent la structure des données (Staff, Formation, Apprenant, Session, Inscription, Présence, Avis).
    *   **Vues**: Non directement utilisées par l'API RESTful. L'API renvoie des données JSON.
    *   **Contrôleurs**: Traitent les requêtes HTTP, interagissent avec les modèles pour récupérer/modifier les données, et renvoient les réponses JSON.
*   **Frontend (Bootstrap, CSS, JavaScript)**:
    *   **Modèles**: Représentent les données côté client, souvent des objets JavaScript qui interagissent avec l'API backend.
    *   **Vues**: Composants HTML/CSS (Bootstrap) qui affichent les données et l'interface utilisateur.
    *   **Contrôleurs**: Gèrent les événements utilisateur, appellent l'API backend et mettent à jour les vues.

## Technologies utilisées

### Web (Projet 1)
*   **Backend**:
    *   **Node.js**: Environnement d'exécution JavaScript côté serveur.
    *   **Express**: Framework web minimaliste et flexible pour Node.js, utilisé pour construire l'API RESTful.
    *   **MySQL**: Système de gestion de base de données relationnelle.
*   **Frontend**:
    *   **HTML5**: Structure des pages web.
    *   **CSS3**: Stylisation des pages.
    *   **Bootstrap**: Framework CSS pour un design réactif et des composants UI prédéfinis.
    *   **JavaScript**: Langage de programmation pour l'interactivité côté client.
    *   **Fetch API / Axios**: Pour les appels HTTP à l'API backend.

### Outils de Test
*   **Mocha**: Framework de test JavaScript.
*   **Supertest**: Bibliothèque pour tester les requêtes HTTP.
*   **Postman**: Outil pour tester manuellement les endpoints de l'API RESTful.

## Fonctionnalités principales

*   **Authentification**: Connexion avec gestion des rôles (Admin/Game Master, Formateur/Capitaine).
*   **CRUD Formations**: Création, Lecture, Mise à jour, Suppression des types d'entraînements (ex: Haki, Fruits du Démon).
*   **CRUD Formateurs**: Gestion du personnel (Capitaines, Commandants) qui dispensent les entraînements.
*   **CRUD Apprenants**: Gestion des recrues (joueurs) qui suivent les entraînements.
*   **CRUD Sessions**: Planification et gestion des instances spécifiques d'entraînements.
*   **Gestion des inscriptions**: Enregistrement des recrues aux sessions d'entraînement.
*   **Suivi des présences**: Marquage de la présence des recrues aux sessions.
*   **Consultation des avis**: Affichage des notes et commentaires laissés par les recrues.

## Exemples / Maquettes

(Cette section sera complétée avec des extraits de code et/ou des captures d'écran une fois le développement commencé.)

## Instructions pour démarrer le projet

1.  **Assurez-vous d'avoir Node.js et MySQL installés.**
2.  **Créez la base de données `blox_fruit_formations`** et exécutez le script SQL fourni dans `sql-schema/blox_fruit_formations.sql` dans votre client MySQL (par exemple, phpMyAdmin).
3.  **Creez un utilisateur admin** dans la table `users` (mot de passe hache).
    ```sql
    INSERT INTO staff (nom, prenom, email, mot_de_passe, role) VALUES
    ('Admin', 'Principal', 'admin@example.com', 'azertyazerty', 'admin');
    ```
    Vous pouvez également créer un compte apprenant via le formulaire d'inscription sur `http://localhost:3000/register.html`.
4.  **Configurez les variables d'environnement** : Créez un fichier `.env` dans le répertoire `backend` avec les informations de connexion à votre base de données et une clé secrète JWT.
    ```
    PORT=3000
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=blox_fruit_formations
    JWT_SECRET=votre_cle_secrete_jwt
    ```
5.  **Installez les dépendances du backend** :
    ```bash
    cd backend
    npm install
    ```
6.  **Démarrez le serveur backend** (qui sert également le frontend) :
    ```bash
    cd backend
    npm start
    ```
7.  **Ouvrez l'application** en naviguant vers `http://localhost:3000` dans votre navigateur web.

## Instructions pour les tests API avec Postman et Mocha/Supertest

### Tests d'intégration avec Postman
Pour tester l'API backend, vous pouvez utiliser Postman (ou un outil similaire) en suivant ces étapes :

1.  **Assurez-vous que le serveur backend est démarré** (étape 6 ci-dessus).
2.  **Tester l'endpoint de connexion (`/api/login`)** :
    *   Ouvrez Postman.
    *   Créez une nouvelle requête `POST`.
    *   URL: `http://localhost:3000/api/login`
    *   Dans l'onglet `Body`, sélectionnez `raw` et `JSON`.
    *   Entrez le JSON suivant (avec l'email et le mot de passe de l'utilisateur admin créé) :
        ```json
        {
            "email": "admin@example.com",
            "mot_de_passe": "azertyazerty"
        }
        ```
    *   Envoyez la requête. Vous devriez recevoir un `token` JWT et les informations de l'utilisateur. Copiez ce `token`.

3.  **Tester les endpoints protégés (ex: `/api/formations`)** :
    *   Créez une nouvelle requête (ex: `GET` pour `/api/formations`).
    *   URL: `http://localhost:3000/api/formations`
    *   Dans l'onglet `Headers`, ajoutez une clé `Authorization` avec la valeur `Bearer VOTRE_TOKEN_JWT` (remplacez `VOTRE_TOKEN_JWT` par le token copié à l'étape précédente).
    *   Envoyez la requête. Vous devriez recevoir la liste des formations (ou un tableau vide si aucune n'a été ajoutée).

4.  **Tester les opérations CRUD (POST, PUT, DELETE)** :
    *   Pour `POST /api/formations` (créer une formation) :
        *   Méthode: `POST`
        *   URL: `http://localhost:3000/api/formations`
        *   Headers: `Authorization: Bearer VOTRE_TOKEN_JWT`, `Content-Type: application/json`
        *   Body (raw, JSON):
            ```json
            {
                "nom_formation": "Haki de l'Armement",
                "description": "Entraînement intensif pour maîtriser le Haki de l'Armement.",
                "duree_heures": 20,
                "niveau_requis": "Intermédiaire"
            }
            ```
    *   Pour `PUT /api/formations/:id` (modifier une formation) :
        *   Méthode: `PUT`
        *   URL: `http://localhost:3000/api/formations/1` (remplacez `1` par l'ID d'une formation existante)
        *   Headers: `Authorization: Bearer VOTRE_TOKEN_JWT`, `Content-Type: application/json`
        *   Body (raw, JSON):
            ```json
            {
                "nom_formation": "Haki de l'Armement Avancé",
                "description": "Perfectionnement du Haki de l'Armement.",
                "duree_heures": 30,
                "niveau_requis": "Avancé"
            }
            ```
    *   Pour `DELETE /api/formations/:id` (supprimer une formation) :
        *   Méthode: `DELETE`
        *   URL: `http://localhost:3000/api/formations/1` (remplacez `1` par l'ID d'une formation existante)
        *   Headers: `Authorization: Bearer VOTRE_TOKEN_JWT`

Répétez ces étapes pour les autres endpoints (`/api/formateurs`, `/api/apprenants`, `/api/sessions`, `/api/inscriptions`, `/api/presences`, `/api/avis`) en adaptant les corps de requête JSON et les rôles d'autorisation si nécessaire.

### Tests unitaires avec Mocha et Supertest
1.  **Assurez-vous que le serveur backend est démarré** (étape 6 ci-dessus).
2.  **Exécutez les tests** :
    ```bash
    npm test
    ```
    Les résultats des tests s'afficheront dans le terminal.

