/* ============================================
   MecPlayer - UI Rendering
   ============================================ */

const UI = {
    elements: {},

    // ============================================
    // Initialize DOM References
    // ============================================

    init() {
        this.elements = {
            // Views
            gridView: document.querySelector('#grid-view'),
            playerView: document.querySelector('#player-view'),
            loadingScreen: document.querySelector('#loading-screen'),
            app: document.querySelector('#app'),

            // Grid elements
            channelsContainer: document.querySelector('#channels-container'),
            searchInput: document.querySelector('#search-input'),
            countryFilter: document.querySelector('#country-filter'),
            categoryList: document.querySelector('#category-list'),
            channelCount: document.querySelector('#channel-count'),
            favoritesBtn: document.querySelector('#favorites-btn'),
            historyBtn: document.querySelector('#history-btn'),
            sidebarToggle: document.querySelector('#sidebar-toggle'),
            categoriesSidebar: document.querySelector('.categories-sidebar'),

            // Player elements
            videoPlayer: document.querySelector('#video-player'),
            playerOverlay: document.querySelector('#player-overlay'),
            currentChannelName: document.querySelector('#current-channel-name'),
            currentChannelMeta: document.querySelector('#current-channel-meta'),
            playerStatus: document.querySelector('#player-status'),
            qualityBadge: document.querySelector('#quality-badge'),
            backBtn: document.querySelector('#back-btn'),
            favoriteToggle: document.querySelector('#favorite-toggle'),
            playPauseBtn: document.querySelector('#play-pause-btn'),
            toggleSidebarBtn: document.querySelector('#toggle-sidebar-btn'),
            channelSidebar: document.querySelector('#channel-sidebar'),
            sidebarChannels: document.querySelector('#sidebar-channels'),
            closeSidebarBtn: document.querySelector('#close-sidebar-btn')
        };

        // Check for missing elements
        const missingElements = [];
        for (const [key, value] of Object.entries(this.elements)) {
            if (!value) {
                missingElements.push(key);
            }
        }

        if (missingElements.length > 0) {
            console.error('[UI] Missing elements:', missingElements);
        }

        console.log('[MecPlayer] UI elements initialized');
    },

    // ============================================
    // Show/Hide Views
    // ============================================

    showLoading() {
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.style.display = 'flex';
        }
        if (this.elements.app) {
            this.elements.app.style.display = 'none';
        }
    },

    hideLoading() {
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.style.display = 'none';
        }
        if (this.elements.app) {
            this.elements.app.style.display = 'block';
        }
    },

    showGridView() {
        if (this.elements.gridView) {
            this.elements.gridView.style.display = 'flex';
        }
        if (this.elements.playerView) {
            this.elements.playerView.style.display = 'none';
        }
    },

    showPlayerView() {
        if (this.elements.gridView) {
            this.elements.gridView.style.display = 'none';
        }
        if (this.elements.playerView) {
            this.elements.playerView.style.display = 'block';
        }
    },

    // ============================================
    // Render Channel Grid
    // ============================================

    renderChannels(channels) {
        const container = this.elements.channelsContainer;
        if (!container) {
            console.error('[UI] channelsContainer element not found');
            return;
        }

        container.innerHTML = '';

        if (channels.length === 0) {
            container.innerHTML = this.getEmptyStateHTML();
            return;
        }

        channels.forEach((channel, index) => {
            const card = this.createChannelCard(channel);
            if (index < 20) {
                card.classList.add('stagger-item');
            }
            container.appendChild(card);
        });

        this.updateChannelCount(channels.length);
    },

    // ============================================
    // Create Channel Card
    // ============================================

    createChannelCard(channel) {
        const card = document.createElement('div');
        card.className = 'channel-card';
        card.tabIndex = 0;
        card.dataset.channelId = channel.id;

        // Favorite badge
        const isFavorite = Utils.Favorites.isFavorite(channel.id);
        if (isFavorite) {
            const favBadge = document.createElement('div');
            favBadge.className = 'channel-card-favorite';
            favBadge.textContent = '⭐';
            card.appendChild(favBadge);
        }

        // Channel logo/image (using website favicon or placeholder)
        const logoUrl = channel.website
            ? `https://www.google.com/s2/favicons?domain=${channel.website}&sz=128`
            : null;

        if (logoUrl) {
            const img = document.createElement('img');
            img.className = 'channel-card-image';
            img.src = logoUrl;
            img.alt = channel.name;
            img.onerror = () => {
                img.replaceWith(this.createPlaceholder(channel.name));
            };
            card.appendChild(img);
        } else {
            card.appendChild(this.createPlaceholder(channel.name));
        }

        // Channel info overlay
        const info = document.createElement('div');
        info.className = 'channel-card-info';

        const name = document.createElement('div');
        name.className = 'channel-card-name';
        name.textContent = channel.name;
        info.appendChild(name);

        const meta = document.createElement('div');
        meta.className = 'channel-card-meta';

        // Country flag
        const countryText = this.getCountryFlag(channel.country);
        if (countryText) {
            const countrySpan = document.createElement('span');
            countrySpan.textContent = countryText;
            meta.appendChild(countrySpan);
        }

        // Category
        if (channel.categories && channel.categories[0]) {
            const categorySpan = document.createElement('span');
            categorySpan.className = 'channel-card-category';
            categorySpan.textContent = Utils.capitalize(channel.categories[0]);
            meta.appendChild(categorySpan);
        }

        info.appendChild(meta);
        card.appendChild(info);

        // Click handler
        card.addEventListener('click', () => {
            if (window.AppController && window.AppController.playChannel) {
                window.AppController.playChannel(channel.id);
            }
        });

        // Keyboard handler
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (window.AppController && window.AppController.playChannel) {
                    window.AppController.playChannel(channel.id);
                }
            }
        });

        return card;
    },

    // ============================================
    // Create Placeholder
    // ============================================

    createPlaceholder(channelName) {
        const placeholder = document.createElement('div');
        placeholder.className = 'channel-card-placeholder';
        placeholder.textContent = channelName.substring(0, 3).toUpperCase();
        return placeholder;
    },

    // ============================================
    // Get Country Flag
    // ============================================

    getCountryFlag(countryCode) {
        if (!countryCode || countryCode.length !== 2) return '';

        // Convert country code to flag emoji
        const codePoints = countryCode
            .toUpperCase()
            .split('')
            .map(char => 127397 + char.charCodeAt());
        return String.fromCodePoint(...codePoints);
    },

    // ============================================
    // Empty State
    // ============================================

    getEmptyStateHTML() {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">📺</div>
                <div class="empty-state-title">Nenhum canal encontrado</div>
                <div class="empty-state-text">Tente ajustar os filtros ou a busca</div>
            </div>
        `;
    },

    // ============================================
    // Update Channel Count
    // ============================================

    updateChannelCount(count) {
        if (this.elements.channelCount) {
            this.elements.channelCount.textContent = `${count} ${count === 1 ? 'canal' : 'canais'}`;
        }
    },

    // ============================================
    // Render Categories
    // ============================================

    renderCategories(categories) {
        const container = this.elements.categoryList;
        if (!container) return;

        container.innerHTML = '';

        // Add "All" item
        const allItem = this.createCategoryItem(null, 'Todas', true);
        container.appendChild(allItem);

        // Add category items
        categories.forEach(category => {
            const item = this.createCategoryItem(category.id, category.name);
            container.appendChild(item);
        });
    },

    // ============================================
    // Create Category Item
    // ============================================

    createCategoryItem(categoryId, categoryName, isActive = false) {
        const item = document.createElement('button');
        item.className = 'category-item';
        item.textContent = categoryName;
        item.dataset.category = categoryId || '';
        if (isActive) item.classList.add('active');

        item.addEventListener('click', () => {
            if (window.FiltersController && window.FiltersController.setCategory) {
                window.FiltersController.setCategory(categoryId);
            }
        });

        return item;
    },

    // ============================================
    // Render Countries
    // ============================================

    renderCountries(countries) {
        const select = this.elements.countryFilter;
        if (!select) return;

        select.innerHTML = '<option value="">Todos</option>';

        countries.forEach(country => {
            const option = document.createElement('option');
            option.value = country.code;
            option.textContent = `${country.flag} ${country.name}`;
            select.appendChild(option);
        });
    },

    // ============================================
    // Render Sidebar Channels
    // ============================================

    renderSidebarChannels(channels, currentChannelId = null) {
        const container = this.elements.sidebarChannels;
        container.innerHTML = '';

        if (channels.length === 0) {
            container.innerHTML = `
                <div class="sidebar-empty">
                    <div class="sidebar-empty-icon">📺</div>
                    <div class="sidebar-empty-text">Nenhum canal disponível</div>
                </div>
            `;
            return;
        }

        channels.forEach(channel => {
            const item = this.createSidebarChannelItem(channel, currentChannelId === channel.id);
            container.appendChild(item);
        });
    },

    // ============================================
    // Create Sidebar Channel Item
    // ============================================

    createSidebarChannelItem(channel, isActive = false) {
        const item = document.createElement('div');
        item.className = 'sidebar-channel-item';
        item.tabIndex = 0;
        item.dataset.channelId = channel.id;
        if (isActive) item.classList.add('active');

        // Logo
        const logoUrl = channel.website
            ? `https://www.google.com/s2/favicons?domain=${channel.website}&sz=64`
            : null;

        if (logoUrl) {
            const img = document.createElement('img');
            img.className = 'sidebar-channel-logo';
            img.src = logoUrl;
            img.alt = channel.name;
            img.onerror = () => {
                const placeholder = document.createElement('div');
                placeholder.className = 'sidebar-channel-placeholder';
                placeholder.textContent = channel.name.substring(0, 2).toUpperCase();
                img.replaceWith(placeholder);
            };
            item.appendChild(img);
        } else {
            const placeholder = document.createElement('div');
            placeholder.className = 'sidebar-channel-placeholder';
            placeholder.textContent = channel.name.substring(0, 2).toUpperCase();
            item.appendChild(placeholder);
        }

        // Info
        const info = document.createElement('div');
        info.className = 'sidebar-channel-info';

        const name = document.createElement('div');
        name.className = 'sidebar-channel-name';
        name.textContent = channel.name;
        info.appendChild(name);

        const meta = document.createElement('div');
        meta.className = 'sidebar-channel-meta';
        const countryFlag = this.getCountryFlag(channel.country);
        const category = channel.categories && channel.categories[0]
            ? Utils.capitalize(channel.categories[0])
            : '';
        meta.textContent = `${countryFlag} ${category}`;
        info.appendChild(meta);

        item.appendChild(info);

        // Favorite indicator
        if (Utils.Favorites.isFavorite(channel.id)) {
            const fav = document.createElement('span');
            fav.className = 'sidebar-channel-favorite';
            fav.textContent = '⭐';
            item.appendChild(fav);
        }

        // Click handler
        item.addEventListener('click', () => {
            if (window.AppController && window.AppController.playChannel) {
                window.AppController.playChannel(channel.id);
            }
        });

        return item;
    },

    // ============================================
    // Update Player Info
    // ============================================

    updatePlayerInfo(channel) {
        if (this.elements.currentChannelName) {
            this.elements.currentChannelName.textContent = channel.name;
        }

        const countryFlag = this.getCountryFlag(channel.country);
        const category = channel.categories && channel.categories[0]
            ? Utils.capitalize(channel.categories[0])
            : '';

        if (this.elements.currentChannelMeta) {
            this.elements.currentChannelMeta.textContent = `${countryFlag} ${category}`;
        }

        // Update favorite button
        const isFavorite = Utils.Favorites.isFavorite(channel.id);
        if (this.elements.favoriteToggle) {
            this.elements.favoriteToggle.textContent = isFavorite ? '⭐' : '☆';
        }
    },

    // ============================================
    // Update Player Status
    // ============================================

    updatePlayerStatus(status) {
        if (this.elements.playerStatus) {
            this.elements.playerStatus.textContent = status;
        }
    },

    updateQualityBadge(quality) {
        if (this.elements.qualityBadge) {
            this.elements.qualityBadge.textContent = quality || 'HD';
        }
    },

    // ============================================
    // Toggle Sidebar
    // ============================================

    toggleSidebar() {
        this.elements.channelSidebar.classList.toggle('open');
    },

    closeSidebar() {
        this.elements.channelSidebar.classList.remove('open');
    },

    toggleCategoriesSidebar() {
        if (this.elements.categoriesSidebar) {
            this.elements.categoriesSidebar.classList.toggle('open');
        }
    },

    // ============================================
    // Show Skeleton Loading
    // ============================================

    showSkeletonCards(count = 20) {
        const container = this.elements.channelsContainer;
        container.innerHTML = '';

        for (let i = 0; i < count; i++) {
            const skeleton = document.createElement('div');
            skeleton.className = 'skeleton-card';
            container.appendChild(skeleton);
        }
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.UI = UI;
}
