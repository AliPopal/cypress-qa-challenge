/** Navigationsleiste mit Registrierungs- und Login-Dialog. */
export class AuthPage {
  signUp(username: string, password: string): void {
    // Registrierungs-Button klicken: Sucht in der Navigationsleiste
    // das Element mit der HTML-ID signin2 (Sign up) und klickt darauf.
    cy.get('#signin2').click();
    // Auf das Popup-Fenster warten: Wartet, bis das Registrierungs-Dialogfenster (#signInModal) vollständig eingeblendet
    // und sichtbar ist, bevor etwas eingetippt wird
    cy.get('#signInModal').should('be.visible');
    // Benutzernamen eingeben: Sucht das Eingabefeld für den Benutzernamen (#sign-username),
    // leert es vorsichtshalber mit .clear()  und tippt den übergebenen username ein.
    cy.get('#sign-username').clear().type(username);
    // Passwort eingeben: Sucht das Eingabefeld für das Passwort (#sign-password), leert es mit .clear()
    // und tippt das übergebene password ein.
    cy.get('#sign-password').clear().type(password);
    // Über Klasse und sichtbaren Button-Text
    cy.contains('button.btn-primary', 'Sign up').click();
  }

  // dieselbe Logik, wie beim Registrierungsprozess wird für den Login Prozess implementiert
  logIn(username: string, password: string): void {
    cy.get('#login2').click();
    cy.get('#logInModal').should('be.visible');
    cy.get('#loginusername').clear().type(username);
    cy.get('#loginpassword').clear().type(password);
    cy.contains('button.btn-primary', 'Log in').click();
  }

  logOut(): void {
    // Klickt auf den Logout-Link/Button (#logout2) in der Navigationsleiste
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
