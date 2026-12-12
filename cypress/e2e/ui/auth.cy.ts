// Page Objects (authPage, homePage): Kapseln die Oberflächen-Aktionen
// (z. B. Felder ausfüllen, Buttons klicken) und Prüfungen, damit keine CSS-Selektoren im Test verstreut sind
import { authPage } from '../../pages/AuthPage';
import { homePage } from '../../pages/HomePage';
// Hilfsfunktion, die einen Test-User direkt über die Demoblaze-Backend-API anlegt
// (man muss sich  nicht mehr jedes Mal über das UI-Formular erneut registrieren)
import { createUserViaApi } from '../../support/demoblazeApi';
// Liefert ein Standard-Passwort und erzeugt mit einem Zeitstempel eindeutige Benutzernamen
// , damit die Tests auch bei wiederholten Durchläufen nicht an bereits vergebenen Namen scheitern
import { DEFAULT_PASSWORD, uniqueUsername } from '../../support/testData';

describe('Authentifizierung: positive und negative Faelle', () => {
  // Erzeugt bei jedem Testlauf einen garantiert neuen, eindeutigen Benutzernamen
  // indem an 'qa_existing' ein aktueller Zeitstempel hinzugefügt wird
  // (dies ist nötig, weil Demoblaze eine öffentliche Testseite ist und ansonsten
  //  bei einem festen Namen der Test nach jedem zweiten Test Durchlauf fehlschlagen würde)
  const existingUser = uniqueUsername('qa_existing');
  // Platzhalter für das Werkzeug, das Browser-Popups (Alerts) abfängt, damit wir ihren Text prüfen können
  let alertStub: Cypress.Agent<sinon.SinonStub>;

  // Läuft einmalig vor allen Tests und legt existingUser an, damit die nachfolgenden
  // Login- und Duplikat-Tests einen garantiert existierenden Account haben.
  before(() => {
    createUserViaApi(existingUser).its('status').should('eq', 200);
  });
  // Läuft vor jedem einzelnen it(...)-Test
  beforeEach(() => {
    // Mit dem cy.stub() fängt man das Alert-Event ab
    alertStub = cy.stub().as('alert');
    // Fängt das Browser-Popup (window:alert) ab und speichert seinen Text (Cypress schließt es automatisch),
    // damit wir ihn im Test prüfen können
    cy.on('window:alert', alertStub);
    // Öffnet vor jedem Test die Startseite von Demoblaze
    homePage.visit();
  });

  it('positiv: Abmelden setzt die Navigation zurueck', () => {
    // Loggt den zuvor angelegten existingUser über authPage.logIn() ein
    authPage.logIn(existingUser, DEFAULT_PASSWORD);
    // Prüft über authPage.shouldBeLoggedInAs(existingUser),
    // ob in der Navigationsleiste z. B. "Welcome qa_existing_..." erscheint.
    authPage.shouldBeLoggedInAs(existingUser);
    // Klickt auf Log out (authPage.logOut()) wieder im Ausgangszustand
    authPage.logOut();
    // User sollte ausgeloggt sein
    authPage.shouldBeLoggedOut();
  });

  it('negativ: Login mit falschem Passwort wird abgelehnt', () => {
    // Versucht sich mit existingUser, aber falschem Passwort einzuloggen
    authPage.logIn(existingUser, 'falsches-passwort');
    // prüft, ob das abgefangene Browser-Alert genau den Text 'Wrong password.' ausgegeben hat
    cy.get('@alert').should('have.been.calledWith', 'Wrong password.');
    // stellt zusätzlich sicher, dass kein Benutzername in der
    // Navigationsleiste angezeigt wird (also wirklich kein Login stattgefunden hat)
    cy.get('#nameofuser').should('not.be.visible');
  });

  it('negativ: Login mit unbekanntem Benutzer wird abgelehnt', () => {
    // Erzeugt einen frisch generierten, nicht existierenden Usernamen (uniqueUsername('qa_unknown'))
    // und versucht den Login.
    authPage.logIn(uniqueUsername('qa_unknown'), DEFAULT_PASSWORD);
    // Erwartet wird das Browser-Alert 'User does not exist.'
    cy.get('@alert').should('have.been.calledWith', 'User does not exist.');
  });

  it('negativ: Registrierung mit bereits vergebenem Namen schlaegt fehl', () => {
    // Versucht, existingUser ein zweites Mal zu registrieren.
    authPage.signUp(existingUser, DEFAULT_PASSWORD);
    // Erwartet das Browser-Alert 'This user already exist.'
    cy.get('@alert').should('have.been.calledWith', 'This user already exist.');
  });
});
