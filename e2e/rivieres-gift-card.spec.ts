import { test, expect } from "@playwright/test";

const squareCheckout = "https://app.squareup.com/gift/ML752D8V6FWJA/order";

test.describe("Rivières homepage checkout", () => {
  test.skip(process.env.TENANT !== "ongles-rivieres", "Requires a Rivières site build");

  for (const { locale, label } of [
    { locale: "fr", label: "Acheter un certificat cadeau" },
    { locale: "en", label: "Buy a Gift Card" },
  ]) {
    test(`opens Square from the ${locale} homepage`, async ({ page, context }) => {
      await page.route("**/api/popups*", (route) => route.fulfill({ json: { popup: null } }));
      await context.route(squareCheckout, (route) => route.fulfill({ body: "Square checkout test target" }));
      await page.goto(`/${locale}`);
      const checkout = page.getByRole("link", { name: label, exact: true });
      await expect(checkout).toHaveAttribute("href", squareCheckout);
      await expect(page.getByRole("main").locator(`a[href="/${locale}/book-online"]`).first()).toBeVisible();
      const [tab] = await Promise.all([page.waitForEvent("popup"), checkout.click()]);
      await expect(tab).toHaveURL(squareCheckout);
      await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    });
  }
});
