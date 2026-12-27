describe("checkout FINAL", { tags: ["@Checkout", "@P1"] }, () => {
  it("guest order", () => {
    cy.visit("/products/blue-mug");
    cy.get("#add").click();
    cy.get("a.cart").click();
    cy.get("button.guest").click();
    cy.get("input[name=name]").type("Test Test");
    cy.get("input[name=email]").type("test@example.test");
    cy.get("input[name=street]").type("Teststraat 1");
    cy.get("select[name=country]").select("BE");
    cy.get("button.submit").click();
    cy.contains("Thank you");
  });

  xit("guest order Internet Explorer", () => {
    cy.visit("/products/blue-mug?legacy=1");
    cy.get("#add").click();
  });
});
