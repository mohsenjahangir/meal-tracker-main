import type { MealInput } from "../types/meal";
import type { QuickAdd } from "../lib/nutrition";

export default function QuickAddPanel({ items, onAdd }: { items: QuickAdd[]; onAdd: (input: MealInput) => void }) {
  return (
    <section className="quick-add-panel" aria-label="Quick add frequent meals">
      <div className="quick-add-heading"><div><span className="eyebrow">YOUR REGULARS</span><h2>Log it again.</h2></div><span>BASED ON YOUR JOURNAL</span></div>
      {items.length ? (
        <div className="quick-add-grid">
          {items.map((meal) => (
            <article key={meal.name + "-" + meal.category + "-" + meal.calories}>
              <div><strong>{meal.name}</strong><span>{meal.category} · {meal.calories} kcal · logged {meal.count}×</span></div>
              <button type="button" aria-label={`Quick add ${meal.name}`} onClick={() => onAdd({ name: meal.name, category: meal.category, calories: meal.calories })}>＋ Quick add</button>
            </article>
          ))}
        </div>
      ) : (
        <p className="quick-add-empty">Log a few meals and your most frequent choices will appear here for one-tap logging.</p>
      )}
    </section>
  );
}
