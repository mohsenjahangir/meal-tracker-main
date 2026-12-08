import { useState, type FormEvent } from "react";
import type { MealInput } from "../types/meal";

const categories = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];
const templates = [{name:"Greek yogurt & berries",category:"Breakfast",calories:280},{name:"Chicken & quinoa bowl",category:"Lunch",calories:520},{name:"Apple & almond butter",category:"Snack",calories:210},{name:"Salmon & roasted vegetables",category:"Dinner",calories:610}];

export default function MealForm({ onAdd }: { onAdd: (input: MealInput) => string | null }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Breakfast");
  const [calories, setCalories] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedCalories = Number(calories);
    const result = onAdd({ name, category, calories: parsedCalories });
    if (result) { setError(result); return; }
    setName(""); setCalories(""); setCategory("Breakfast"); setError(null);
  }

  return <form className="meal-form" onSubmit={handleSubmit}>
    <div className="section-heading"><div><span className="eyebrow">QUICK ENTRY</span><h2>Add a meal</h2></div><span className="form-icon" aria-hidden="true">＋</span></div>
    <div className="meal-templates"><span>Quick add</span>{templates.map(item=><button type="button" key={item.name} onClick={()=>{setName(item.name);setCategory(item.category);setCalories(String(item.calories));setError(null);}}>{item.name}</button>)}</div>
    <label>Meal name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Grilled chicken salad" maxLength={70} /></label>
    <div className="form-row">
      <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Calories<input required type="number" min="1" max="10000" step="1" value={calories} onChange={(event) => setCalories(event.target.value)} placeholder="420" /></label>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-primary button-full" type="submit">Add to food log <span aria-hidden="true">↗</span></button>
  </form>;
}
