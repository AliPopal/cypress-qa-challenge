import { cartPage } from '../../pages/CartPage';
import { homePage } from '../../pages/HomePage';
import { productPage } from '../../pages/ProductPage';
import { ORDER_FORM, PRODUCTS } from '../../support/testData';

// Zusatztests für weitere Shop-Funktionen (Kategoriefilter, Kontaktformular, Pflichtfeld-Validierung)
describe('Shop: Zusatztests', () => {
  beforeEach(() => {
    // Richtet vor jedem Test einen Beobachter ('alert') ein und verbindet ihn mit Browser-Popups,
    // um Alert-Meldungen abzufangen und später prüfen zu können
    const alertStub = cy.stub().as('alert');
    cy.on('window:alert', alertStub);
  });

  it('positiv: Kategoriefilter "Laptops" zeigt nur Laptops', () => {
    // Startseite öffnen und auf die Kategorie "Laptops" klicken, um die Liste zu filtern
    homePage.visit();
    homePage.selectCategory('Laptops');
    // Prüfen, ob nach dem Klick auf "Laptops" das Laptop von testdata sichtbar ist und smartphone nicht mehr gelistet wird
    cy.contains('#tbodyid .card-title a', PRODUCTS.laptop).should('be.visible');
    cy.contains('#tbodyid .card-title a', PRODUCTS.phone1).should('not.exist');
  });

  it('positiv: Kontaktformular kann abgeschickt werden', () => {
    // Startseite öffnen und das Kontakt-Modal aufrufen
    homePage.visit();
    homePage.openContactDialog();
    // Pflichtfelder im Kontaktformular ausfüllen und Nachricht absenden
    cy.get('#recipient-email').type('qa@example.com');
    cy.get('#recipient-name').type('QA Tester');
    cy.get('#message-text').type('Testnachricht aus Cypress');
    cy.contains('#exampleModal button', 'Send message').click();
    // Prüfen, ob das Browser-Popup den erfolgreichen Versand bestätigt
    cy.get('@alert').should('have.been.calledWith', 'Thanks for the message!!');
  });

  it('negativ: Bestellung ohne Name und Kreditkarte wird abgelehnt', () => {
    // Ein Produkt in den Warenkorb legen und den Warenkorb öffnen
    homePage.visit();
    homePage.openProduct(PRODUCTS.phone1);
    productPage.addToCart();

    cartPage.visit();
    cartPage.shouldHaveItems(1);
    // Bestelldialog öffnen aber nur Land und Stadt ausfüllen (Name und Kreditkarte fehlen)
    cartPage.openOrderDialog();
    cartPage.fillOrderForm({ country: ORDER_FORM.country, city: ORDER_FORM.city });
    cartPage.submitOrder();
    // Prüfen, ob die Warnmeldung erscheint und keine Bestellbestätigung (.sweet-alert) geöffnet wird
    cy.get('@alert').should('have.been.calledWith', 'Please fill out Name and Creditcard.');
    cy.get('.sweet-alert').should('not.exist');
  });
});
