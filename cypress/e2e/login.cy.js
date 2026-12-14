describe('template spec', () => {
  beforeEach(() => {
        cy.visit("/Login");
  });

  it('logs in.', () => {
    cy.get('[data-cy="email-input"]')
      .type("TestEmail@gmail.com");

    cy.get('[data-cy="password-input"]')
      .type("TestPassword");

    cy.get('[data-cy="log-in-button"]')
      .click();
  })
})