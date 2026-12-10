import { apiUrl, authHeader, findAvailableBookId, registerClient } from '../../support/booksApi';

describe('API: Bestellungen', () => {
  let token: string;
  let bookId: number;

  before(() => {
    registerClient().then((t) => (token = t));
    findAvailableBookId().then((id) => (bookId = id));
  });

  it('positiv: Bestellung anlegen, lesen, aendern und loeschen', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId, customerName: 'Erika Beispiel' },
    }).then((created) => {
      expect(created.status).to.eq(201);
      expect(created.body.created).to.eq(true);
      const orderUrl = apiUrl(`/orders/${created.body.orderId}`);

      cy.request({ url: orderUrl, headers: authHeader(token) }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.include({ bookId, customerName: 'Erika Beispiel' });
      });

      cy.request({
        method: 'PATCH',
        url: orderUrl,
        headers: authHeader(token),
        body: { customerName: 'Max Muster' },
      })
        .its('status')
        .should('eq', 204);

      cy.request({ url: orderUrl, headers: authHeader(token) })
        .its('body.customerName')
        .should('eq', 'Max Muster');

      cy.request({ method: 'DELETE', url: orderUrl, headers: authHeader(token) })
        .its('status')
        .should('eq', 204);

      cy.request({ url: orderUrl, headers: authHeader(token), failOnStatusCode: false })
        .its('status')
        .should('eq', 404);
    });
  });

  it('positiv: neue Bestellung taucht in der Liste auf', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId, customerName: 'Listen Test' },
    }).then((created) => {
      cy.request({ url: apiUrl('/orders'), headers: authHeader(token) }).then((res) => {
        const ids = (res.body as { id: string }[]).map((o) => o.id);
        expect(ids).to.include(created.body.orderId);
      });
    });
  });

  it('negativ: Bestellung ohne Token liefert 401', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      body: { bookId, customerName: 'Ohne Token' },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 401);
  });

  it('negativ: ungueltiger Token liefert 401', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader('ungueltig'),
      body: { bookId, customerName: 'Falscher Token' },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 401);
  });

  it('negativ: ungueltige bookId liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId: 9999, customerName: 'Fehlerfall' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.error).to.contain('bookId');
    });
  });

  it('negativ: fehlender customerName liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.error).to.contain('customer name');
    });
  });

  it('negativ: nicht vorraetiges Buch (id 2) liefert 404', () => {
    cy.request('GET', apiUrl('/books/2')).then((book) => {
      // Nur pruefen, solange das Buch tatsaechlich nicht verfuegbar ist.
      if (book.body.available) return;
      cy.request({
        method: 'POST',
        url: apiUrl('/orders'),
        headers: authHeader(token),
        body: { bookId: 2, customerName: 'Ausverkauft' },
        failOnStatusCode: false,
      })
        .its('status')
        .should('eq', 404);
    });
  });
});
