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
  // Eindeutigen Benutzernamen generieren, damit Registrierung bei jedem Testlauf funktioniert
  const username = uniqueUsername();
  // Drei Testprodukte
  const selected = [PRODUCTS.phone1, PRODUCTS.phone2, PRODUCTS.phone3];
  // Speichert die Einzelpreise (Produktname --> Preis)
  const prices: Record<string, number> = {};

  it('1. erstellt ein Kundenkonto', () => {
    // Mit dem cy.stub() fängt man das Alert-Event ab
    const alertStub = cy.stub().as('signUpAlert');
    // Verbindet den Beobachter mit dem Browser-Popup, damit der Text beim oeffnen gespeichert wird
    cy.on('window:alert', alertStub);
    // Startseite oeffnen und neuen Benutzer registrieren
    homePage.visit();
    authPage.signUp(username, DEFAULT_PASSWORD);
    // pruefung ob das popup fenster die korrekte Meldung ausgibt
    cy.get('@signUpAlert').should('have.been.calledWith', 'Sign up successful.');
  });

  it('2. meldet den Benutzer an', () => {
    // Startseite öffnen, mit dem zuvor erstellten Konto anmelden und Login-Status prüfen
    homePage.visit();
    authPage.logIn(username, DEFAULT_PASSWORD);
    authPage.shouldBeLoggedInAs(username);
  });

  it('3. legt drei Produkte in den Warenkorb', () => {
    // Geht jedes einzelne Produkt aus dem Array 'selected' nacheinander durch
    selected.forEach((productName) => {
      homePage.visit();
      homePage.openProduct(productName);
      productPage.getPrice().then((price) => {
        prices[productName] = price;
      });
      productPage.addToCart();
    });
  });

  it('4. prueft den Gesamtbetrag mit drei Produkten', () => {
    // Es wird zunächst der Warenkorb geöffnet und geprüft, ob 3 Produkte enthalten sind
    cartPage.openFromNav();
    cartPage.shouldHaveItems(3);
    // Danach werden die gemerkten Preise der Produkte aus dem Array zu einem Gesamtbetrag summiert (reduced)
    const expected = selected.reduce((sum, productName) => sum + prices[productName], 0);
    // Prüft, ob die Summe mit dem angezeigten Gesamtbetrag übereinstimmt
    cartPage.sumOfRowPrices().should('eq', expected);
    cartPage.shouldShowTotal(expected);
  });

  it('5. loescht ein Produkt', () => {
    // Das zweite Produkt aus dem Warenkorb entfernen und prüfen, ob nur noch 2 Einträge übrig sind
    cartPage.deleteItem(PRODUCTS.phone2);
    cartPage.shouldHaveItems(2);
  });

  it('6. prueft den Gesamtbetrag nach dem Loeschen erneut', () => {
    // Neue Summe der verbleibenden zwei Produkte berechnen und prüfen
    const expected = prices[PRODUCTS.phone1] + prices[PRODUCTS.phone3];
    cartPage.shouldShowTotal(expected);
    // Beobachter einschalten, bevor die Seite neu geladen wird, um den internen POST-Request
    // von Demoblaze abzufangen
    cy.intercept('POST', '**/viewcart').as('viewCartReload');
    // Seite neuladen (löst im Hintergrund den internen POST /viewcart von Demoblaze aus)
    cy.reload();
    // Warten, bis der interne POST-Request abgeschlossen ist und die Warenkorbdaten geladen wurden
    cy.wait('@viewCartReload');
    cartPage.shouldHaveItems(2);
    cartPage.shouldShowTotal(expected);
  });

  it('7. gibt die Bestellung auf', () => {
    const expected = prices[PRODUCTS.phone1] + prices[PRODUCTS.phone3];
    cy.url().should('include', 'cart.html');
    // Beobachter einschalten für den internen POST-Request
    cy.intercept('POST', '**/deletecart').as('deleteCart');
    cartPage.openOrderDialog();
    // Nutzt die in testData.ts hinterlegten Bestelldaten aus ORDER_FORM in testdata
    cartPage.fillOrderForm(ORDER_FORM);
    cartPage.submitOrder();
    // Warten bis die interne POST-Request von Demoblaze abgeschlossen ist
    cy.wait('@deleteCart');
    // Popup fenster prüfen auf Erfolgsmeldung, Gesamtbetrag und Kundennamen
    cy.get('.sweet-alert').should('be.visible').and('contain.text', 'Thank you for your purchase!');
    cy.get('.sweet-alert').should('contain.text', `Amount: ${expected} USD`);
    cy.get('.sweet-alert').should('contain.text', `Name: ${ORDER_FORM.name}`);
    // Bestätigung mit "OK" schließen und prüfen, dass das Popup geschlossen ist
    cy.contains('.sweet-alert button', 'OK').should('be.visible').click();
    cy.get('.sweet-alert').should('not.be.visible');
  });
});
