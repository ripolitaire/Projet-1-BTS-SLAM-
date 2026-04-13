/**
 * Middlewares d'authentification et d'autorisation.
 *
 * - `verifyToken` : valide le JWT et expose `req.user`.
 * - `authorizeRole` : contrôle l'accès en fonction d'une liste de rôles autorisés.
 */

const jwt = require('jsonwebtoken');

/**
 * Lit un cookie par nom depuis l'en-tête `Cookie`.
 *
 * @param {import('express').Request} req
 * @param {string} name
 * @returns {string|undefined}
 */
function getCookie(req, name) {
    const header = req.headers?.cookie;
    if (!header) return undefined;
    const parts = header.split(';').map((p) => p.trim());
    for (const part of parts) {
        if (!part) continue;
        const eqIndex = part.indexOf('=');
        if (eqIndex === -1) continue;
        const key = part.slice(0, eqIndex);
        if (key !== name) continue;
        return decodeURIComponent(part.slice(eqIndex + 1));
    }
    return undefined;
}

class AuthMiddleware {
    /**
     * Middleware Express : vérifie la présence et la validité d'un JWT.
     *
     * Sources acceptées :
     * - En-tête HTTP `Authorization: Bearer <token>`
     * - Cookie `auth_token=<token>`
     *
     * En cas de succès, le payload décodé est placé dans `req.user`.
     */
    static verifyToken(req, res, next) {
        const authHeader = req.header('Authorization') || req.header('authorization');

        const cookieToken = getCookie(req, 'auth_token');
        if (!authHeader && !cookieToken) {
            return res.status(401).json({ message: 'Acces refuse. Aucun token fourni.' });
        }

        try {
            let tokenString = authHeader || cookieToken;
            if (tokenString && tokenString.startsWith('Bearer ')) {
                tokenString = tokenString.split(' ')[1];
            }

            if (!tokenString) {
                return res.status(401).json({ message: 'Acces refuse. Format du token invalide.' });
            }

            const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);
            req.user = decoded;
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Token invalide ou expire.' });
        }
    }

    /**
     * Factory de middleware : autorise uniquement certains rôles.
     *
     * Exemple :
     * `router.post('/...', AuthMiddleware.verifyToken, AuthMiddleware.authorizeRole(['admin']))`
     *
     * @param {string[]} roles - Liste blanche des rôles autorisés.
     * @returns {import('express').RequestHandler}
     */
    static authorizeRole(roles) {
        return (req, res, next) => {
            if (!req.user || !req.user.role) {
                return res.status(403).json({ message: 'Acces refuse. Role utilisateur non defini.' });
            }

            if (!roles.includes(req.user.role)) {
                return res.status(403).json({ message: 'Acces refuse. Permissions insuffisantes.' });
            }

            next();
        };
    }
}

module.exports = AuthMiddleware;
