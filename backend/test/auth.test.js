/**
 * Tests d'intégration : Auth API.
 *
 * Outil : supertest (app Express en mémoire).
 *
 * Scénarios :
 * - inscription OK
 * - connexion OK
 * - connexion KO (mauvais mot de passe)
 * - connexion KO (email inexistant)
 */

const request = require('supertest');
const assert = require('assert');
const { app, sequelize, server } = require('../server');

describe('Auth API', () => {
    // Email unique pour éviter les collisions si on relance les tests.
    const email = `test-${Date.now()}@example.com`;
    const password = 'password123';

    after(async () => {
        // On ferme explicitement Sequelize et le serveur pour éviter de laisser le process "pendant".
        if (sequelize) {
            await sequelize.close();
        }
        if (server && server.listening) {
            await new Promise((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            });
        }
    });

    it('should register a new user', (done) => {
        request(app)
            .post('/api/register')
            .send({
                email,
                password
            })
            .expect(201)
            .end((err, res) => {
                if (err) return done(err);
                assert.ok(res.body.message.toLowerCase().includes('compte utilisateur'));
                done();
            });
    });

    it('should login an existing user', (done) => {
        request(app)
            .post('/api/login')
            .send({
                email,
                mot_de_passe: password
            })
            .expect(200)
            .end((err, res) => {
                if (err) return done(err);
                assert.ok(res.body.message.toLowerCase().includes('connexion'));
                assert.ok(res.body.token);
                done();
            });
    });

    it('should not login with incorrect password', (done) => {
        request(app)
            .post('/api/login')
            .send({
                email,
                mot_de_passe: 'wrongpassword'
            })
            .expect(401)
            .end((err, res) => {
                if (err) return done(err);
                assert.strictEqual(res.body.message, 'Email ou mot de passe incorrect.');
                done();
            });
    });

    it('should not login with non-existent email', (done) => {
        request(app)
            .post('/api/login')
            .send({
                email: 'nonexistent@example.com',
                mot_de_passe: password
            })
            .expect(401)
            .end((err, res) => {
                if (err) return done(err);
                assert.strictEqual(res.body.message, 'Email ou mot de passe incorrect.');
                done();
            });
    });
});
