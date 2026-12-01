import { test, expect } from "@playwright/test";

const rich = (over = {}) => ({
  popup: {
    id: "t", version: 1, type: "rich", priority: 1,
    startsAt: null, endsAt: null, frequency: "session",
    image: null,
    title: { en: "Hello promo", fr: "Bonjour promo" },
    body: { en: "Body en", fr: "Corps fr" },
    cta: { label: { en: "Book", fr: "Réserver" }, href: "/appointments" },
    ...over,
  },
});

test("rich pop-up shows in the active locale and dismisses", async ({ page }) => {
  await page.route("**/api/popups*", (r) => r.fulfill({ json: rich() }));
  await page.goto("/fr");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Bonjour promo")).toBeVisible();
  await page.getByRole("button", { name: /close/i }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("frequency cap suppresses on reload (session)", async ({ page }) => {
  await page.route("**/api/popups*", (r) => r.fulfill({ json: rich() }));
  await page.goto("/en");
  await page.getByRole("button", { name: /close/i }).click();
  await page.reload();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("embed renders in a sandboxed iframe", async ({ page }) => {
  await page.route("**/api/popups*", (r) =>
    r.fulfill({ json: { popup: { id: "e", version: 1, type: "embed", priority: 1, startsAt: null, endsAt: null, frequency: "always", html: "<p>widget-here</p>" } } }),
  );
  await page.goto("/fr");
  const frame = page.locator('iframe[title="promotion"]');
  await expect(frame).toBeVisible();
  await expect(frame).toHaveAttribute("sandbox", /allow-scripts/);
});

const squareCheckout = "https://app.squareup.com/gift/ML752D8V6FWJA/order";

for (const { locale, label, viewport, pressEnter } of [
  { locale: "fr", label: "Acheter une carte-cadeau", viewport: { width: 320, height: 568 }, pressEnter: false },
  { locale: "en", label: "Buy a gift card", viewport: { width: 1440, height: 900 }, pressEnter: true },
]) {
  test(`embed checkout opens a separate tab in ${locale}`, async ({ page, context }) => {
    await page.setViewportSize(viewport);
    await page.route("**/api/popups*", (route) => route.fulfill({ json: {
      popup: {
        id: "gift-card-test", version: 1, type: "embed", priority: 1,
        startsAt: null, endsAt: null, frequency: "session", html: "<p>20% off</p>",
        cta: { href: squareCheckout, label: { fr: "Acheter une carte-cadeau", en: "Buy a gift card" } },
      },
    } }));
    await context.route(squareCheckout, (route) => route.fulfill({ body: "Square checkout test target" }));
    await page.goto(`/${locale}`);
    const dialog = page.getByRole("dialog");
    const checkout = dialog.getByRole("link", { name: label });
    await expect(checkout).toBeInViewport();
    await expect(dialog.getByRole("button", { name: /^(close|fermer)$/i })).toBeInViewport();
    const viewportFits = await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth);
    expect(viewportFits).toBe(true);
    if (pressEnter) await checkout.focus();
    const [tab] = await Promise.all([
      page.waitForEvent("popup"),
      pressEnter ? page.keyboard.press("Enter") : checkout.click(),
    ]);
    await expect(tab).toHaveURL(squareCheckout);
    await expect(tab.getByText("Square checkout test target")).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    if (pressEnter) await page.keyboard.press("Escape");
    else await dialog.getByRole("button", { name: "Fermer" }).click();
    await expect(dialog).toHaveCount(0);
  });
}

test("no pop-up when API returns null", async ({ page }) => {
  await page.route("**/api/popups*", (r) => r.fulfill({ json: { popup: null } }));
  await page.goto("/fr");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
