/**
 * Script frontend global (chargé sur la plupart des pages).
 *
 * Rôle :
 * - Met en surbrillance le lien actif dans la navbar.
 * - Gère la déconnexion : appelle l'API, puis nettoie `localStorage` et redirige vers `/login`.
 *
 * Important :
 * - Les pages stockent souvent un JWT dans `localStorage` pour appeler l'API.
 * - En parallèle, le backend peut utiliser un cookie HttpOnly `auth_token` pour le rendu des vues EJS.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Petit effet d'ouverture "fluide" au chargement des pages.
    if (document.body) {
        document.body.classList.add('page-enter');
    }

    // Navbar: lien actif selon l'URL
    const currentPath = window.location.pathname || '/';
    document.querySelectorAll('.navbar .nav-link').forEach((link) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        if (href === currentPath) {
            document.querySelectorAll('.navbar .nav-link.active').forEach((a) => a.classList.remove('active'));
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    // Logout global: purge cookie + localStorage
    const logoutButton = document.getElementById('logoutButton');
    if (!logoutButton) return;

    logoutButton.addEventListener('click', async (event) => {
        event.preventDefault();
        try {
            // Demande au backend d'expirer le cookie (et éventuellement d'autres actions).
            await fetch('/api/logout', { method: 'POST' });
        } catch (_) {
            // ignore network errors
        }
        // Nettoyage du stockage local (utilisé par les scripts des vues).
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('apprenantId');
        window.location.href = '/login';
    });
});
