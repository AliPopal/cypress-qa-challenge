import { apiUrl } from '../../support/booksApi';

describe('API: Status und Buecher', () => {
  it('positiv: /status meldet OK', () => {
    cy.request('GET', apiUrl('/status')).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.deep.eq({ status: 'OK' });
    });
  });

  it('positiv: /books mit limit und type liefert passende Treffer', () => {
    cy.request('GET', apiUrl('/books?type=fiction&limit=2')).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.length.within(1, 2);
      res.body.forEach((book: { type: string }) => expect(book.type).to.eq('fiction'));
    });
  });

  it('positiv: einzelnes Buch enthaelt die erwarteten Felder', () => {
    cy.request('GET', apiUrl('/books/1')).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.include.keys('id', 'name', 'author', 'type', 'price', 'available');
      expect(res.body.id).to.eq(1);
    });
  });

  it('negativ: limit ueber 20 wird abgelehnt', () => {
    cy.request({ url: apiUrl('/books?limit=21'), failOnStatusCode: false }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.error).to.contain('limit');
    });
  });

  it('negativ: ungueltiger type wird abgelehnt', () => {
    cy.request({ url: apiUrl('/books?type=foo'), failOnStatusCode: false }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.error).to.contain('type');
    });
  });

  it('negativ: unbekannte Buch-ID liefert 404', () => {
    cy.request({ url: apiUrl('/books/9999'), failOnStatusCode: false }).then((res) => {
      expect(res.status).to.eq(404);
    });
  });
});
