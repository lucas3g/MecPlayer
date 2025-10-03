/* ============================================
   MecPlayer - Utility Functions
   ============================================ */

// ============================================
// LocalStorage Helpers
// ============================================

const Storage = {
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('[Storage] Error getting item:', key, error);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('[Storage] Error setting item:', key, error);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('[Storage] Error removing item:', key, error);
            return false;
        }
    },

    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('[Storage] Error clearing storage:', error);
            return false;
        }
    }
};

// ============================================
// Favorites Management
// ============================================

const Favorites = {
    key: 'mecplayer_favorites',

    getAll() {
        return Storage.get(this.key, []);
    },

    add(channelId) {
        const favorites = this.getAll();
        if (!favorites.includes(channelId)) {
            favorites.push(channelId);
            Storage.set(this.key, favorites);
        }
        return favorites;
    },

    remove(channelId) {
        const favorites = this.getAll();
        const filtered = favorites.filter(id => id !== channelId);
        Storage.set(this.key, filtered);
        return filtered;
    },

    toggle(channelId) {
        return this.isFavorite(channelId)
            ? this.remove(channelId)
            : this.add(channelId);
    },

    isFavorite(channelId) {
        return this.getAll().includes(channelId);
    },

    clear() {
        Storage.set(this.key, []);
    }
};

// ============================================
// History Management
// ============================================

const History = {
    key: 'mecplayer_history',
    maxItems: 50,

    getAll() {
        return Storage.get(this.key, []);
    },

    add(channelId) {
        let history = this.getAll();

        // Remove if already exists
        history = history.filter(id => id !== channelId);

        // Add to beginning
        history.unshift(channelId);

        // Limit size
        if (history.length > this.maxItems) {
            history = history.slice(0, this.maxItems);
        }

        Storage.set(this.key, history);
        return history;
    },

    clear() {
        Storage.set(this.key, []);
    }
};

// ============================================
// String Utilities
// ============================================

function truncate(str, maxLength = 50) {
    if (!str || str.length <= maxLength) return str;
    return str.substring(0, maxLength - 3) + '...';
}

function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function slugify(str) {
    return str
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

// ============================================
// Array Utilities
// ============================================

function shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function unique(array) {
    return [...new Set(array)];
}

function sortBy(array, key, order = 'asc') {
    return [...array].sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];

        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
}

// ============================================
// Debounce & Throttle
// ============================================

function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit = 300) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================
// DOM Utilities
// ============================================

function $(selector, context = document) {
    return context.querySelector(selector);
}

function $$(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
}

function createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);

    Object.entries(attributes).forEach(([key, value]) => {
        if (key === 'className') {
            element.className = value;
        } else if (key === 'dataset') {
            Object.entries(value).forEach(([dataKey, dataValue]) => {
                element.dataset[dataKey] = dataValue;
            });
        } else if (key.startsWith('on')) {
            element.addEventListener(key.substring(2).toLowerCase(), value);
        } else {
            element.setAttribute(key, value);
        }
    });

    children.forEach(child => {
        if (typeof child === 'string') {
            element.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
            element.appendChild(child);
        }
    });

    return element;
}

// ============================================
// Format Utilities
// ============================================

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR');
}

// ============================================
// URL Utilities
// ============================================

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [key, value] of params) {
        result[key] = value;
    }
    return result;
}

// ============================================
// Log Utility
// ============================================

const Logger = {
    prefix: '[MecPlayer]',

    log(...args) {
        console.log(this.prefix, ...args);
    },

    error(...args) {
        console.error(this.prefix, ...args);
    },

    warn(...args) {
        console.warn(this.prefix, ...args);
    },

    info(...args) {
        console.info(this.prefix, ...args);
    }
};

// ============================================
// Keyboard Navigation
// ============================================

const KeyCodes = {
    ENTER: 13,
    ESC: 27,
    SPACE: 32,
    LEFT: 37,
    UP: 38,
    RIGHT: 39,
    DOWN: 40,
    BACKSPACE: 8
};

function isKeyPressed(event, keyCode) {
    return event.keyCode === keyCode || event.which === keyCode;
}

// ============================================
// Exports
// ============================================

if (typeof window !== 'undefined') {
    window.Utils = {
        Storage,
        Favorites,
        History,
        truncate,
        capitalize,
        slugify,
        shuffle,
        unique,
        sortBy,
        debounce,
        throttle,
        $,
        $$,
        createElement,
        formatNumber,
        formatDate,
        isValidUrl,
        getUrlParams,
        Logger,
        KeyCodes,
        isKeyPressed
    };
}
