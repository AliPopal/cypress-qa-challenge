// Holt die Standard-Bestelldaten aus testData.ts
import { ORDER_FORM } from '../support/testData';
// genaue Definition, welche Felder eine Bestellung hat (name, country, city, card, month, year)
type OrderForm = typeof ORDER_FORM;

export class CartPage {
  visit(): void {
    cy.intercept('POST', '**/viewcart').as('viewCart');
    // Öffnet die Warenkorb-Seite
    cy.visit('/cart.html');
    cy.wait('@viewCart');
  }

  openFromNav(): void {
    cy.intercept('POST', '**/viewcart').as('viewCart');
    // klickt in der Navigationsleiste auf Cart
    cy.get('#cartur').click();
    // prüfung der URL ob diese cart.html enthält
    cy.url().should('include', 'cart.html');
    cy.wait('@viewCart');
  }

  rows() {
    // Liefert alle Produktzeilen (<tr>) der Warenkorb-Tabelle in #tbodyid
    return cy.get('#tbodyid tr');
  }

  // Gibt einen verkettbaren Cypress-Wert zurück, der am Ende eine Zahl (number) liefert
  sumOfRowPrices(): Cypress.Chainable<number> {
    // Summiert die Einzelpreise aus der 3. Tabellenspalte ("Price")
    return cy.get('#tbodyid tr td:nth-child(3)').then(($cells) =>
      // wandelt jeden Text mit Number() in eine Zahl um und addiert alles mit .reduce()
      [...$cells].reduce((sum, cell) => sum + Number(cell.textContent), 0),
    );
  }

  // Prüft, ob die Anzahl der items auch count entspricht
  shouldHaveItems(count: number): void {
    this.rows().should('have.length', count);
  }

  shouldShowTotal(expected: number): void {
    // prüft ob der Gesamtbeitrag dem erwarteten Wert entspricht
    cy.get('#totalp').should('have.text', String(expected));
  }

  deleteItem(name: string): void {
    // Wartet auf den POST-Request zum Löschen, bevor die nächsten Schritte im Test laufen
    cy.intercept('POST', '**/deleteitem').as('deleteItem');
    // klickt innerhalb des gesuchten Produkts auf delete
    cy.contains('#tbodyid tr', name).contains('a', 'Delete').click();
    // Warten bis Lösch-Request abgeschlossen ist
    cy.wait('@deleteItem');
    // kontrolle, dass das geloeschte Produkt nicht mehr enthalten ist
    cy.contains('#tbodyid tr', name).should('not.exist');
  }

  openOrderDialog(): void {
    //cy.contains('button', 'Place Order').click();
    //cy.get('#orderModal').should('be.visible');
    cy.contains('button', 'Place Order').click();
    /**<div class="modal fade" id="orderModal" tabindex="-1" role="dialog" aria-labelledby="orderModalLabel"
    aria-hidden="true">
    */
    cy.get('#orderModal').should('be.visible');
  }

  // @ Partial<OrderForm>:
  // Macht alle Eigenschaften von OrderForm (name, country, city, card, month, year) optional
  // man kann alle Felder übergeben oder nur einzelne Felder (z. B. { name: 'Max' }
  fillOrderForm(data: Partial<OrderForm>): void {
    // fields: Verknüpft jeden Schlüssel aus OrderForm mit dem passenden CSS-Selektor (#name, #country, ...)
    // Record<keyof OrderForm, string>: Sagt TypeScript, dass jeder Schlüssel aus OrderForm vorhanden sein muss und der
    // Wert dazu jeweils ein string (der CSS-Selektor) ist.
    const fields: Record<keyof OrderForm, string> = {
      name: '#name',
      country: '#country',
      city: '#city',
      card: '#card',
      month: '#month',
      year: '#year',
    };
    // Geht die in data übergebenen Schlüssel (siehe fields) durch, leert das jeweilige Feld und trägt den Wert ein
        (Object.keys(data) as (keyof OrderForm)[]).forEach((key) => {
                  const value = data[key];
                  if (value !== undefined) {
                    cy.get(fields[key])
                      .should('be.visible')
                      .clear()
                      .invoke('val', value)
                      .trigger('input')
                      .trigger('change')
                      .should('have.value', value);
          }
        });
      }

  submitOrder(): void {
    // klick auf den purchase Button
    cy.contains('#orderModal button', 'Purchase').click();
  }
}

export const cartPage = new CartPage();
