import { DEFAULT_PASSWORD } from './testData';

/**
 * Legt einen Benutzer direkt ueber die Backend-API der Demo-Seite an.
 * Das spart in Tests, die nicht die Registrierung pruefen, den UI-Umweg.
 * Die Seite sendet das Passwort Base64-kodiert.
 */
export const createUserViaApi = (username: string, password = DEFAULT_PASSWORD) =>
  cy.request({
    method: 'POST',
    url: `${Cypress.env('demoblazeApiUrl')}/signup`,
    body: { username, password: btoa(password) },
  });
