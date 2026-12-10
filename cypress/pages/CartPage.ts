import { ORDER_FORM } from '../support/testData';

type OrderForm = typeof ORDER_FORM;

export class CartPage {
  visit(): void {
    cy.visit('/cart.html');
  }

  openFromNav(): void {
    cy.get('#cartur').click();
    cy.url().should('include', 'cart.html');
  }

  rows() {
    return cy.get('#tbodyid tr');
  }

  /** Summe der Einzelpreise aus der Tabelle (Spalte "Price"). */
  sumOfRowPrices(): Cypress.Chainable<number> {
    return cy.get('#tbodyid tr td:nth-child(3)').then(($cells) =>
      [...$cells].reduce((sum, cell) => sum + Number(cell.textContent), 0),
    );
  }

  shouldHaveItems(count: number): void {
    this.rows().should('have.length', count);
  }

  /** Prueft den angezeigten Gesamtbetrag gegen einen erwarteten Wert. */
  shouldShowTotal(expected: number): void {
    cy.get('#totalp').should('have.text', String(expected));
  }

  deleteItem(name: string): void {
    cy.intercept('POST', '**/deleteitem').as('deleteItem');
    cy.contains('#tbodyid tr', name).contains('a', 'Delete').click();
    cy.wait('@deleteItem');
    cy.contains('#tbodyid tr', name).should('not.exist');
  }

  openOrderDialog(): void {
    cy.contains('button', 'Place Order').click();
    cy.get('#orderModal').should('be.visible');
  }

  fillOrderForm(data: Partial<OrderForm>): void {
    const fields: Record<keyof OrderForm, string> = {
      name: '#name',
      country: '#country',
      city: '#city',
      card: '#card',
      month: '#month',
      year: '#year',
    };
    (Object.keys(data) as (keyof OrderForm)[]).forEach((key) => {
      cy.get(fields[key]).clear().type(data[key]!);
    });
  }

  submitOrder(): void {
    cy.contains('#orderModal button', 'Purchase').click();
  }
}

export const cartPage = new CartPage();
