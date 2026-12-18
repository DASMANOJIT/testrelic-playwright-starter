import { expect, test } from "@playwright/test";

test("public page and metadata /", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Handmade for everyday joy." })).toBeVisible();
  await expect(page).toHaveTitle("Loop & Co. | Handmade for everyday joy");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Discover handmade crochet bags, flower bouquets and keychains from Loop & Co., a fictional accessories brand.",
  );
  const explore = page.getByRole("link", { name: "Explore Collection" });
  await expect(explore).toBeVisible();
  await expect(explore).toHaveAttribute("href", "#collection");
});

test("all three product cards are visible", async ({ page }) => {
  await page.goto("/");
  const collection = page.getByRole("region", { name: "The little things." });
  await expect(collection.getByRole("article")).toHaveCount(3);
  for (const name of ["Meadow Crochet Bag", "Forever Flower Bouquet", "Little Daisy Keychain"]) {
    const card = collection.getByRole("article", { name });
    await expect(card).toBeVisible();
    await expect(card.getByRole("heading", { name })).toBeVisible();
    const image = card.getByRole("img");
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});

test("collection navigation works", async ({ page }) => {
  await page.goto("/");
  const collection = page.getByRole("region", { name: "The little things." });
  await page.getByRole("link", { name: "Explore Collection" }).click();
  await expect(page).toHaveURL(/#collection$/);
  await expect(collection.getByRole("heading", { level: 2 })).toBeInViewport();
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await navigation.getByRole("link", { name: "Home" }).click();
  await navigation.getByRole("link", { name: "Collection" }).click();
  await expect(page).toHaveURL(/#collection$/);
  await expect(collection.getByRole("heading", { level: 2 })).toBeInViewport();
});

test("mobile layout and navigation are usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await navigation.getByRole("link", { name: "Collection" }).click();
  await expect(page).toHaveURL(/#collection$/);
  await expect(page.getByRole("heading", { name: "The little things." })).toBeInViewport();
  const firstCard = page.getByRole("article", { name: "Meadow Crochet Bag" });
  const secondCard = page.getByRole("article", { name: "Forever Flower Bouquet" });
  const firstBox = await firstCard.boundingBox();
  const secondBox = await secondCard.boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  expect(secondBox!.y).toBeGreaterThanOrEqual(firstBox!.y + firstBox!.height);
  await navigation.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.getByRole("heading", { name: "Made with care, stitch by stitch." })).toBeInViewport();
});
