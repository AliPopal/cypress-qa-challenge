import { authPage } from '../../pages/AuthPage';
import { cartPage } from '../../pages/CartPage';
import { homePage } from '../../pages/HomePage';
import { productPage } from '../../pages/ProductPage';
import { DEFAULT_PASSWORD, ORDER_FORM, PRODUCTS, uniqueUsername } from '../../support/testData';

/**
 * Aufgabe Teil 1, Schritte 1 bis 7 als zusammenhaengender Ablauf.
 * Die Schritte bauen aufeinander auf (Konto -> Login -> Warenkorb -> Bestellung),
 * daher ist die Testisolation hier bewusst abgeschaltet. Jeder Schritt bleibt ein eigener Test.
 */
describe('Einkaufsablauf: Konto, Login, Warenkorb, Bestellung', { testIsolation: false }, () => {
  const username = uniqueUsername();
  const selected = [PRODUCTS.phone1, PRODUCTS.phone2, PRODUCTS.phone3];
  const prices: Record<string, number> = {};

  it('1. erstellt ein Kundenkonto', () => {
    const alertStub = cy.stub().as('signUpAlert');
    cy.on('window:alert', alertStub);

    homePage.visit();
    authPage.signUp(username, DEFAULT_PASSWORD);

    cy.get('@signUpAlert').should('have.been.calledWith', 'Sign up successful.');
  });

  it('2. meldet den Benutzer an', () => {
    homePage.visit();
    authPage.logIn(username, DEFAULT_PASSWORD);
    authPage.shouldBeLoggedInAs(username);
  });

  it('3. legt drei Produkte in den Warenkorb', () => {
    selected.forEach((name) => {
      homePage.visit();
      homePage.openProduct(name);
      productPage.getPrice().then((price) => {
        prices[name] = price;
      });
      productPage.addToCart();
    });
  });

  it('4. prueft den Gesamtbetrag mit drei Produkten', () => {
    cartPage.visit();
    cartPage.shouldHaveItems(3);

    const expected = selected.reduce((sum, name) => sum + prices[name], 0);
    cartPage.sumOfRowPrices().should('eq', expected);
    cartPage.shouldShowTotal(expected);
  });

  it('5. loescht ein Produkt', () => {
    cartPage.deleteItem(PRODUCTS.phone2);
    cartPage.shouldHaveItems(2);
  });

  it('6. prueft den Gesamtbetrag nach dem Loeschen erneut', () => {
    const expected = prices[PRODUCTS.phone1] + prices[PRODUCTS.phone3];
    cartPage.shouldShowTotal(expected);
    // Gegenprobe nach Neuladen: Der Server-Stand muss zur Anzeige passen.
    cy.reload();
    cartPage.shouldHaveItems(2);
    cartPage.shouldShowTotal(expected);
  });

  it('7. gibt die Bestellung auf', () => {
    const expected = prices[PRODUCTS.phone1] + prices[PRODUCTS.phone3];

    cartPage.openOrderDialog();
    cartPage.fillOrderForm(ORDER_FORM);
    cartPage.submitOrder();

    cy.get('.sweet-alert').should('be.visible').and('contain.text', 'Thank you for your purchase!');
    cy.get('.sweet-alert').should('contain.text', `Amount: ${expected} USD`);
    cy.get('.sweet-alert').should('contain.text', `Name: ${ORDER_FORM.name}`);

    cy.contains('.sweet-alert button', 'OK').click();
    cy.url().should('match', /index\.html$/);
  });
});
