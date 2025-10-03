/* ============================================
   MecPlayer - Search Controller
   ============================================ */

const SearchController = {
    searchInput: null,
    debouncedSearch: null,

    // ============================================
    // Initialize
    // ============================================

    init() {
        this.searchInput = UI.elements.searchInput;
        this.debouncedSearch = Utils.debounce((term) => this.performSearch(term), 300);
        this.setupEventListeners();

        Utils.Logger.log('Search controller initialized');
    },

    // ============================================
    // Setup Event Listeners
    // ============================================

    setupEventListeners() {
        this.searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();
            this.debouncedSearch(searchTerm);
        });

        // Clear search on Escape
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clear();
            }
        });
    },

    // ============================================
    // Perform Search
    // ============================================

    performSearch(searchTerm) {
        Utils.Logger.log('Searching for:', searchTerm);
        FiltersController.setSearch(searchTerm);
    },

    // ============================================
    // Clear Search
    // ============================================

    clear() {
        this.searchInput.value = '';
        this.performSearch('');
        this.searchInput.blur();
    },

    // ============================================
    // Focus Search
    // ============================================

    focus() {
        this.searchInput.focus();
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.SearchController = SearchController;
}
