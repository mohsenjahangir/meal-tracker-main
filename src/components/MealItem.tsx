import { useState, type FormEvent } from "react";
import type { Meal, MealInput } from "../types/meal";

const categoryIcons: Record<string, string> = { Breakfast: "☀️", Lunch: "🥗", Dinner: "🍲", Snack: "🍎", Dessert: "🍰" };

export default function MealItem({ meal, onUpdate, onDelete, onRepeat }: {
  meal: Meal; onUpdate: (id: string, input: MealInput) => string | null; onDelete: (id: string) => void; onRepeat: (meal: Meal) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(meal.name);
  const [category, setCategory] = useState(meal.category);
  const [calories, setCalories] = useState(String(meal.calories));
  const [error, setError] = useState<string | null>(null);

  function save(event: FormEvent) {
    event.preventDefault();
    const result = onUpdate(meal.id, { name, category, calories: Number(calories) });
    if (result) { setError(result); return; }
    setError(null); setEditing(false);
  }
  function cancel() { setName(meal.name); setCategory(meal.category); setCalories(String(meal.calories)); setError(null); setEditing(false); }

  return <article className="meal-item">
    <div className="meal-avatar" aria-hidden="true">{categoryIcons[meal.category] ?? "🍽️"}</div>
    {editing ? <form className="edit-form" onSubmit={save}>
      <input required aria-label="Meal name" value={name} onChange={(event) => setName(event.target.value)} />
      <select aria-label="Meal category" value={category} onChange={(event) => setCategory(event.target.value)}>{Array.from(new Set(["Breakfast", "Lunch", "Dinner", "Snack", "Dessert", meal.category])).map((item) => <option key={item}>{item}</option>)}</select>
      <input required aria-label="Calories" type="number" min="1" max="10000" value={calories} onChange={(event) => setCalories(event.target.value)} />
      <div className="item-actions"><button className="text-button" type="submit">Save</button><button className="text-button muted" type="button" onClick={cancel}>Cancel</button></div>
      {error && <small className="form-error">{error}</small>}
    </form> : <>
      <div className="meal-info"><strong>{meal.name}</strong><span>{meal.category} · {new Date(meal.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div>
      <div className="meal-calories"><strong>{meal.calories.toLocaleString()}</strong><span>kcal</span></div>
      <div className="item-actions"><button className="icon-button repeat-button" type="button" aria-label={`Log ${meal.name} again`} title="Log again" onClick={() => onRepeat(meal)}>↻</button><button className="icon-button" type="button" aria-label={`Edit ${meal.name}`} onClick={() => setEditing(true)}>✎</button><button className="icon-button danger" type="button" aria-label={`Delete ${meal.name}`} onClick={() => onDelete(meal.id)}>×</button></div>
    </>}
  </article>;
}
