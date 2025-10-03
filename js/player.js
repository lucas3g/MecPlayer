/* ============================================
   MecPlayer - Video Player Controller
   ============================================ */

const PlayerController = {
    video: null,
    hls: null,
    currentChannel: null,
    overlayTimeout: null,
    overlayVisible: true,

    // ============================================
    // Initialize
    // ============================================

    init() {
        this.video = UI.elements.videoPlayer;
        this.setupEventListeners();
        this.setupVideoEvents();

        Utils.Logger.log('Player controller initialized');
    },

    // ============================================
    // Setup Event Listeners
    // ============================================

    setupEventListeners() {
        // Back button
        UI.elements.backBtn.addEventListener('click', () => {
            this.stop();
            UI.showGridView();
            RemoteController.switchToGridView();
        });

        // Favorite toggle
        UI.elements.favoriteToggle.addEventListener('click', () => {
            this.toggleFavorite();
        });

        // Play/Pause button
        UI.elements.playPauseBtn.addEventListener('click', () => {
            this.togglePlayPause();
        });

        // Sidebar toggle
        UI.elements.toggleSidebarBtn.addEventListener('click', () => {
            UI.toggleSidebar();
        });

        UI.elements.closeSidebarBtn.addEventListener('click', () => {
            UI.closeSidebar();
        });

        // Mouse movement for overlay
        UI.elements.playerView.addEventListener('mousemove', () => {
            this.showOverlay();
            this.resetOverlayTimeout();
        });

        // Keyboard controls in player view
        document.addEventListener('keydown', (e) => {
            if (UI.elements.playerView.style.display !== 'block') return;

            this.handleKeyboard(e);
        });
    },

    // ============================================
    // Setup Video Events
    // ============================================

    setupVideoEvents() {
        this.video.addEventListener('loadedmetadata', () => {
            Utils.Logger.log('Video metadata loaded');
        });

        this.video.addEventListener('playing', () => {
            Utils.Logger.log('Video playing');
            UI.updatePlayerStatus('Reproduzindo');
            UI.elements.playPauseBtn.textContent = '⏸';
        });

        this.video.addEventListener('pause', () => {
            Utils.Logger.log('Video paused');
            UI.updatePlayerStatus('Pausado');
            UI.elements.playPauseBtn.textContent = '▶';
        });

        this.video.addEventListener('waiting', () => {
            Utils.Logger.log('Video buffering');
            UI.updatePlayerStatus('Buffering...');
        });

        this.video.addEventListener('canplay', () => {
            Utils.Logger.log('Video can play');
            UI.updatePlayerStatus('Pronto');
        });

        this.video.addEventListener('error', (e) => {
            Utils.Logger.error('Video error:', e);
            UI.updatePlayerStatus('Erro na reprodução');
        });
    },

    // ============================================
    // Load and Play Channel
    // ============================================

    async play(channelId) {
        try {
            Utils.Logger.log('Loading channel:', channelId);

            // Get channel data
            const channel = await API.getChannelById(channelId);

            if (!channel) {
                throw new Error('Canal não encontrado');
            }

            if (!channel.streams || channel.streams.length === 0) {
                throw new Error('Nenhum stream disponível para este canal');
            }

            this.currentChannel = channel;

            // Get best stream
            const stream = API.getBestStream(channel);

            if (!stream || !stream.url) {
                throw new Error('URL de stream inválida');
            }

            // Add to history
            Utils.History.add(channelId);

            // Show player view
            UI.showPlayerView();
            UI.updatePlayerInfo(channel);

            // Switch to player view for remote control
            RemoteController.switchToPlayerView();
            UI.updateQualityBadge(stream.quality);

            // Load sidebar channels (same category)
            const relatedChannels = FiltersController.getFilteredChannels().slice(0, 50);
            UI.renderSidebarChannels(relatedChannels, channelId);

            // Load stream
            this.loadStream(stream.url);

            Utils.Logger.log('Playing:', channel.name, stream.url);

        } catch (error) {
            Utils.Logger.error('Error playing channel:', error);
            alert('Erro ao carregar canal: ' + error.message);
            UI.showGridView();
        }
    },

    // ============================================
    // Load Stream
    // ============================================

    loadStream(url) {
        // Destroy previous HLS instance
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }

        UI.updatePlayerStatus('Carregando...');

        // Check if browser supports HLS natively (Safari)
        if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
            this.video.src = url;
            this.video.play().catch(error => {
                Utils.Logger.error('Native HLS playback error:', error);
                UI.updatePlayerStatus('Erro ao reproduzir');
            });
        }
        // Use HLS.js
        else if (Hls.isSupported()) {
            this.hls = new Hls({
                debug: false,
                enableWorker: true,
                lowLatencyMode: false,
                maxBufferLength: 30,
                maxMaxBufferLength: 60
            });

            this.hls.loadSource(url);
            this.hls.attachMedia(this.video);

            this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                Utils.Logger.log('HLS manifest parsed');
                this.video.play().catch(error => {
                    Utils.Logger.error('HLS playback error:', error);
                });
            });

            this.hls.on(Hls.Events.ERROR, (event, data) => {
                Utils.Logger.error('HLS error:', data);

                if (data.fatal) {
                    switch(data.type) {
                        case Hls.ErrorTypes.NETWORK_ERROR:
                            Utils.Logger.error('Fatal network error, trying to recover...');
                            UI.updatePlayerStatus('Erro de rede. Reconectando...');
                            this.hls.startLoad();
                            break;

                        case Hls.ErrorTypes.MEDIA_ERROR:
                            Utils.Logger.error('Fatal media error, trying to recover...');
                            UI.updatePlayerStatus('Erro de mídia. Recuperando...');
                            this.hls.recoverMediaError();
                            break;

                        default:
                            Utils.Logger.error('Fatal error, cannot recover');
                            UI.updatePlayerStatus('Erro fatal na reprodução');
                            this.hls.destroy();
                            break;
                    }
                }
            });
        } else {
            Utils.Logger.error('HLS not supported');
            UI.updatePlayerStatus('Navegador não suporta HLS');
            alert('Seu navegador não suporta reprodução de HLS');
        }
    },

    // ============================================
    // Stop Playback
    // ============================================

    stop() {
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }

        this.video.pause();
        this.video.src = '';
        this.currentChannel = null;

        UI.closeSidebar();

        Utils.Logger.log('Playback stopped');
    },

    // ============================================
    // Toggle Play/Pause
    // ============================================

    togglePlayPause() {
        if (this.video.paused) {
            this.video.play();
        } else {
            this.video.pause();
        }
    },

    // ============================================
    // Toggle Favorite
    // ============================================

    toggleFavorite() {
        if (!this.currentChannel) return;

        Utils.Favorites.toggle(this.currentChannel.id);

        const isFavorite = Utils.Favorites.isFavorite(this.currentChannel.id);
        UI.elements.favoriteToggle.textContent = isFavorite ? '⭐' : '☆';

        Utils.Logger.log('Favorite toggled:', this.currentChannel.id, isFavorite);
    },

    // ============================================
    // Overlay Management
    // ============================================

    showOverlay() {
        if (!this.overlayVisible) {
            UI.elements.playerOverlay.classList.remove('hidden');
            UI.elements.toggleSidebarBtn.classList.remove('hidden');
            this.overlayVisible = true;
        }
    },

    hideOverlay() {
        if (this.overlayVisible) {
            UI.elements.playerOverlay.classList.add('hidden');
            UI.elements.toggleSidebarBtn.classList.add('hidden');
            this.overlayVisible = false;
        }
    },

    resetOverlayTimeout() {
        if (this.overlayTimeout) {
            clearTimeout(this.overlayTimeout);
        }

        this.overlayTimeout = setTimeout(() => {
            this.hideOverlay();
        }, 3000);
    },

    // ============================================
    // Keyboard Controls
    // ============================================

    handleKeyboard(e) {
        switch(e.key) {
            case 'Escape':
            case 'Backspace':
                e.preventDefault();
                this.stop();
                UI.showGridView();
                break;

            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlayPause();
                break;

            case 'f':
                e.preventDefault();
                this.toggleFavorite();
                break;

            case 'm':
                e.preventDefault();
                this.video.muted = !this.video.muted;
                break;

            case 'ArrowLeft':
                e.preventDefault();
                this.video.currentTime = Math.max(0, this.video.currentTime - 10);
                break;

            case 'ArrowRight':
                e.preventDefault();
                this.video.currentTime = Math.min(this.video.duration, this.video.currentTime + 10);
                break;

            case 'ArrowUp':
                e.preventDefault();
                this.video.volume = Math.min(1, this.video.volume + 0.1);
                break;

            case 'ArrowDown':
                e.preventDefault();
                this.video.volume = Math.max(0, this.video.volume - 0.1);
                break;

            case 's':
                e.preventDefault();
                UI.toggleSidebar();
                break;
        }

        this.showOverlay();
        this.resetOverlayTimeout();
    }
};

// Export to window
if (typeof window !== 'undefined') {
    window.PlayerController = PlayerController;
}
