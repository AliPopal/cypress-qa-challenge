import { defineConfig } from 'cypress';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mochawesomePlugin = require('cypress-mochawesome-reporter/plugin');

export default defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: 'cypress/reports',
    reportPageTitle: 'Cypress QA Challenge',
    charts: true,
    embeddedScreenshots: true,
    inlineAssets: true,
  },
  video: true,
  screenshotOnRunFailure: true,
  // Die Demo-Seite ist gelegentlich langsam, daher grosszuegigere Timeouts und ein Retry im CI-Lauf.
  defaultCommandTimeout: 10000,
  pageLoadTimeout: 60000,
  retries: { runMode: 1, openMode: 0 },
  env: {
    apiUrl: 'https://simple-books-api.click',
    demoblazeApiUrl: 'https://api.demoblaze.com',
  },
  e2e: {
    baseUrl: 'https://www.demoblaze.com',
    viewportWidth: 1280,
    viewportHeight: 800,
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    setupNodeEvents(on) {
      mochawesomePlugin(on);
    },
  },
});
