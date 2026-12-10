describe("Demo shop", () => {
  beforeEach(() => cy.visit("/"));

  it("rejects invalid credentials and requires sign-in before checkout", () => {
    cy.get('[data-testid="add-studio-headphones"]').click();
    cy.get('[data-testid="checkout-button"]').click();
    cy.get('[data-testid="login-email"]').type("demo@browserlab.dev");
    cy.get('[data-testid="login-password"]').type("wrong-password");
    cy.get('[data-testid="login-submit"]').click();
    cy.get('[data-testid="login-error"]').should("be.visible");
    cy.get('[data-testid="signed-in-user"]').should("not.exist");
    cy.get('[data-testid="shipping-name"]').should("not.exist");
  });

  it("updates the cart total and disables checkout after removal", () => {
    cy.get('[data-testid="checkout-button"]').should("be.disabled");
    cy.get('[data-testid="add-studio-headphones"]').click();
    cy.get('[data-testid="increase-studio-headphones"]').click();
    cy.get('[data-testid="cart-subtotal"]').should("have.text", "$258.00");
    cy.get('[data-testid="remove-studio-headphones"]').click();
    cy.get('[data-testid="cart-count"]').should("have.text", "0");
    cy.get('[data-testid="cart-subtotal"]').should("have.text", "$0.00");
    cy.get('[data-testid="checkout-button"]').should("be.disabled");
  });

  it("returns to the bag after the last item is removed during checkout", () => {
    cy.get('[data-testid="sign-in-button"]').click();
    cy.get('[data-testid="login-email"]').type("demo@browserlab.dev");
    cy.get('[data-testid="login-password"]').type("test1234");
    cy.get('[data-testid="login-submit"]').click();
    cy.get('[data-testid="signed-in-user"]').should("be.visible");
    cy.get('[data-testid="add-studio-headphones"]').click();
    cy.get('[data-testid="checkout-button"]').click();
    cy.get('[data-testid="shipping-name"]').type("  ");
    cy.get('[data-testid="shipping-address"]').type("        ");
    cy.get('[data-testid="place-order-button"]').click();
    cy.get('.checkout-form [role="alert"]').should("be.visible");
    cy.get('[data-testid="remove-studio-headphones"]').click();
    cy.get('[data-testid="add-studio-headphones"]').click();
    cy.get('[data-testid="shipping-name"]').should("not.exist");
    cy.get('[data-testid="checkout-button"]').should("be.visible");
  });

  it("searches, checks out two headphones, and clears the cart", () => {
    cy.get('[data-testid="sign-in-button"]').click();
    cy.get('[data-testid="login-email"]').type("demo@browserlab.dev");
    cy.get('[data-testid="login-password"]').type("test1234");
    cy.get('[data-testid="login-submit"]').click();
    cy.get('[data-testid="signed-in-user"]').should("contain.text", "Alex");
    cy.get('[data-testid="product-search"]').type("headphones");
    cy.get('[data-testid^="product-card-"]').should("have.length", 1);
    cy.get('[data-testid="add-studio-headphones"]').click();
    cy.get('[data-testid="increase-studio-headphones"]').click();
    cy.get('[data-testid="checkout-button"]').click();
    cy.get('[data-testid="shipping-name"]').type("Alex Morgan");
    cy.get('[data-testid="shipping-address"]').type(
      "42 Demo Street, Test City",
    );
    cy.get('[data-testid="place-order-button"]').click();
    cy.get('[data-testid="order-confirmation"]').should(
      "contain.text",
      "Order confirmed",
    );
    cy.get('[data-testid="order-item-studio-headphones"]').should(
      "contain.text",
      "Quantity 2",
    );
    cy.get('[data-testid="order-total"]').should("have.text", "$258.00");
    cy.screenshot("checkout-confirmation");
    cy.get('[data-testid="continue-shopping"]').click();
    cy.get('[data-testid="cart-count"]').should("have.text", "0");
  });
});
