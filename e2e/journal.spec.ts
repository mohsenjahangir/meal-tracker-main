import { expect, test, type Page } from "@playwright/test";

const recipes = {
  recipes: [
    {
      id: 7,
      name: "Test Pasta",
      caloriesPerServing: 412,
      mealType: ["Dinner"],
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      difficulty: "Easy",
      servings: 4,
      ingredients: ["200g pasta", "Tomato sauce"],
      instructions: ["Boil pasta.", "Add sauce."],
    },
  ],
};

async function addMeal(page: Page, name: string, calories: string, category = "Lunch") {
  await page.getByLabel(/Meal name/).first().fill(name);
  await page.locator(".meal-form select").selectOption(category);
  await page.locator(".meal-form").getByLabel(/Calories/).fill(calories);
  await page.getByRole("button", { name: /Add to food log/ }).click();
}

test("logs, edits and deletes a meal, and it survives a reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Your food log is empty")).toBeVisible();
  await addMeal(page, "Lentil soup", "320");
  // While editing, the name lives in an input (not text), so address the only entry positionally.
  const item = page.locator(".meal-item");
  await expect(item).toBeVisible();
  await expect(page.getByLabel("Nutrition summary")).toContainText("320");

  await page.reload();
  await expect(item).toBeVisible();

  await page.getByRole("button", { name: "Edit Lentil soup" }).click();
  await item.getByLabel("Calories").fill("450");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(item).toContainText("450");

  await page.getByRole("button", { name: "Delete Lentil soup" }).click();
  await expect(page.getByText("Your food log is empty")).toBeVisible();
});

test("blocks out-of-range calories at the form (the store re-validates as a second line of defence)", async ({ page }) => {
  await page.goto("/");
  await addMeal(page, "Too big", "20000");
  await expect(page.locator(".meal-form input[type=number]:invalid")).toHaveCount(1);
  await expect(page.locator(".meal-item")).toHaveCount(0);
});

test("filters the log by search and category", async ({ page }) => {
  await page.goto("/");
  await addMeal(page, "Oat bowl", "300", "Breakfast");
  await addMeal(page, "Chicken wrap", "520", "Lunch");
  await page.getByLabel("Search meals").fill("oat");
  await expect(page.locator(".meal-item")).toHaveCount(1);
  await page.getByLabel("Clear meal search").click();
  await page.getByLabel("Filter by category").selectOption("Lunch");
  await expect(page.locator(".meal-item")).toHaveCount(1);
  await expect(page.locator(".meal-item")).toContainText("Chicken wrap");
});

test("recipe search is debounced, shows details and logs a serving", async ({ page }) => {
  let requests = 0;
  await page.route("https://dummyjson.com/recipes/search**", (route) => {
    requests += 1;
    return route.fulfill({ json: recipes });
  });
  await page.goto("/");
  const search = page.getByLabel("Search recipe ideas");
  await search.pressSequentially("pasta", { delay: 40 });
  await expect(page.getByText("Test Pasta", { exact: true })).toBeVisible();
  expect(requests).toBe(1);

  await page.getByRole("button", { name: /Details/ }).click();
  await expect(page.getByText("200g pasta")).toBeVisible();

  await page.getByRole("button", { name: /Log 1 serving/ }).click();
  await expect(page.locator(".meal-item", { hasText: "Test Pasta" })).toContainText("412");
});

test("shows an error with retry when the recipe service fails", async ({ page }) => {
  let fail = true;
  await page.route("https://dummyjson.com/recipes/search**", (route) =>
    fail ? route.fulfill({ status: 503, json: {} }) : route.fulfill({ json: recipes }),
  );
  await page.goto("/");
  await page.getByLabel("Search recipe ideas").fill("soup");
  await expect(page.getByRole("alert")).toContainText("unavailable");
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Test Pasta", { exact: true })).toBeVisible();
});

test("daily target and water tracker persist", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "2500" }).click();
  await page.getByRole("button", { name: "＋ 500 ml" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "2500" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".hydration-copy strong")).toContainText("500");
});

test("account dialog explains that accounts are optional and closes with Escape", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Log in/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("not configured");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
