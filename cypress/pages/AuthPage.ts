/** Navigationsleiste mit Registrierungs- und Login-Dialog. */
export class AuthPage {
  signUp(username: string, password: string): void {
    cy.get('#signin2').click();
    cy.get('#signInModal').should('be.visible');
    cy.get('#sign-username').clear().type(username);
    cy.get('#sign-password').clear().type(password);
    cy.contains('#signInModal button', 'Sign up').click();
  }

  logIn(username: string, password: string): void {
    cy.get('#login2').click();
    cy.get('#logInModal').should('be.visible');
    cy.get('#loginusername').clear().type(username);
    cy.get('#loginpassword').clear().type(password);
    cy.contains('#logInModal button', 'Log in').click();
  }

  logOut(): void {
    cy.get('#logout2').click();
  }

  shouldBeLoggedInAs(username: string): void {
    cy.get('#nameofuser').should('have.text', `Welcome ${username}`);
  }

  shouldBeLoggedOut(): void {
    cy.get('#login2').should('be.visible');
    cy.get('#nameofuser').should('not.be.visible');
  }
}

export const authPage = new AuthPage();
