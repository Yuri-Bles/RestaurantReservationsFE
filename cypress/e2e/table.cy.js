describe('template spec', () => {
    beforeEach(() => {
        cy.visit("/Login");

        cy.get('[data-cy="email-input"]')
            .type("TestEmail@gmail.com");

        cy.get('[data-cy="password-input"]')
            .type("TestPassword");

        cy.get('[data-cy="log-in-button"]')
            .click();

        cy.getCookie('jwt').should('exist');
        cy.visit('/TableOverview');
    });

    it('gets existing tables.', () => {
        cy.contains('Table Overview').should('be.visible');

        cy.contains('S01').should('be.visible');
        cy.contains('S02').should('be.visible');
        cy.contains('S03').should('be.visible');
    });

    it('creates new table.', () => {
        cy.get('[data-cy="add-button"]')
            .click();

        cy.get('[data-cy="table-number-input"]')
            .type('CY03');

        cy.get('[data-cy="capacity-numeric-up-down"]')
            .clear()
            .type(8);

        cy.get('[data-cy="status-dropdown"]')
            .select('ACTIVE');

        cy.get('[data-cy="add-table-button"]')
            .click();

        cy.contains('CY03').should('be.visible');
    })
})