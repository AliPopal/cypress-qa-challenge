export class HomePage {
  visit(): void {
    cy.visit('/index.html');
    this.productTitles().should('have.length.greaterThan', 0);
  }

  productTitles() {
    return cy.get('#tbodyid .card-title a');
  }

  selectCategory(name: 'Phones' | 'Laptops' | 'Monitors'): void {
    cy.contains('#itemc', name).click();
  }

  openProduct(name: string): void {
    cy.contains('#tbodyid .card-title a', name).click();
    cy.get('.name').should('have.text', name);
  }

  openContactDialog(): void {
    cy.contains('.nav-link', 'Contact').click();
    cy.get('#exampleModal').should('be.visible');
  }
}

export const homePage = new HomePage();
