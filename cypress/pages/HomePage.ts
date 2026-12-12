export class HomePage {
  visit(): void {
    cy.visit('/index.html');
    // Wartet, bis die dynamisch geladenen Produkte auf der Startseite erscheinen
    // es sollten mehr als 0 Produkte angezeigt werden auf der Homepage
    this.productTitles().should('have.length.greaterThan', 0);
  }

  productTitles() {
  // Liefert alle Produkttitel, die dynamisch über GET /entries in #tbodyid geladen werden
  /**
   $.ajax({
        type: 'GET',
        url: API_URL + '/entries',
        success: function (data) {
          // alert(JSON.stringify(data));
          // location.href= 'prod.html?idp_=' + eid + '&tokenp_=' + token;
          var valew = JSON.parse(JSON.stringify(data));
          document.frm.next2.value = valew.LastEvaluatedKey["id"];
          document.frm.prev2.value = valew.Items[0]["id"];
          data.Items.forEach(function (articleItem) {
            $('#tbodyid').append('<div class="col-lg-4 col-md-6 mb-4">' + '<div class="card h-100">' + '<a href="prod.html?idp_=' + articleItem.id + '">' + '<img class="card-img-top img-fluid" src="' + articleItem.img + '" alt="">' + '</a>' + '<div class="card-block">' + '<h4 class="card-title">' + '<a href="prod.html?idp_=' + articleItem.id + '" class="hrefch">' + articleItem.title + '</a>' + '</h4>' + '<h5>$' + articleItem.price + '</h5>' + '<p id="article" class="card-text">' + articleItem.desc + ' </p>' + ' </div>' + '</div>' + '</div>');
          })
        }
      });
  **/
    return cy.get('#tbodyid .card-title a');
  }

  selectCategory(name: 'Phones' | 'Laptops' | 'Monitors'): void {
    // Klickt die gewählte Kategorie (Phones, Laptops oder Monitors) an
    cy.contains('#itemc', name).click();
  }

  openProduct(name: string): void {
  /**
      $.ajax({
        type: 'GET',
        url: API_URL + '/entries',
        success: function (data) {
          // alert(JSON.stringify(data));
          // location.href= 'prod.html?idp_=' + eid + '&tokenp_=' + token;
          var valew = JSON.parse(JSON.stringify(data));
          document.frm.next2.value = valew.LastEvaluatedKey["id"];
          document.frm.prev2.value = valew.Items[0]["id"];
          data.Items.forEach(function (articleItem) {
            $('#tbodyid').append('<div class="col-lg-4 col-md-6 mb-4">' + '<div class="card h-100">' + '<a href="prod.html?idp_=' + articleItem.id + '">' + '<img class="card-img-top img-fluid" src="' + articleItem.img + '" alt="">' + '</a>' + '<div class="card-block">' + '<h4 class="card-title">' + '<a href="prod.html?idp_=' + articleItem.id + '" class="hrefch">' + articleItem.title + '</a>' + '</h4>' + '<h5>$' + articleItem.price + '</h5>' + '<p id="article" class="card-text">' + articleItem.desc + ' </p>' + ' </div>' + '</div>' + '</div>');
          })
        }
      });
  **/
    // Öffnet das Produkt mit dem passenden Namen und prüft den Titel auf der Produktseite
    cy.contains('#tbodyid .card-title a', name).click();
    cy.get('.name').should('have.text', name);
  }

  openContactDialog(): void {
    // oeffnet das contact dialog
    cy.contains('.nav-link', 'Contact').click();
    // Öffnet den Kontaktformular-Dialog und wartet, bis das Fenster also das Kontaktformular PopUp sichtbar ist
    cy.get('#exampleModal').should('be.visible');
  }
}

export const homePage = new HomePage();
