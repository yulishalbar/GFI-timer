import { expect, test } from "@playwright/test";

test("opens and starts Block + Weights class #3", async ({ page }) => {
  await page.goto("./");
  const card = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Block + Weights Mat Pilates #3", exact: true })
  });
  await card.getByRole("button", { name: "View class" }).click();
  await expect(page.getByRole("heading", { name: "Block + Weights Mat Pilates #3", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Start class" }).click();
  await expect(page.getByRole("heading", { name: "INTRODUCTION", exact: true })).toBeVisible();
  for (let index = 0; index < 8; index += 1) {
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Tabletop arm sweep crunch Left side", exact: true })).toBeVisible();
  await expect(page.getByText(/Phase 3\/8.*Circuit #1: core/)).toBeVisible();
  await expect(page.getByText(/Work the left arm; extend the right leg/)).toBeVisible();
  for (let index = 0; index < 12; index += 1) {
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Bent Over Dumbbell Reverse Fly", exact: true })).toBeVisible();
  await expect(page.getByText(/Phase 4\/8.*Circuit #2: upper body/)).toBeVisible();
  await expect(page.getByText(/hips hovering just above the heels/)).toBeVisible();
});
