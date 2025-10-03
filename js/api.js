/* ============================================
   MecPlayer - IPTV-org API Integration
   ============================================ */

const API = {
    baseUrl: 'https://iptv-org.github.io/api',

    endpoints: {
        channels: '/channels.json',
        streams: '/streams.json',
        categories: '/categories.json',
        countries: '/countries.json',
        languages: '/languages.json'
    },

    cache: {
        channels: null,
        streams: null,
        categories: null,
        countries: null,
        languages: null,
        channelsWithStreams: null
    },

    // ============================================
    // Fetch Helper
    // ============================================

    async fetch(endpoint) {
        const url = `${this.baseUrl}${endpoint}`;
        Utils.Logger.log('Fetching:', url);

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            Utils.Logger.log(`Fetched ${data.length} items from ${endpoint}`);
            return data;

        } catch (error) {
            Utils.Logger.error('Fetch error:', endpoint, error);
            throw error;
        }
    },

    // ============================================
    // Get All Channels
    // ============================================

    async getChannels(forceRefresh = false) {
        if (!forceRefresh && this.cache.channels) {
            return this.cache.channels;
        }

        this.cache.channels = await this.fetch(this.endpoints.channels);
        return this.cache.channels;
    },

    // ============================================
    // Get All Streams
    // ============================================

    async getStreams(forceRefresh = false) {
        if (!forceRefresh && this.cache.streams) {
            return this.cache.streams;
        }

        this.cache.streams = await this.fetch(this.endpoints.streams);
        return this.cache.streams;
    },

    // ============================================
    // Get All Categories
    // ============================================

    async getCategories(forceRefresh = false) {
        if (!forceRefresh && this.cache.categories) {
            return this.cache.categories;
        }

        this.cache.categories = await this.fetch(this.endpoints.categories);
        return this.cache.categories;
    },

    // ============================================
    // Get All Countries
    // ============================================

    async getCountries(forceRefresh = false) {
        if (!forceRefresh && this.cache.countries) {
            return this.cache.countries;
        }

        this.cache.countries = await this.fetch(this.endpoints.countries);
        return this.cache.countries;
    },

    // ============================================
    // Get All Languages
    // ============================================

    async getLanguages(forceRefresh = false) {
        if (!forceRefresh && this.cache.languages) {
            return this.cache.languages;
        }

        this.cache.languages = await this.fetch(this.endpoints.languages);
        return this.cache.languages;
    },

    // ============================================
    // Combine Channels with Streams
    // ============================================

    async getChannelsWithStreams(forceRefresh = false) {
        if (!forceRefresh && this.cache.channelsWithStreams) {
            return this.cache.channelsWithStreams;
        }

        Utils.Logger.log('Loading channels and streams...');

        const [channels, streams] = await Promise.all([
            this.getChannels(),
            this.getStreams()
        ]);

        // Create a map of channel IDs to their streams
        const streamsByChannel = {};
        streams.forEach(stream => {
            if (stream.channel) {
                if (!streamsByChannel[stream.channel]) {
                    streamsByChannel[stream.channel] = [];
                }
                streamsByChannel[stream.channel].push(stream);
            }
        });

        // Combine channels with their streams
        const channelsWithStreams = channels.map(channel => ({
            ...channel,
            streams: streamsByChannel[channel.id] || [],
            hasStream: (streamsByChannel[channel.id] || []).length > 0
        }));

        // Filter only channels with streams
        const filtered = channelsWithStreams.filter(ch => ch.hasStream);

        Utils.Logger.log(`Found ${filtered.length} channels with streams`);
        this.cache.channelsWithStreams = filtered;
        return filtered;
    },

    // ============================================
    // Get Channel by ID
    // ============================================

    async getChannelById(channelId) {
        const channels = await this.getChannelsWithStreams();
        return channels.find(ch => ch.id === channelId);
    },

    // ============================================
    // Filter Channels
    // ============================================

    filterChannels(channels, filters = {}) {
        let filtered = [...channels];

        // Filter by country
        if (filters.country) {
            filtered = filtered.filter(ch => ch.country === filters.country);
        }

        // Filter by category
        if (filters.category) {
            filtered = filtered.filter(ch =>
                ch.categories && ch.categories.includes(filters.category)
            );
        }

        // Filter by search term
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(ch => {
                const name = (ch.name || '').toLowerCase();
                const altNames = (ch.alt_names || []).join(' ').toLowerCase();
                const network = (ch.network || '').toLowerCase();

                return name.includes(searchLower) ||
                       altNames.includes(searchLower) ||
                       network.includes(searchLower);
            });
        }

        // Filter by NSFW
        if (filters.hideNSFW) {
            filtered = filtered.filter(ch => !ch.is_nsfw);
        }

        // Filter by favorites
        if (filters.onlyFavorites) {
            const favorites = Utils.Favorites.getAll();
            filtered = filtered.filter(ch => favorites.includes(ch.id));
        }

        return filtered;
    },

    // ============================================
    // Get Unique Countries
    // ============================================

    async getUniqueCountries() {
        const channels = await this.getChannelsWithStreams();
        const countryCodes = Utils.unique(channels.map(ch => ch.country).filter(Boolean));

        const allCountries = await this.getCountries();

        return countryCodes
            .map(code => allCountries.find(c => c.code === code))
            .filter(Boolean)
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    // ============================================
    // Get Unique Categories
    // ============================================

    async getUniqueCategories() {
        const channels = await this.getChannelsWithStreams();
        const allCategories = [];

        channels.forEach(ch => {
            if (ch.categories) {
                allCategories.push(...ch.categories);
            }
        });

        const uniqueCategories = Utils.unique(allCategories);
        const allCategoriesData = await this.getCategories();

        return uniqueCategories
            .map(id => allCategoriesData.find(c => c.id === id))
            .filter(Boolean)
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    // ============================================
    // Get Best Stream for Channel
    // ============================================

    getBestStream(channel) {
        if (!channel.streams || channel.streams.length === 0) {
            return null;
        }

        // Prefer streams with quality info
        const hqStreams = channel.streams.filter(s => s.quality);

        if (hqStreams.length > 0) {
            // Sort by quality (1080p > 720p > 480p, etc)
            hqStreams.sort((a, b) => {
                const qualityA = parseInt(a.quality) || 0;
                const qualityB = parseInt(b.quality) || 0;
                return qualityB - qualityA;
            });
            return hqStreams[0];
        }

        // Return first available stream
        return channel.streams[0];
    },

    // ============================================
    // Initialize - Load All Data
    // ============================================

    async init() {
        try {
            Utils.Logger.log('Initializing API...');

            await this.getChannelsWithStreams();
            await this.getCategories();
            await this.getCountries();

            Utils.Logger.log('API initialized successfully');
            return true;

        } catch (error) {
            Utils.Logger.error('API initialization failed:', error);
            throw error;
        }
    },

    // ============================================
    // Clear Cache
    // ============================================

    clearCache() {
        this.cache = {
            channels: null,
            streams: null,
            categories: null,
            countries: null,
            languages: null,
            channelsWithStreams: null
        };
        Utils.Logger.log('API cache cleared');
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.API = API;
}
