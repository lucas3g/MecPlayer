/* ============================================
   MecPlayer - Filters Controller
   ============================================ */

const FiltersController = {
    allChannels: [],
    filteredChannels: [],

    filters: {
        country: '',
        category: '',
        search: '',
        hideNSFW: true,
        onlyFavorites: false
    },

    // ============================================
    // Initialize
    // ============================================

    init(channels) {
        this.allChannels = channels;
        this.filteredChannels = channels;
        this.setupEventListeners();
        this.applyFilters();
    },

    // ============================================
    // Setup Event Listeners
    // ============================================

    setupEventListeners() {
        // Country filter
        UI.elements.countryFilter.addEventListener('change', (e) => {
            this.setCountry(e.target.value);
        });

        // Favorites button
        UI.elements.favoritesBtn.addEventListener('click', () => {
            this.toggleFavoritesOnly();
        });

        // History button
        UI.elements.historyBtn.addEventListener('click', () => {
            this.showHistory();
        });
    },

    // ============================================
    // Set Filters
    // ============================================

    setCountry(countryCode) {
        this.filters.country = countryCode;
        this.applyFilters();
    },

    setCategory(categoryId) {
        this.filters.category = categoryId;

        // Update active item
        Utils.$$('.category-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = Utils.$(`.category-item[data-category="${categoryId || ''}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }

        this.applyFilters();
    },

    setSearch(searchTerm) {
        this.filters.search = searchTerm;
        this.applyFilters();
    },

    toggleNSFW() {
        this.filters.hideNSFW = !this.filters.hideNSFW;
        this.applyFilters();
    },

    toggleFavoritesOnly() {
        this.filters.onlyFavorites = !this.filters.onlyFavorites;

        // Update button visual
        if (this.filters.onlyFavorites) {
            UI.elements.favoritesBtn.style.backgroundColor = 'var(--accent-primary)';
        } else {
            UI.elements.favoritesBtn.style.backgroundColor = '';
        }

        this.applyFilters();
    },

    // ============================================
    // Apply Filters
    // ============================================

    applyFilters() {
        this.filteredChannels = API.filterChannels(this.allChannels, this.filters);
        UI.renderChannels(this.filteredChannels);

        Utils.Logger.log('Filters applied:', {
            ...this.filters,
            resultCount: this.filteredChannels.length
        });
    },

    // ============================================
    // Reset Filters
    // ============================================

    reset() {
        this.filters = {
            country: '',
            category: '',
            search: '',
            hideNSFW: true,
            onlyFavorites: false
        };

        // Reset UI
        UI.elements.countryFilter.value = '';
        UI.elements.searchInput.value = '';
        UI.elements.favoritesBtn.style.backgroundColor = '';

        Utils.$$('.category-item').forEach(item => {
            item.classList.remove('active');
        });

        const allItem = Utils.$('.category-item[data-category=""]');
        if (allItem) {
            allItem.classList.add('active');
        }

        this.applyFilters();
    },

    // ============================================
    // Show History
    // ============================================

    showHistory() {
        const historyIds = Utils.History.getAll();

        if (historyIds.length === 0) {
            alert('Nenhum canal no histórico');
            return;
        }

        // Filter channels by history
        const historyChannels = historyIds
            .map(id => this.allChannels.find(ch => ch.id === id))
            .filter(Boolean);

        UI.renderChannels(historyChannels);
        UI.updateChannelCount(historyChannels.length);

        // Update history button visual
        UI.elements.historyBtn.style.backgroundColor = 'var(--accent-primary)';

        // Reset on next filter change
        const resetHistory = () => {
            UI.elements.historyBtn.style.backgroundColor = '';
            this.applyFilters();
        };

        UI.elements.countryFilter.addEventListener('change', resetHistory, { once: true });
        UI.elements.searchInput.addEventListener('input', resetHistory, { once: true });
    },

    // ============================================
    // Get Filtered Channels
    // ============================================

    getFilteredChannels() {
        return this.filteredChannels;
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.FiltersController = FiltersController;
}
