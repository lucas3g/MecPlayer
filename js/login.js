// Login Screen Logic
(function() {
    'use strict';

    // Wait for DOM to be fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLogin);
    } else {
        initLogin();
    }

    function initLogin() {
        const loginBtn = document.getElementById('login-btn');
        const macAddressElement = document.getElementById('mac-address');

        // Get MAC Address from webOS
        getMacAddress(macAddressElement, loginBtn);

        // Login button click handler
        loginBtn.addEventListener('click', handleLogin);
    }

    function getMacAddress(element, button) {
        // Check if webOS API is available
        if (typeof webOS !== 'undefined' && webOS.deviceInfo) {
            try {
                webOS.deviceInfo(function(device) {
                    if (device && device.wiredInfo && device.wiredInfo.macAddress) {
                        const macAddress = device.wiredInfo.macAddress;
                        element.textContent = formatMacAddress(macAddress);
                        button.disabled = false;
                    } else if (device && device.wifiInfo && device.wifiInfo.macAddress) {
                        const macAddress = device.wifiInfo.macAddress;
                        element.textContent = formatMacAddress(macAddress);
                        button.disabled = false;
                    } else {
                        // Fallback to getting network info via service
                        getMacAddressViaService(element, button);
                    }
                });
            } catch (error) {
                console.error('Error getting device info:', error);
                getMacAddressViaService(element, button);
            }
        } else {
            // Fallback for development/testing
            getMacAddressViaService(element, button);
        }
    }

    function getMacAddressViaService(element, button) {
        // Try to get MAC address via Luna Service
        if (typeof webOS !== 'undefined' && webOS.service) {
            webOS.service.request('luna://com.webos.service.connectionmanager', {
                method: 'getStatus',
                parameters: {},
                onSuccess: function(result) {
                    if (result && result.wired && result.wired.macAddress) {
                        element.textContent = formatMacAddress(result.wired.macAddress);
                        button.disabled = false;
                    } else if (result && result.wifi && result.wifi.macAddress) {
                        element.textContent = formatMacAddress(result.wifi.macAddress);
                        button.disabled = false;
                    } else {
                        useFallbackMac(element, button);
                    }
                },
                onFailure: function(error) {
                    console.error('Service call failed:', error);
                    useFallbackMac(element, button);
                }
            });
        } else {
            useFallbackMac(element, button);
        }
    }

    function useFallbackMac(element, button) {
        // Generate a mock MAC address for development/testing
        const mockMac = generateMockMac();
        element.textContent = formatMacAddress(mockMac);
        button.disabled = false;
        console.warn('Using mock MAC address for development');
    }

    function generateMockMac() {
        // Generate a random MAC address for testing
        const hexDigits = '0123456789ABCDEF';
        let mac = '';
        for (let i = 0; i < 6; i++) {
            if (i > 0) mac += ':';
            mac += hexDigits[Math.floor(Math.random() * 16)];
            mac += hexDigits[Math.floor(Math.random() * 16)];
        }
        return mac;
    }

    function formatMacAddress(mac) {
        // Ensure MAC address is properly formatted
        if (!mac) return 'N/A';

        // Remove any existing separators
        mac = mac.replace(/[:-]/g, '');

        // Add colons every 2 characters
        const formatted = mac.match(/.{1,2}/g).join(':').toUpperCase();
        return formatted;
    }

    function handleLogin() {
        const loginScreen = document.getElementById('login-screen');
        const loadingScreen = document.getElementById('loading-screen');

        // Add fade out animation
        loginScreen.classList.add('fade-out');

        // Wait for animation to complete, then show loading screen
        setTimeout(() => {
            loginScreen.style.display = 'none';
            loadingScreen.style.display = 'flex';

            // Initialize the app
            if (window.AppController && window.AppController.init) {
                window.AppController.init();
            }
        }, 500);
    }

    // Export for potential use by other modules
    window.LoginManager = {
        getMacAddress: getMacAddress
    };
})();
