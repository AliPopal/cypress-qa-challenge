import { authPage } from '../../pages/AuthPage';
import { homePage } from '../../pages/HomePage';
import { createUserViaApi } from '../../support/demoblazeApi';
import { DEFAULT_PASSWORD, uniqueUsername } from '../../support/testData';

describe('Authentifizierung: positive und negative Faelle', () => {
  const existingUser = uniqueUsername('qa_existing');
  let alertStub: Cypress.Agent<sinon.SinonStub>;

  before(() => {
    createUserViaApi(existingUser).its('status').should('eq', 200);
  });

  beforeEach(() => {
    alertStub = cy.stub().as('alert');
    cy.on('window:alert', alertStub);
    homePage.visit();
  });

  it('positiv: Abmelden setzt die Navigation zurueck', () => {
    authPage.logIn(existingUser, DEFAULT_PASSWORD);
    authPage.shouldBeLoggedInAs(existingUser);

    authPage.logOut();
    authPage.shouldBeLoggedOut();
  });

  it('negativ: Login mit falschem Passwort wird abgelehnt', () => {
    authPage.logIn(existingUser, 'falsches-passwort');

    cy.get('@alert').should('have.been.calledWith', 'Wrong password.');
    cy.get('#nameofuser').should('not.be.visible');
  });

  it('negativ: Login mit unbekanntem Benutzer wird abgelehnt', () => {
    authPage.logIn(uniqueUsername('qa_unknown'), DEFAULT_PASSWORD);

    cy.get('@alert').should('have.been.calledWith', 'User does not exist.');
  });

  it('negativ: Registrierung mit bereits vergebenem Namen schlaegt fehl', () => {
    authPage.signUp(existingUser, DEFAULT_PASSWORD);

    cy.get('@alert').should('have.been.calledWith', 'This user already exist.');
  });
});
