import { DEFAULT_PASSWORD } from './testData';

/**
 * Legt einen Benutzer direkt ueber die Backend-API der Demo-Seite an.
 * Das spart in Tests, die nicht die Registrierung pruefen, den UI-Umweg.
 * Die Seite sendet das Passwort Base64-kodiert.
 */
 // Nutzt standardmaessig DEFAULT_PASSWORD aus testData.ts, falls kein eigenes Passwort uebergeben wird
export const createUserViaApi = (username: string, password = DEFAULT_PASSWORD) =>
  // Sendet einen direkten POST-Request an den Signup-Endpunkt
  cy.request({
    method: 'POST',
    url: `${Cypress.env('demoblazeApiUrl')}/signup`,
    // Kodiert das Passwort mit btoa() in Base64
    body: { username, password: btoa(password) },
  });
