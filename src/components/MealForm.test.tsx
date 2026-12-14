import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MealForm from "./MealForm";

describe("MealForm", () => {
  it("submits trimmed-able values and resets after success", async () => {
    const onAdd = vi.fn().mockReturnValue(null);
    render(<MealForm onAdd={onAdd} />);
    await userEvent.type(screen.getByLabelText(/Meal name/), "Porridge");
    await userEvent.type(screen.getByLabelText(/Calories/), "320");
    await userEvent.click(screen.getByRole("button", { name: /Add to food log/ }));
    expect(onAdd).toHaveBeenCalledWith({ name: "Porridge", category: "Breakfast", calories: 320 });
    expect(screen.getByLabelText(/Meal name/)).toHaveValue("");
  });

  it("shows the validation message returned by the store and keeps the input", async () => {
    const onAdd = vi.fn().mockReturnValue("Calories must be a positive whole number.");
    render(<MealForm onAdd={onAdd} />);
    await userEvent.type(screen.getByLabelText(/Meal name/), "Toast");
    await userEvent.type(screen.getByLabelText(/Calories/), "12");
    await userEvent.click(screen.getByRole("button", { name: /Add to food log/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("positive whole number");
    expect(screen.getByLabelText(/Meal name/)).toHaveValue("Toast");
  });

  it("fills the form from a quick-add template", async () => {
    render(<MealForm onAdd={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Apple & almond butter" }));
    expect(screen.getByLabelText(/Meal name/)).toHaveValue("Apple & almond butter");
    expect(screen.getByLabelText(/Calories/)).toHaveValue(210);
  });
});
