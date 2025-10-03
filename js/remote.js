/* ============================================
   MecPlayer - Remote Control Navigation
   ============================================ */

const RemoteController = {
    currentFocusIndex: 0,
    focusableElements: [],
    currentView: 'grid', // 'grid', 'player', 'sidebar'
    sidebarOpen: false,

    // ============================================
    // Initialize Remote Control
    // ============================================

    init() {
        this.setupKeyboardListeners();
        this.setupWebOSRemote();
        console.log('[RemoteController] Initialized');
    },

    // ============================================
    // Setup Keyboard Listeners (for testing)
    // ============================================

    setupKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    },

    // ============================================
    // Setup webOS Remote
    // ============================================

    setupWebOSRemote() {
        // Enable webOS remote control
        if (typeof webOS !== 'undefined') {
            try {
                // Set cursor visibility to false for better TV experience
                if (webOS.platform && webOS.platform.cursor) {
                    webOS.platform.cursor.visibility = false;
                }
            } catch (error) {
                console.warn('[RemoteController] webOS cursor control not available:', error);
            }
        }
    },

    // ============================================
    // Handle Key Press
    // ============================================

    handleKeyPress(e) {
        const key = e.key || e.keyCode;

        // Prevent default scrolling behavior
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(key) ||
            [38, 40, 37, 39, 13, 32].includes(key)) {
            e.preventDefault();
        }

        // Handle based on current view
        if (this.currentView === 'grid') {
            this.handleGridNavigation(key, e);
        } else if (this.currentView === 'player') {
            this.handlePlayerNavigation(key, e);
        }
    },

    // ============================================
    // Grid View Navigation
    // ============================================

    handleGridNavigation(key, e) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'Enter': 'select',
            ' ': 'select',
            38: 'up',
            40: 'down',
            37: 'left',
            39: 'right',
            13: 'select',
            32: 'select',
            'Backspace': 'back',
            8: 'back',
            461: 'back' // webOS back button
        };

        const action = keyMap[key];
        if (!action) return;

        // Get focusable elements
        this.updateFocusableElements();

        switch (action) {
            case 'up':
                this.moveFocusUp();
                break;
            case 'down':
                this.moveFocusDown();
                break;
            case 'left':
                this.moveFocusLeft();
                break;
            case 'right':
                this.moveFocusRight();
                break;
            case 'select':
                this.selectCurrentElement();
                break;
            case 'back':
                this.handleBack();
                break;
        }
    },

    // ============================================
    // Update Focusable Elements
    // ============================================

    updateFocusableElements() {
        // Get all focusable elements based on current context
        const selectors = [
            '.channel-card',
            '.category-item',
            '.sidebar-btn',
            '#search-input',
            '#country-filter',
            '#sidebar-toggle'
        ];

        this.focusableElements = Array.from(
            document.querySelectorAll(selectors.join(','))
        ).filter(el => {
            return el.offsetParent !== null && // Element is visible
                   !el.disabled &&
                   !el.classList.contains('hidden');
        });

        // If no elements, try to find at least one
        if (this.focusableElements.length === 0) {
            this.focusableElements = Array.from(
                document.querySelectorAll('.channel-card')
            );
        }

        // Ensure current index is valid
        if (this.currentFocusIndex >= this.focusableElements.length) {
            this.currentFocusIndex = 0;
        }
    },

    // ============================================
    // Move Focus
    // ============================================

    moveFocusUp() {
        const currentElement = this.focusableElements[this.currentFocusIndex];

        // Check if current element is in sidebar (category or sidebar controls)
        if (this.isInSidebar(currentElement)) {
            // Move to previous element in sidebar (one item at a time)
            if (this.currentFocusIndex > 0) {
                this.setFocus(this.currentFocusIndex - 1);
            }
        } else {
            // In grid: move up by grid columns
            const gridCols = this.getGridColumns();
            const newIndex = this.currentFocusIndex - gridCols;

            if (newIndex >= 0) {
                this.setFocus(newIndex);
            }
        }
    },

    moveFocusDown() {
        const currentElement = this.focusableElements[this.currentFocusIndex];

        // Check if current element is in sidebar (category or sidebar controls)
        if (this.isInSidebar(currentElement)) {
            // Move to next element in sidebar (one item at a time)
            if (this.currentFocusIndex < this.focusableElements.length - 1) {
                const nextElement = this.focusableElements[this.currentFocusIndex + 1];
                // Only move if next element is also in sidebar
                if (this.isInSidebar(nextElement)) {
                    this.setFocus(this.currentFocusIndex + 1);
                }
            }
        } else {
            // In grid: move down by grid columns
            const gridCols = this.getGridColumns();
            const newIndex = this.currentFocusIndex + gridCols;

            if (newIndex < this.focusableElements.length) {
                this.setFocus(newIndex);
            }
        }
    },

    moveFocusLeft() {
        const currentElement = this.focusableElements[this.currentFocusIndex];

        // If in grid and at first column, move to sidebar
        if (!this.isInSidebar(currentElement)) {
            const gridCols = this.getGridColumns();
            const currentCol = this.currentFocusIndex % gridCols;

            if (currentCol === 0) {
                // Move to last category in sidebar
                const sidebarElements = this.getSidebarElements();
                if (sidebarElements.length > 0) {
                    const lastSidebarIndex = this.focusableElements.indexOf(sidebarElements[sidebarElements.length - 1]);
                    if (lastSidebarIndex >= 0) {
                        this.setFocus(lastSidebarIndex);
                    }
                }
                return;
            }
        }

        // Normal left movement
        if (this.currentFocusIndex > 0) {
            this.setFocus(this.currentFocusIndex - 1);
        }
    },

    moveFocusRight() {
        const currentElement = this.focusableElements[this.currentFocusIndex];

        // If in sidebar, move to first channel in grid
        if (this.isInSidebar(currentElement)) {
            const firstChannelIndex = this.getFirstChannelIndex();
            if (firstChannelIndex >= 0) {
                this.setFocus(firstChannelIndex);
            }
            return;
        }

        // Normal right movement
        if (this.currentFocusIndex < this.focusableElements.length - 1) {
            this.setFocus(this.currentFocusIndex + 1);
        }
    },

    // ============================================
    // Set Focus
    // ============================================

    setFocus(index) {
        // Remove focus from current element
        if (this.focusableElements[this.currentFocusIndex]) {
            this.focusableElements[this.currentFocusIndex].classList.remove('remote-focus');
        }

        // Set new focus
        this.currentFocusIndex = index;
        const element = this.focusableElements[this.currentFocusIndex];

        if (element) {
            element.classList.add('remote-focus');
            element.focus();

            // Scroll into view if needed
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'nearest'
            });
        }
    },

    // ============================================
    // Select Current Element
    // ============================================

    selectCurrentElement() {
        const element = this.focusableElements[this.currentFocusIndex];
        if (!element) return;

        // If element is a category item, click it and move focus to first channel
        if (element.classList.contains('category-item')) {
            element.click();
            // Wait for channels to update, then focus first channel
            setTimeout(() => {
                this.updateFocusableElements();
                const firstChannelIndex = this.getFirstChannelIndex();
                if (firstChannelIndex >= 0) {
                    this.setFocus(firstChannelIndex);
                }
            }, 100);
        } else {
            // Normal click behavior
            element.click();
        }
    },

    // ============================================
    // Get Grid Columns
    // ============================================

    getGridColumns() {
        const container = document.querySelector('.channels-grid');
        if (!container) return 4;

        const containerWidth = container.offsetWidth;
        const cardMinWidth = 200;
        const gap = 16;

        const cols = Math.floor((containerWidth + gap) / (cardMinWidth + gap));
        return Math.max(1, cols);
    },

    // ============================================
    // Player View Navigation
    // ============================================

    handlePlayerNavigation(key, e) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'Enter': 'select',
            ' ': 'playpause',
            38: 'up',
            40: 'down',
            37: 'left',
            39: 'right',
            13: 'select',
            32: 'playpause',
            'Backspace': 'back',
            8: 'back',
            461: 'back', // webOS back button
            412: 'rewind', // webOS rewind
            417: 'fastforward' // webOS fast forward
        };

        const action = keyMap[key];
        if (!action) return;

        switch (action) {
            case 'playpause':
                this.togglePlayPause();
                break;
            case 'back':
                this.exitPlayer();
                break;
            case 'up':
            case 'down':
                this.togglePlayerSidebar();
                break;
            case 'select':
                this.showPlayerControls();
                break;
        }
    },

    // ============================================
    // Player Controls
    // ============================================

    togglePlayPause() {
        const playPauseBtn = document.querySelector('#play-pause-btn');
        if (playPauseBtn) {
            playPauseBtn.click();
        }
    },

    exitPlayer() {
        const backBtn = document.querySelector('#back-btn');
        if (backBtn) {
            backBtn.click();
            this.currentView = 'grid';
            this.currentFocusIndex = 0;
            setTimeout(() => {
                this.updateFocusableElements();
                this.setFocus(0);
            }, 300);
        }
    },

    togglePlayerSidebar() {
        const toggleBtn = document.querySelector('#toggle-sidebar-btn');
        if (toggleBtn) {
            toggleBtn.click();
        }
    },

    showPlayerControls() {
        const overlay = document.querySelector('#player-overlay');
        if (overlay) {
            overlay.classList.add('visible');
            setTimeout(() => {
                overlay.classList.remove('visible');
            }, 5000);
        }
    },

    // ============================================
    // Handle Back Button
    // ============================================

    handleBack() {
        // If sidebar is open on mobile, close it
        const sidebar = document.querySelector('.categories-sidebar');
        if (sidebar && sidebar.classList.contains('open')) {
            if (UI && UI.toggleCategoriesSidebar) {
                UI.toggleCategoriesSidebar();
            }
            return;
        }

        // Otherwise, do nothing (stay in grid view)
    },

    // ============================================
    // Switch View
    // ============================================

    switchToPlayerView() {
        this.currentView = 'player';
        this.currentFocusIndex = 0;
    },

    switchToGridView() {
        this.currentView = 'grid';
        this.currentFocusIndex = 0;
        this.updateFocusableElements();
        if (this.focusableElements.length > 0) {
            this.setFocus(0);
        }
    },

    // ============================================
    // Focus First Element
    // ============================================

    focusFirst() {
        this.updateFocusableElements();
        if (this.focusableElements.length > 0) {
            this.setFocus(0);
        }
    },

    // ============================================
    // Helper Methods
    // ============================================

    isInSidebar(element) {
        if (!element) return false;
        return element.closest('.categories-sidebar') !== null;
    },

    getSidebarElements() {
        return this.focusableElements.filter(el => this.isInSidebar(el));
    },

    getFirstChannelIndex() {
        return this.focusableElements.findIndex(el =>
            el.classList.contains('channel-card')
        );
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.RemoteController = RemoteController;
}
