export class ProductPage {
  /** Liest den Preis aus dem Text "$360 *includes tax". */
  getPrice(): Cypress.Chainable<number> {
    return cy
      .get('.price-container')
      .invoke('text')
      .then((text) => Number(/\$(\d+(?:\.\d+)?)/.exec(text)![1]));
  }

  addToCart(): void {
    const alertStub = cy.stub().as('addToCartAlert');
    cy.on('window:alert', alertStub);
    cy.intercept('POST', '**/addtocart').as('addToCart');

    cy.contains('a.btn-success', 'Add to cart').click();

    cy.wait('@addToCart').its('response.statusCode').should('eq', 200);
    cy.get('@addToCartAlert').should('have.been.calledWith', 'Product added');
  }
}

export const productPage = new ProductPage();
