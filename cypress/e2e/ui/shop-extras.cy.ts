import { cartPage } from '../../pages/CartPage';
import { homePage } from '../../pages/HomePage';
import { productPage } from '../../pages/ProductPage';
import { ORDER_FORM, PRODUCTS } from '../../support/testData';

describe('Shop: Zusatztests', () => {
  beforeEach(() => {
    const alertStub = cy.stub().as('alert');
    cy.on('window:alert', alertStub);
  });

  it('positiv: Kategoriefilter "Laptops" zeigt nur Laptops', () => {
    homePage.visit();
    homePage.selectCategory('Laptops');

    cy.contains('#tbodyid .card-title a', PRODUCTS.laptop).should('be.visible');
    cy.contains('#tbodyid .card-title a', PRODUCTS.phone1).should('not.exist');
  });

  it('positiv: Kontaktformular kann abgeschickt werden', () => {
    homePage.visit();
    homePage.openContactDialog();

    cy.get('#recipient-email').type('qa@example.com');
    cy.get('#recipient-name').type('QA Tester');
    cy.get('#message-text').type('Testnachricht aus Cypress');
    cy.contains('#exampleModal button', 'Send message').click();

    cy.get('@alert').should('have.been.calledWith', 'Thanks for the message!!');
  });

  it('negativ: Bestellung ohne Name und Kreditkarte wird abgelehnt', () => {
    homePage.visit();
    homePage.openProduct(PRODUCTS.phone1);
    productPage.addToCart();

    cartPage.visit();
    cartPage.shouldHaveItems(1);
    cartPage.openOrderDialog();
    cartPage.fillOrderForm({ country: ORDER_FORM.country, city: ORDER_FORM.city });
    cartPage.submitOrder();

    cy.get('@alert').should('have.been.calledWith', 'Please fill out Name and Creditcard.');
    cy.get('.sweet-alert').should('not.exist');
  });
});
