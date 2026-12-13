export class ProductPage {
  // Liest den Preis aus <h3 class="price-container">$360<small>...</h3>
  // und gibt ihn als Zahl zurück
  getPrice(): Cypress.Chainable<number> {
    // return steht oben, weil dort die Cypress-Kette startet
    // Cypress arbeitet die Kette von oben nach unten ab:
    // Element holen → Text lesen → Zahl aus Text machen
    return cy
      .get('.price-container')
      .invoke('text')
      // Extrahiert den Betrag nach dem Dollarzeichen und wandelt ihn in eine Zahl um
      .then((text) => Number(/\$(\d+(?:\.\d+)?)/.exec(text)![1]));
  }

  // Fügt das Produkt zum Warenkorb hinzu und prüft Request-Status sowie Alert-Text
  addToCart(): void {
    // eine funktion, die einfach nur mitprotokolliert, damit später @addToCartAlert getestet werden kann
    const alertStub = cy.stub().as('addToCartAlert');
    // catched das Popup und merkt sich den übergebenen Text
    cy.once('window:alert', alertStub);
    // Richtet einen Beobachter für den POST-Request an '*/addtocart' ein, bevor er gesendet wird,
    // damit der Test auf die Antwort warten kann, siehe unten statuscode 200
    cy.intercept('POST', '**/addtocart').as('addToCart');
    // Klickt auf den "Add to cart"-Button auf der Produktseite
    cy.contains('a.btn-success', 'Add to cart').click();
    // Wartet auf die Serverantwort und prüft auf HTTP-Status 200
    cy.wait('@addToCart').its('response.statusCode').should('eq', 200);
    // Prüft, ob das PopUp mit "Product added" (mit oder ohne Punkt) aufgerufen wurde
    cy.get('@addToCartAlert').should('have.been.called');
    cy.get('@addToCartAlert').its('firstCall.args.0').should('match', /^Product added\.?$/);
  }
}

export const productPage = new ProductPage();
