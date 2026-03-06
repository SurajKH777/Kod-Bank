import { initRouter } from './router.js';

// ─── Boot App ────────────────────────────────────────────────────────────────
async function boot() {
    const loadingScreen = document.getElementById('loading-screen');
    const appContainer = document.getElementById('app-container');

    // Simulate initialization delay (loading animation)
    await new Promise(resolve => setTimeout(resolve, 1800));

    // Hide loading screen, reveal app
    loadingScreen.style.opacity = '0';
    loadingScreen.style.transition = 'opacity 0.5s ease';
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        appContainer.style.display = 'block';
        appContainer.style.animation = 'fadeIn 0.4s ease both';
    }, 500);

    // Initialise the router
    await initRouter();
}

boot();
