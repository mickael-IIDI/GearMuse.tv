import { expect, test, type Page } from "@playwright/test";

/** Requêtes vers Google, interceptées : aucun test n'envoie de statistiques. */
async function googleRequests(page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/, (route) => {
    seen.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  return seen;
}
const banner = (page: Page) => page.getByRole("region", { name: /mesure d'audience|cookies/i });
/** Laisse le temps à un serveur froid d'afficher le bandeau : sinon le test serait ignoré sans raison. */
const hasBanner = (page: Page) => banner(page).waitFor({ timeout: 10_000 }).then(() => true, () => false);

test.describe("Mesure d'audience", () => {
  test("rien n'est demandé à Google avant l'accord, ni après un refus", async ({ page, context }) => {
    const seen = await googleRequests(page);
    await page.goto("/", { waitUntil: "load" });
    test.skip(!(await hasBanner(page)), "NEXT_PUBLIC_GA_ID non défini sur ce serveur");
    await banner(page).getByRole("button", { name: "Refuser" }).click();
    await expect(banner(page)).toHaveCount(0);
    await page.goto("/videos", { waitUntil: "load" });
    await expect(banner(page)).toHaveCount(0);
    expect(seen).toEqual([]);
    expect((await context.cookies()).filter((c) => c.name.startsWith("_ga"))).toEqual([]);
  });

  test("la balise se charge après l'accord, et le retrait efface ses cookies", async ({ page, context }) => {
    const seen = await googleRequests(page);
    await page.goto("/", { waitUntil: "load" });
    test.skip(!(await hasBanner(page)), "NEXT_PUBLIC_GA_ID non défini sur ce serveur");
    await banner(page).getByRole("button", { name: "Accepter" }).click();
    await expect.poll(() => seen.filter((u) => u.includes("/gtag/js?id=G-")).length).toBe(1);
    // Sur la page suivante, l'accord est retenu : la balise est chargée sans nouvelle question.
    await page.goto("/parametres", { waitUntil: "load" });
    await expect(banner(page)).toHaveCount(0);
    await expect.poll(() => seen.length).toBe(2);
    await page.evaluate(() => { document.cookie = "_ga=GA1.1.1.1; path=/"; });
    await page.getByRole("radio", { name: /Refuser|Refusée?/ }).click();
    await expect.poll(async () => (await context.cookies()).filter((c) => c.name.startsWith("_ga")).length).toBe(0);
  });
});
