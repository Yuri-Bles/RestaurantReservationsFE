// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('login', () => {
    cy.session('admin-session', () => {
        cy.visit('/login');

        cy.intercept('POST', '**/login').as('login');

        cy.get('[data-cy=email-input]')
            .type('TestEmail2@gmail.com');

        cy.get('[data-cy=password-input]')
            .type('TestPassword');

        cy.get('[data-cy=log-in-button]').click();

        cy.wait('@login').then((interception) => {
            expect(interception.response.statusCode).to.equal(200);

            cy.log(
                'Set-Cookie: ' +
                JSON.stringify(interception.response.headers['set-cookie'])
            );
        });
    });
});
