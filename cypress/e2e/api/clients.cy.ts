import { apiUrl } from '../../support/booksApi';

describe('API: Client-Registrierung', () => {
  const email = `qa.client.${Date.now()}@example.com`;

  it('positiv: Registrierung liefert 201 und einen Token', () => {
    cy.request('POST', apiUrl('/api-clients'), { clientName: 'QA Tester', clientEmail: email }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body.accessToken).to.be.a('string').and.not.be.empty;
    });
  });

  it('negativ: dieselbe E-Mail ein zweites Mal liefert 409', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/api-clients'),
      body: { clientName: 'QA Tester', clientEmail: email },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(409);
    });
  });

  it('negativ: fehlende E-Mail liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/api-clients'),
      body: { clientName: 'QA Tester' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
    });
  });
});
