import { initRouter } from './router.js';
import { AppStore } from './store/store.js';

class App {
    constructor() {
        this.store = new AppStore();
        this.init();
    }

    async init() {
        // Initialize the store
        await this.store.init();
        
        // Initialize the router
        initRouter(this.store);

        // Setup Sidebar Interactivity
        this.setupNavigation();
        
        console.log("Neuromind App Initialized");
    }

    setupNavigation() {
        // Hash change event listener is handled in router.js
        // We just need to manage active state of sidebar items based on url
        window.addEventListener('hashchange', () => {
            this.updateActiveNav();
        });
        
        // Initial setup
        this.updateActiveNav();
    }

    updateActiveNav() {
        const path = window.location.hash.slice(1) || '/';
        const navItems = document.querySelectorAll('.nav-item');
        
        navItems.forEach(item => {
            if (item.getAttribute('data-route') === path) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
}

// Start application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
