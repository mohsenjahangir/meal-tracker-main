import { describe, expect, it } from "vitest";
import { validateMealInput } from "./mealValidation";

const base = { name: "Oats", category: "Breakfast", calories: 300 };

describe("validateMealInput", () => {
  it("accepts a valid meal", () => expect(validateMealInput(base)).toBeNull());
  it("rejects blank names and categories", () => {
    expect(validateMealInput({ ...base, name: "   " })).toMatch(/meal name/);
    expect(validateMealInput({ ...base, category: "" })).toMatch(/category/);
  });
  it("rejects over-long names", () => expect(validateMealInput({ ...base, name: "x".repeat(71) })).toMatch(/under 70/));
  it("rejects zero, negative, fractional, NaN and huge calories", () => {
    for (const calories of [0, -5, 12.5, Number.NaN]) expect(validateMealInput({ ...base, calories })).toMatch(/whole number/);
    expect(validateMealInput({ ...base, calories: 10_001 })).toMatch(/10,000/);
  });
});
