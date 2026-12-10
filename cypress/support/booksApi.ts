const api = (path: string) => `${Cypress.env('apiUrl')}${path}`;

export const apiUrl = api;

/** Registriert einen neuen API-Client mit eindeutiger E-Mail und liefert den Access Token. */
export const registerClient = (): Cypress.Chainable<string> =>
  cy
    .request('POST', api('/api-clients'), {
      clientName: 'QA Tester',
      clientEmail: `qa.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`,
    })
    .then((res) => res.body.accessToken as string);

export const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Liefert die ID eines Buchs, das aktuell bestellbar ist (der Bestand der Demo-API aendert sich). */
export const findAvailableBookId = (): Cypress.Chainable<number> =>
  cy
    .request('GET', api('/books'))
    .then((res) => (res.body as { id: number; available: boolean }[]).find((b) => b.available)!.id);
