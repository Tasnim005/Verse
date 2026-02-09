// home.ui.js
import { categoryUI } from './category.ui.js';
import { contentUI } from './content.ui.js';

export const homeUI = {
    async init(user) {
        this.user = user;

        // 1. Disable main interactions until auth is confirmed
        this.setAppDisabled(true);

        // 2. Setup Sidebar
        await categoryUI.renderSidebar(user.uid);

        // 3. Load Initial Feed (Discovery / Daily Verses)
        this.renderDiscoveryFeed();

        // 4. Enable interactions now that app is ready
        this.setAppDisabled(false);

        // 5. Setup Global Event Listeners
        this.bindEvents();
    },

    renderDiscoveryFeed() {
        const header = document.getElementById('current-category-title');
        header.innerText = "Daily Verses";

        const feed = document.getElementById('content-feed');
        // feed.innerHTML = `<div class="welcome-msg">Welcome back. Start exploring or select a category.</div>`;
    },

    bindEvents() {
        const searchBtn = document.getElementById('search-btn');
        searchBtn?.addEventListener('click', () => {
            console.log("Search logic to be implemented...");
        });
    },

    setAppDisabled(disabled) {
        // Overlay to block interaction
        let overlay = document.getElementById('auth-block-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'auth-block-overlay';
            overlay.style.position = 'fixed';
            overlay.style.top = 0;
            overlay.style.left = 0;
            overlay.style.width = '100%';
            overlay.style.height = '100%';
            overlay.style.background = 'rgba(255, 255, 255, 0.8)';
            overlay.style.zIndex = 1000;
            overlay.style.display = 'flex';
            overlay.style.justifyContent = 'center';
            overlay.style.alignItems = 'center';
            overlay.style.fontSize = '1.2rem';
            overlay.style.color = '#333';
            overlay.innerText = "Please log in with email to access the app.";
            document.body.appendChild(overlay);
        }

        overlay.style.display = disabled ? 'flex' : 'none';
    }
};
