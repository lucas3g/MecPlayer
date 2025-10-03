/* ============================================
   MecPlayer - Main Application Controller
   ============================================ */

const AppController = {
    initialized: false,

    // ============================================
    // Initialize Application
    // ============================================

    async init() {
        try {
            Utils.Logger.log('Initializing MecPlayer...');

            // Show loading screen
            UI.showLoading();

            // Initialize UI
            UI.init();

            // Load data from API
            await API.init();

            // Get channels
            const channels = await API.getChannelsWithStreams();
            Utils.Logger.log(`Loaded ${channels.length} channels`);

            // Get categories and countries
            const [categories, countries] = await Promise.all([
                API.getUniqueCategories(),
                API.getUniqueCountries()
            ]);

            // Initialize controllers
            FiltersController.init(channels);
            SearchController.init();
            PlayerController.init();

            // Render UI
            UI.renderCategories(categories);
            UI.renderCountries(countries);
            UI.renderChannels(channels);

            // Setup sidebar toggle
            this.setupSidebarToggle();

            // Initialize remote control
            RemoteController.init();

            // Hide loading and show app
            UI.hideLoading();
            UI.showGridView();

            // Focus first element for remote control
            setTimeout(() => {
                RemoteController.focusFirst();
            }, 300);

            // Add remote control class to body
            document.body.classList.add('remote-control');

            this.initialized = true;
            Utils.Logger.log('MecPlayer initialized successfully!');

        } catch (error) {
            Utils.Logger.error('Failed to initialize app:', error);

            // Show error
            alert('Erro ao carregar aplicativo: ' + error.message);

            // Retry button
            if (confirm('Deseja tentar novamente?')) {
                window.location.reload();
            }
        }
    },

    // ============================================
    // Play Channel
    // ============================================

    async playChannel(channelId) {
        if (!this.initialized) {
            Utils.Logger.warn('App not initialized yet');
            return;
        }

        await PlayerController.play(channelId);
    },

    // ============================================
    // Setup Sidebar Toggle
    // ============================================

    setupSidebarToggle() {
        const toggleBtn = UI.elements.sidebarToggle;
        if (!toggleBtn) return;

        toggleBtn.addEventListener('click', () => {
            UI.toggleCategoriesSidebar();
        });

        // Close sidebar when clicking outside on mobile
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.addEventListener('click', (e) => {
                if (window.innerWidth <= 768 && UI.elements.categoriesSidebar && UI.elements.categoriesSidebar.classList.contains('open')) {
                    UI.toggleCategoriesSidebar();
                }
            });
        }
    }
};

// ============================================
// Start Application
// ============================================

// Don't auto-initialize, wait for login screen
// The login.js will call AppController.init() after login

// Export to window
window.AppController = AppController;
