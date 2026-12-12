// Importiert eine Hilfsfunktion, die an die Basis-URL der API den jeweiligen Pfad anhängt,
// damit die URL nicht in jedem Test wiederholen muss.
import { apiUrl } from '../../support/booksApi';

// Fasst alle Testfälle zur Statusabfrage und Büchersuche unter einer gemeinsamen Überschrift im Test-Report zusammen
describe('API: Status und Buecher', () => {
  it('positiv: /status meldet OK', () => {
  // schickt eine HTTP-GET-Anfrage an den Endpunkt /status
    cy.request({
          method: 'GET',
          url: apiUrl('/status'),
        }).then((response) => {
          expect(response.status).to.eq(200);
          expect(response.body).to.deep.eq({ status: 'OK' });
        });
      });

  it('positiv: /books mit limit und type liefert passende Treffer', () => {
  // Fragt gefilterte Bücher ab siehe type und limit; es wird eine Obergrenze festgelegt
    cy.request({
          method: 'GET',
          url: apiUrl('/books?type=fiction&limit=2'),
        }).then((response) => {
      // Prüft Status
      expect(response.status).to.eq(200);
      // prüft Array Länge ob diese zwischen 1 und 2 liegt
      // es werden Treffer gefunden, aber niemals mehr als das gesetzte Limit
      expect(response.body).to.have.length.within(1, 2);
      // Jedes zurückgegebene Buch wird durchgegangen und es wird geprüft
      // ob wirklich jedes einzelne Buch den Typ 'fiction' hat.
      response.body.forEach((book: { type: string }) => expect(book.type).to.eq('fiction'));
    });
  });

  it('positiv: einzelnes Buch enthaelt die erwarteten Felder', () => {
    // Ruft gezielt das Buch mit der ID 1 ab
    cy.request({
          method: 'GET',
          url: apiUrl('/books/1'),
        }).then((response) => {
          expect(response.status).to.eq(200);
      // prüft ob alle Pflicht Daten im JSON vorhanden sind
      expect(response.body).to.include.keys('id', 'name', 'author', 'type', 'price', 'available');
      // prüft ob die zurückgegebene ID 1 ist
      expect(response.body.id).to.eq(1);
    });
  });

  // Mit failOnStatusCode: false wird ein Fehler erwartet und geprüft
  it('negativ: limit ueber 20 wird abgelehnt', () => {
  // Laut Doku maximal limit=20 hier wird limit=21 gesetzt
    cy.request({
          method: 'GET',
          url: apiUrl('/books?limit=21'),
          failOnStatusCode: false,
        }).then((response) => {
    // Erwartet wird Status 400
      expect(response.status).to.eq(400);
      // und es wird eine Fehlermeldung erwartet die das Wort 'limit' enthält
      expect(response.body.error).to.contain('limit');
    });
  });

  it('negativ: ungueltiger type wird abgelehnt', () => {
  // Die API kennt nur fiction oder non-fiction hier wird 'action' als type geschickt
    cy.request({
          method: 'GET',
          url: apiUrl('/books?type=action'),
          failOnStatusCode: false,
        }).then((response) => {
      // Erwartet wird Status 400 (Bad Request)
      expect(response.status).to.eq(400);
      // und eine Fehlermeldung mit dem Wort type
      expect(response.body.error).to.contain('type');
    });
  });

  it('negativ: unbekannte Buch-ID liefert 404', () => {
  // Fragt eine Buch-ID ab, die nicht existiert (9999)
    cy.request({
          method: 'GET',
          url: apiUrl('/books/9999'),
          failOnStatusCode: false,
        }).then((response) => {
    // erwartet Fehlerstatus 404
      expect(response.status).to.eq(404);
    });
  });
});
