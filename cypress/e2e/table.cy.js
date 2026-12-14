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
            .type('CY01');

        cy.get('[data-cy="capacity-numeric-up-down"]')
            .clear()
            .type(8);

        cy.get('[data-cy="status-dropdown"]')
            .select('ACTIVE');

        cy.get('[data-cy="add-table-button"]')
            .click();

        cy.contains('CY01').should('be.visible');
    });

    it('updates an existing table.', () => {
        cy.get('[data-cy="table-row-S02"]')
            .click();

        cy.get('[data-cy="update-button"]')
            .click();

        cy.get('[data-cy="table-number-input"]')
            .clear()
            .type('CY02');

        cy.get('[data-cy="capacity-numeric-up-down"]')
            .clear()
            .type(10);

        cy.get('[data-cy="status-dropdown"]')
            .select('INACTIVE');

        cy.get('[data-cy="update-table-button"]')
            .click();

        cy.contains('CY02').should('be.visible');
    });

    it('deletes an existing table.', () => {
        cy.on('window:confirm', (message) => {
            expect(message).to.equal('Are you sure you want to delete this table?');
            return true;
        });

        
        cy.get('[data-cy="table-row-S03"]')
            .click();

        cy.get('[data-cy="update-button"]')
            .click();

        cy.get('[data-cy="delete-table-button"]')
            .click();

        cy.get('[data-cy="table-row-S03"]').should('not.exist');
    });
})