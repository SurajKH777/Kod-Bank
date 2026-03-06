import { renderHome } from './pages/home.js';
import { renderLogin } from './pages/login.js';
import { renderRegister } from './pages/register.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderTransfer } from './pages/transfer.js';
import { renderTransactions } from './pages/transactions.js';
import { renderQR } from './pages/qr.js';
import { renderVoice } from './pages/voiceAssistant.js';
import { renderAdmin } from './pages/admin.js';
import { apiFetch, setCurrentUser, getCurrentUser } from './auth.js';

const routes = {
    '/': renderHome,
    '/login': renderLogin,
    '/register': renderRegister,
    '/dashboard': requireAuth(renderDashboard),
    '/transfer': requireAuth(renderTransfer),
    '/transactions': requireAuth(renderTransactions),
    '/qr': requireAuth(renderQR),
    '/voice': requireAuth(renderVoice),
    '/admin': requireAuth(renderAdmin, true),
};

const PROTECTED_ROUTES = ['/dashboard', '/transfer', '/transactions', '/qr', '/voice', '/admin'];
const AUTH_ROUTES = ['/login', '/register'];

let navbar, pageContent;

// ─── Initialise router ───────────────────────────────────────────────────────
export async function initRouter() {
    navbar = document.getElementById('navbar');
    pageContent = document.getElementById('page-content');
    window.addEventListener('hashchange', handleRoute);
    await handleRoute();
}

// ─── Hash route handler ───────────────────────────────────────────────────────
async function handleRoute() {
    const hash = window.location.hash || '#/';
    const path = hash.slice(1) || '/';
    const handler = routes[path];

    if (!handler) {
        window.location.hash = '#/';
        return;
    }

    await handler();
}

// ─── Navigation helper ────────────────────────────────────────────────────────
export function navigate(path) {
    window.location.hash = '#' + path;
}

// ─── Update navbar ────────────────────────────────────────────────────────────
export function updateNavbar(user) {
    const navUsernameEl = document.getElementById('nav-username');
    const navBadgeEl = document.getElementById('nav-role-badge');

    if (user) {
        navbar.style.display = 'flex';
        navUsernameEl.textContent = `👤 ${user.username}`;
        navBadgeEl.textContent = user.role;
        navBadgeEl.className = `role-badge ${user.role.toLowerCase()}`;
    } else {
        navbar.style.display = 'none';
        navUsernameEl.textContent = '';
        navBadgeEl.textContent = '';
    }
}

// ─── RequireAuth HOC ─────────────────────────────────────────────────────────
function requireAuth(renderFn, adminOnly = false) {
    return async function () {
        // Try to get current user from memory or API
        let user = getCurrentUser();

        if (!user) {
            const { ok, data } = await apiFetch('/me');
            if (ok && data.user) {
                setCurrentUser(data.user);
                user = data.user;
                updateNavbar(user);
            } else {
                navigate('/login');
                return;
            }
        }

        if (adminOnly && user.role !== 'Admin') {
            navigate('/dashboard');
            return;
        }

        await renderFn(user);
    };
}

// ─── Render page helper ───────────────────────────────────────────────────────
export function renderPage(html) {
    pageContent.innerHTML = html;
}
