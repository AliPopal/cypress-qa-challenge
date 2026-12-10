# Cypress QA Challenge

UI-Tests gegen https://www.demoblaze.com und API-Tests gegen die Simple Books API (https://simple-books-api.click). Umsetzung mit Cypress und TypeScript, Ausfuehrung in GitHub Actions.

## Voraussetzungen

Node.js 20 oder neuer.

## Ausfuehrung

```bash
npm install
npm test            # alle Tests
npm run test:ui     # nur UI
npm run test:api    # nur API
npm run cy:open     # interaktiv
npm run typecheck
```

Der HTML-Report liegt nach einem Lauf unter `cypress/reports/index.html`.

## Struktur

```
.github/workflows/tests.yml   CI mit zwei parallelen Jobs (UI, API)
cypress/e2e/ui/               UI-Specs
cypress/e2e/api/              API-Specs
cypress/pages/                Page Objects (Auth, Home, Product, Cart)
cypress/support/              Testdaten und API-Helfer
```

## Testfaelle

### UI (demoblaze)

| Spec | Fall |
|---|---|
| purchase-flow | 1 Konto erstellen, 2 Login, 3 drei Produkte in den Warenkorb, 4 Betrag pruefen, 5 Produkt loeschen, 6 Betrag erneut pruefen, 7 Bestellung aufgeben |
| auth | positiv: Logout; negativ: falsches Passwort, unbekannter Benutzer, doppelte Registrierung |
| shop-extras | positiv: Kategoriefilter, Kontaktformular; negativ: Bestellung ohne Name und Kreditkarte |

### API (Simple Books API)

| Spec | Fall |
|---|---|
| books | positiv: Status, Filter, Einzelbuch; negativ: limit > 20, ungueltiger type, unbekannte ID |
| clients | positiv: Registrierung; negativ: doppelte E-Mail, fehlende E-Mail |
| orders | positiv: Lebenszyklus (anlegen, lesen, aendern, loeschen), Liste; negativ: kein Token, ungueltiger Token, ungueltige bookId, fehlender Name, nicht vorraetiges Buch |

## Entwurfsentscheidungen

- Page Object Model fuer die UI-Tests, damit Selektoren an einer Stelle liegen.
- Erwartete Betraege werden aus den Preisen der Produktseiten berechnet, nicht hartcodiert. Preisaenderungen auf der Seite brechen die Tests nicht.
- Der Kaufablauf nutzt `testIsolation: false`, weil die Schritte aufeinander aufbauen. Jeder Schritt bleibt ein eigener Test.
- Benutzernamen und E-Mails sind pro Lauf eindeutig. Die Tests koennen wiederholt und parallel laufen.
- Die API-Tests waehlen eine aktuell verfuegbare Buch-ID, da sich der Bestand der Demo-API aendert.
- Im CI-Lauf gibt es einen Retry, weil die oeffentliche Demo-Seite gelegentlich langsam antwortet.
- Bei Fehlern werden Screenshots, Videos und der HTML-Report als Workflow-Artefakte hochgeladen.

## Bekannte Grenzen

Beide Zielsysteme sind oeffentliche Demos ohne Verfuegbarkeitszusage. Die Meldungstexte der UI (z. B. "This user already exist.") entsprechen dem aktuellen Stand der Seite.
