describe("The collection", () => {
  it("loads the shop and filters products by category", () => {
    cy.visit("/");
    cy.get('[data-testid^="product-card-"]').should("have.length", 6);
    cy.contains("button", "Workspace").click();
    cy.get('[data-testid^="product-card-"]').should("have.length", 2);
    cy.get('[data-testid="product-card-studio-headphones"]').should(
      "not.exist",
    );
    cy.contains("button", "All essentials").click();
    cy.get('[data-testid^="product-card-"]').should("have.length", 6);
  });
});
