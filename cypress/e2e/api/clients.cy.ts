import { apiUrl } from '../../support/booksApi';
// Fasst alle Testfälle zur Registrierung eines API-Clients
// unter einer gemeinsamen Überschrift im Test-Report zusammen
describe('API: Client-Registrierung', () => {
// Erzeugt mithilfe des aktuellen Zeitstempels (Date.now()) bei jedem Testlauf
// eine neue E-Mail-Adresse
  const email = `qa.client.${Date.now()}@example.com`;

  it('positiv: Registrierung liefert 201 und einen Token', () => {
  // Sendet eine HTTP-POST-Anfrage mit Namen und der deklarierten E-Mail-Adresse
  // als JSON-Body an /api-clients und wartet auf die Antwort (response)
    cy.request({
          method: 'POST',
          url: apiUrl('/api-clients'),
          body: { clientName: 'QA Tester', clientEmail: email },
        }).then((response) => {
    // prüft ob der Statuscode 201 zurückgegeben wird
      expect(response.status).to.eq(201);
      // stellt sicher das der Accesstoken nicht leer ist
      expect(response.body.accessToken).to.be.a('string').and.not.be.empty;
    });
  });

  it('negativ: dieselbe E-Mail ein zweites Mal liefert 409', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/api-clients'),
      // sendet die obere E-Mail erneut
      body: { clientName: 'QA Tester', clientEmail: email },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(409);
    });
  });

  it('negativ: fehlende E-Mail liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/api-clients'),
      // Sendet einen POST-Request nur
      // mit clientName, lässt aber das Pflichtfeld clientEmail weg
      body: { clientName: 'QA Tester' },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });
});
