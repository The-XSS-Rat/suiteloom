describe("Product search", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/products?q=*", { fixture: "products.json" }).as("search");
    cy.visit("/");
  });

  it("suggests products while typing", () => {
    cy.get("[data-cy=search]").type("mug");
    cy.wait("@search");
    cy.get("[data-cy=suggestion]").should("have.length", 3).first().should("contain", "Blue mug");
  });

  context("on a small screen", { viewportWidth: 375 }, () => {
    it("opens the search field from the menu", () => {
      cy.get("[data-cy=menu]").click();
      cy.get("[data-cy=search]").should("be.visible").and("have.focus");
    });
  });

  it.skip("remembers recent searches", () => {
    cy.get("[data-cy=recent]").should("contain", "lamp");
  });
});
