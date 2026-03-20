import dashboardPage from './pages/dashboard.js';
import practicePage from './pages/practice.js';
import weakTopicsPage from './pages/weakTopics.js';
import progressPage from './pages/progress.js';
import historyPage from './pages/history.js';
import replayPage from './pages/replay.js';
import managePage from './pages/manage.js';

const routes = {
    '/': {
        title: 'Dashboard',
        render: dashboardPage
    },
    '/practice': {
        title: 'Practice',
        render: practicePage
    },
    '/manage': {
        title: 'Manage Subjects',
        render: managePage
    },
    '/weak-topics': {
        title: 'Weak Topics',
        render: weakTopicsPage
    },
    '/progress': {
        title: 'Progress',
        render: progressPage
    },
    '/replay': {
        title: 'Failure Replay',
        render: replayPage
    },
    '/history': {
        title: 'History',
        render: historyPage
    }
};

export function initRouter(store) {
    const pageContainer = document.getElementById('page-container');
    const headerTitle = document.getElementById('page-header-title');

    function navigate() {
        const path = window.location.hash.slice(1) || '/';
        const route = routes[path];

        if (route) {
            headerTitle.textContent = route.title;
            // Clear current content
            pageContainer.innerHTML = '';

            // Add fade-in animation by cloning container or just resetting animation
            pageContainer.style.animation = 'none';
            pageContainer.offsetHeight; /* trigger reflow */
            pageContainer.style.animation = null;

            // Render new page
            route.render(pageContainer, store);
        } else {
            // 404 Fallback
            pageContainer.innerHTML = `
                <div style="text-align: center; margin-top: 50px;">
                    <h2>Page Not Found</h2>
                    <p style="color: var(--text-secondary); margin-top: 10px;">The requested path doesn't exist.</p>
                </div>
            `;
            headerTitle.textContent = "Error 404";
        }
    }

    window.addEventListener('hashchange', navigate);
    // Initial load
    if (!window.location.hash) {
        window.location.hash = '#/';
    } else {
        navigate();
    }
}
