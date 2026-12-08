import type { Meal } from "../types/meal";

export default function WeeklyCalorieTrend({ meals, goal }: { meals: Meal[]; goal: number }) {
 const days = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));
  const total = meals.filter(meal => new Date(meal.createdAt).toDateString() === date.toDateString()).reduce((sum, meal) => sum + meal.calories, 0);
  return { date, total };
 });
 const total = days.reduce((sum, day) => sum + day.total, 0);
 const loggedDays = days.filter(day => day.total > 0).length;
 const average = loggedDays ? Math.round(total / loggedDays) : 0;
 const scale = Math.max(goal, ...days.map(day => day.total), 1);
 const goalHeight = Math.min(100, goal / scale * 100);
 return <section className="weekly-panel" aria-label="Seven-day calorie overview">
  <div className="weekly-heading"><div><span className="eyebrow">A LITTLE PERSPECTIVE</span><h2>Your week, at a glance.</h2><p>Daily calories from the last seven days.</p></div><span className="weekly-range">LAST 7 DAYS</span></div>
  <div className="weekly-stats"><div><strong>{total.toLocaleString()}</strong><span>kcal logged</span></div><div><strong>{average.toLocaleString()}</strong><span>average / logged day</span></div><div><strong>{loggedDays}/7</strong><span>days with entries</span></div></div>
  <div className="weekly-chart" role="img" aria-label={days.map(day => `${day.date.toLocaleDateString(undefined,{weekday:"long"})}: ${day.total} calories`).join("; ")}>
   <div className="weekly-goal-line" style={{ bottom: goalHeight + "%" }}><span>Daily goal</span></div>
   {days.map(day=><div className="weekly-day" key={day.date.toISOString()}><div className="weekly-bar-area"><div className={day.total ? "weekly-bar has-data" : "weekly-bar"} style={{height:day.total ? Math.max(4,day.total/scale*100)+"%" : "3px"}} title={`${day.total.toLocaleString()} kcal`}/></div><span>{day.date.toLocaleDateString(undefined,{weekday:"short"}).slice(0,2)}</span></div>)}
  </div>
  <p className="weekly-footnote">A simple record of your entries — not a score. Your needs can vary from day to day.</p>
 </section>;
}
