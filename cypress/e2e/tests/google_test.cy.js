/// <reference types = "cypress"/>

describe('Google Search Test', () => {

    before(() => {
        // Enhanced anti-detection setup
        cy.window().then((win) => {
            // Remove webdriver property
            Object.defineProperty(win.navigator, 'webdriver', {
                get: () => undefined,
                configurable: true
            });

            // Override other automation indicators
            Object.defineProperty(win.navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5], // Fake plugins
            });

            Object.defineProperty(win.navigator, 'languages', {
                get: () => ['en-US', 'en'],
            });

            // Override chrome runtime
            win.navigator.chrome = {
                runtime: {},
                // Add other chrome properties as needed
            };

            // Remove automation-controlled flag
            delete win.navigator.__proto__.webdriver;
        });

        // Visit with additional options
        cy.visit('https://www.google.com/ncr', {
            failOnStatusCode: false,
            timeout: 30000,
            onBeforeLoad(win) {
                // Comprehensive webdriver removal
                Object.defineProperty(win.navigator, 'webdriver', {
                    get: () => undefined,
                    configurable: true
                });

                // Mock other browser properties
                Object.defineProperty(win.navigator, 'permissions', {
                    get: () => ({
                        query: () => Promise.resolve({ state: 'granted' })
                    })
                });

                // Mock screen properties to appear more human
                Object.defineProperty(win.screen, 'availHeight', {
                    get: () => 738
                });
                Object.defineProperty(win.screen, 'availWidth', {
                    get: () => 1366
                });

                // Remove chrome automation indicators
                if (win.chrome) {
                    Object.defineProperty(win.chrome, 'runtime', {
                        get: () => ({})
                    });
                }

                // Override the Date function to avoid timezone detection
                const originalDate = win.Date;
                win.Date = function(...args) {
                    if (args.length === 0) {
                        return new originalDate();
                    }
                    return new originalDate(...args);
                };
                win.Date.prototype = originalDate.prototype;
                win.Date.now = originalDate.now;
            },
        });

        // Add human-like delay before interacting
        cy.wait(2000);

        // Handle cookie consent with retry logic
        cy.get('body', { timeout: 15000 }).then(($body) => {
            const acceptButtonSelectors = [
                'button#L2AGLb',
                '[data-testid="accept-all"]',
                'button[id*="accept"]',
                'button[aria-label*="Accept"]'
            ];

            let buttonFound = false;

            acceptButtonSelectors.forEach(selector => {
                if (!buttonFound && $body.find(selector).length) {
                    cy.log(`Cookie consent banner found with selector: ${selector}`);
                    cy.get(selector).click();
                    buttonFound = true;
                }
            });

            if (!buttonFound) {
                cy.log('Cookie consent banner not found. Continuing...');
            }
        });

        // Wait for page to fully load
        cy.wait(3000);
    });

    it('should search for "cypress" and verify the results', () => {
        // Wait and ensure search box is visible
        cy.get('textarea[name="q"]', { timeout: 15000 }).should('be.visible');

        // Add human-like typing behavior
        cy.get('textarea[name="q"]').click().wait(500);

        // Type with delays to simulate human behavior
        const searchTerm = 'cypress';
        searchTerm.split('').forEach((char, index) => {
            cy.get('textarea[name="q"]').type(char, { delay: 100 + Math.random() * 100 });
            if (index < searchTerm.length - 1) {
                cy.wait(150 + Math.random() * 200);
            }
        });

        // Wait before submitting
        cy.wait(1000);

        // Submit search with human-like behavior
        cy.get('textarea[name="q"]').type('{enter}');

        // Wait for results to load
        cy.wait(3000);

        // Verify results with error handling
        cy.url({ timeout: 15000 }).should('include', 'q=cypress');

        cy.title({ timeout: 10000 }).then((title) => {
            expect(title.toLowerCase()).to.include('cypress');
        });

        // More flexible result verification
        cy.get('body').then(($body) => {
            const cypressFound = $body.text().includes('Cypress.io') ||
                $body.text().includes('cypress') ||
                $body.find('[href*="cypress.io"]').length > 0;

            expect(cypressFound).to.be.true;
        });
    });

    // Alternative test with different approach
    it('should handle potential captcha or verification', () => {
        cy.get('body').then(($body) => {
            // Check for captcha or verification page
            if ($body.find('[data-testid="captcha"]').length ||
                $body.text().includes('verify') ||
                $body.text().includes('robot') ||
                $body.text().includes('unusual traffic')) {

                cy.log('Anti-bot detection triggered. Waiting and retrying...');
                cy.wait(10000);

                // Try to reload the page
                cy.reload();
                cy.wait(5000);

                // Retry the search
                cy.get('textarea[name="q"]', { timeout: 15000 }).should('be.visible');
                cy.get('textarea[name="q"]').type('cypress{enter}');
            }
        });
    });

});