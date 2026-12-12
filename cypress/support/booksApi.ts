// Setzt aus der konfigurierten Basis-URL (apiUrl) und dem jeweiligen Pfad die komplette API-URL zusammen
const api = (path: string) => `${Cypress.env('apiUrl')}${path}`;
// Exportiert die URL-Hilfsfunktion
export const apiUrl = api;

/** Registriert einen neuen API-Client mit eindeutiger E-Mail und liefert den Access Token. */
export const registerClient = (): Cypress.Chainable<string> =>
  cy
    // Sendet eine Registrierungsanfrage mit zufälliger E-Mail
    .request('POST', api('/api-clients'), {
      clientName: 'QA Tester',
      clientEmail: `qa.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`,
    })
    // Extrahiert den Access Token aus der Server-Antwort
    .then((res) => res.body.accessToken as string);

export const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Liefert die ID eines Buchs, das aktuell bestellbar ist */
export const findAvailableBookId = (): Cypress.Chainable<number> =>
  cy
    // Ruft alle Bücher ab, sucht das erste verfügbare Exemplar (available: true) und gibt dessen ID zurück
    .request('GET', api('/books'))
    .then((res) => (res.body as { id: number; available: boolean }[]).find((b) => b.available)!.id);
