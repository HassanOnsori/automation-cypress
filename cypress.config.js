const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://www.google.com',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    viewportWidth: 1366, // More common resolution
    viewportHeight: 768,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,

    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser = {}, launchOptions) => {

        if (browser.family === 'chromium' && browser.name !== 'electron') {
          // Enhanced anti-detection arguments
          launchOptions.args.push(
              // User agent (use a recent, common one)
              '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',

              // Disable automation indicators
              '--disable-blink-features=AutomationControlled',
              '--disable-features=VizDisplayCompositor',
              '--disable-automation',
              '--disable-dev-shm-usage',
              '--no-sandbox',
              '--disable-extensions',
              '--disable-plugins',
              '--disable-images', // Optional: speeds up loading

              // Memory and performance
              '--memory-pressure-off',
              '--disable-background-timer-throttling',
              '--disable-backgrounding-occluded-windows',
              '--disable-renderer-backgrounding',

              // WebGL and hardware acceleration
              '--disable-gpu',
              '--disable-software-rasterizer',

              // Additional stealth measures
              '--disable-web-security',
              '--disable-features=TranslateUI',
              '--disable-ipc-flooding-protection',
              '--no-first-run',
              '--no-default-browser-check',
              '--disable-default-apps',
              '--disable-popup-blocking'
          );

          // Remove automation-related switches
          launchOptions.args = launchOptions.args.filter(arg =>
              !arg.includes('--enable-automation') &&
              !arg.includes('--test-type')
          );
        }

        return launchOptions;
      });

      // Additional browser configuration
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'chrome') {
          launchOptions.preferences = {
            ...launchOptions.preferences,
            'profile.default_content_setting_values.notifications': 2,
            'profile.default_content_settings.popups': 0,
            'profile.managed_default_content_settings.images': 2 // Optional: disable images
          };
        }
        return launchOptions;
      });
    },
  },
});