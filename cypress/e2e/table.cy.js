describe('template spec', () => {
    beforeEach(() => {
        cy.login();
        cy.getCookie('jwt').should('exist');
        cy.visit('/TableOverview');
    });

    it('gets existing tables.', () => {
        cy.contains('Table Overview').should('be.visible');

        cy.contains('S01').should('be.visible');
        cy.contains('S02').should('be.visible');
        cy.contains('S03').should('be.visible');
    })
})