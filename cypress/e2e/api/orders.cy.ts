// Lädt vier Hilfsfunktionen
import { apiUrl, authHeader, findAvailableBookId, registerClient } from '../../support/booksApi';

describe('API: Bestellungen', () => {
  let token: string;
  let bookId: number;

// Läuft einmalig vor dem ersten Test
  before(() => {
      // registriert den client und speichert token (token wird vom JSON ausgelesen)
      registerClient().then((generatedToken) => {
        token = generatedToken;
      });
      // sucht ein verfügbares Buch (bookId --> wird vom JSON ausgelesen)
      findAvailableBookId().then((availableId) => {
        bookId = availableId;
      });
    });

  it('positiv: Bestellung anlegen, lesen, aendern und loeschen', () => {
  // neue Bestellung mit token und dem definierten body wird angelegt
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId, customerName: 'Erika Beispiel' },
    }).then((createdResponse) => {
      expect(createdResponse.status).to.eq(201);
      expect(createdResponse.body.created).to.eq(true);

      // Baut mit der zurückgegebenen orderId die URL für die Bestellung
      // orderId wird vom JSON ausgelesen
      const orderUrl = apiUrl(`/orders/${createdResponse.body.orderId}`);

      cy.request({
      // Ruft die neu angelegte Bestellung ab und prüft Status
      // sowie ob bookId und customerName übereinstimmen
              method: 'GET',
              url: orderUrl,
              headers: authHeader(token),
            }).then((getResponse) => {
              expect(getResponse.status).to.eq(200);
              expect(getResponse.body).to.include({ bookId, customerName: 'Erika Beispiel' });
            });

      // Ändert den Kundennamen der Bestellung und prüft Status 204
      cy.request({
              method: 'PATCH',
              url: orderUrl,
              headers: authHeader(token),
              body: { customerName: 'Max Muster' },
            }).then((patchResponse) => {
              expect(patchResponse.status).to.eq(204);
            });

      // Liest die Bestellung erneut aus und kontrolliert ob,
      // 'Max Muster' gespeichert ist
      cy.request({
              method: 'GET',
              url: orderUrl,
              headers: authHeader(token),
            }).then((updatedResponse) => {
              expect(updatedResponse.body.customerName).to.eq('Max Muster');
            });

      cy.request({
      // Löscht die Bestellung und prüft Status (No Content)
              method: 'DELETE',
              url: orderUrl,
              headers: authHeader(token),
            }).then((deleteResponse) => {
              expect(deleteResponse.status).to.eq(204);
            });

      cy.request({
      // prüft ob die eben gelöschte Bestellung nun aufffindbar ist
              method: 'GET',
              url: orderUrl,
              headers: authHeader(token),
              failOnStatusCode: false,
            }).then((afterDeleteResponse) => {
              expect(afterDeleteResponse.status).to.eq(404);
            });
         });
      });

  it('positiv: neue Bestellung taucht in der Liste auf', () => {
    cy.request({
      // Legt mit POST /orders eine Bestellung ('Listen Test') an.
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      body: { bookId, customerName: 'Listen Test' },
    }).then((createdResponse) => {
      cy.request({
              // Ruft per GET /orders alle Bestellungen ab
              method: 'GET',
              url: apiUrl('/orders'),
              headers: authHeader(token),
            }).then((listResponse) => {
              const ids = (listResponse.body as
              // zieht mit .map((order) => order.id) alle Order-IDs in ein Array
              { id: string }[]).map((order) => order.id);
              // prüft ob die neue ID enthalten, welche im body definiert ist
              // enthalten ist
              expect(ids).to.include(createdResponse.body.orderId);
            });
          });
        });

  it('negativ: Bestellung ohne Token liefert 401', () => {
    cy.request({
      // ohne Token wird die Abfrage geschickt also ohne header
      method: 'POST',
      url: apiUrl('/orders'),
      body: { bookId, customerName: 'Ohne Token' },
      failOnStatusCode: false,
    }).then((response) => {
            expect(response.status).to.eq(401);
          });
        });

  it('negativ: ungueltiger Token liefert 401', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      // ein ungueltiger Token wird geschickt
      headers: authHeader('ungueltig'),
      body: { bookId, customerName: 'ungueltiger Token' },
      failOnStatusCode: false,
    }).then((response) => {
            expect(response.status).to.eq(401);
          });
        });

  it('negativ: ungueltige bookId liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      // eine nicht existierende bookId wird hinterlegt
      body: { bookId: 9999, customerName: 'ungueltige BookID' },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
      // sicherstellung das die 400-Antwort wegen der ungültigen bookId kommt
      expect(response.body.error).to.contain('bookId');
    });
  });

  it('negativ: fehlender customerName liefert 400', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/orders'),
      headers: authHeader(token),
      // fehlender customerName
      body: { bookId },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.contain('customer name');
    });
  });

  it('negativ: nicht vorraetiges Buch (id 2) liefert 404', () => {
    cy.request({
          method: 'GET',
          url: apiUrl('/books/2'),
        }).then((bookResponse) => {
      // Falls Buch 2 verfügbar sein sollte, bricht der Test sauber ab
      // falls nicht gehen wir in den request Teil
      if (bookResponse.body.available) return;
      // Versuch, ein nicht vorrätiges Buch zu bestellen, soll mit 404 abgewiesen werden
      cy.request({
              method: 'POST',
              url: apiUrl('/orders'),
              headers: authHeader(token),
              body: { bookId: 2, customerName: 'Ausverkauft' },
              failOnStatusCode: false,
            }).then((response) => {
              expect(response.status).to.eq(404);
            });
          });
        });
      });