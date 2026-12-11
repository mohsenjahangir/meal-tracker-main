import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import MealForm from "./components/MealForm";
import MealList from "./components/MealList";
import WeeklyCalorieTrend from "./components/WeeklyCalorieTrend";
import MealMixExplorer from "./components/MealMixExplorer";
import MealRhythmHeatmap from "./components/MealRhythmHeatmap";
import { useMeals } from "./context/MealsContext";

function GoogleIcon(){return <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.25 5.48-4.73 7.18l7.62 5.91c4.45-4.11 7.16-10.16 7.16-17.56Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>}
function GitHubIcon(){return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.27-2.6 5.21-5.08 5.49.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>}
let authClient: SupabaseClient | null = null;
function getAuthClient(){const url=import.meta.env.VITE_SUPABASE_URL as string|undefined,key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;if(!url||!key)return null;if(!authClient)authClient=createClient(url,key);return authClient;}
function StatCard({ label, value, suffix, icon }: { label: string; value: string; suffix?: string; icon: string }) {
  return <article className="stat-card"><span className="stat-icon" aria-hidden="true">{icon}</span><div><span className="stat-label">{label}</span><strong>{value}<small>{suffix}</small></strong></div></article>;
}
const DEFAULT_GOAL = 2000, GOAL_KEY = "nourish:daily-goal:v1", WATER_GOAL_KEY = "nourish:water-goal:v1", WEEKLY_GOAL_KEY = "nourish:weekly-goal:v1";
const waterKey = () => "nourish:water:" + new Date().toLocaleDateString("en-CA");
export default function App() {
  const { meals, addMeal, updateMeal, deleteMeal, clearMeals, loadDemoMeals } = useMeals();
  const [weeklyGoal, setWeeklyGoal] = useState(() => { try { const value = Number(localStorage.getItem(WEEKLY_GOAL_KEY)); return Number.isInteger(value) && value >= 1 && value <= 7 ? value : 5; } catch { return 5; } });
  const [authOpen,setAuthOpen]=useState(false),[authMode,setAuthMode]=useState<"login"|"signup">("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[fullName,setFullName]=useState(""),[authMessage,setAuthMessage]=useState(""),[authBusy,setAuthBusy]=useState(false),[user,setUser]=useState<User|null>(null);
  const supabase=getAuthClient();
  const metadata=user?.user_metadata??{};
  const displayName=metadata.full_name||metadata.name||metadata.user_name||metadata.preferred_username||user?.email?.split("@")[0]||"there";
  const avatarUrl=metadata.avatar_url||metadata.picture||metadata.avatar||"";
  const provider=(user?.app_metadata?.provider||"email").toString();
  const providerName=provider==="google"?"Google":provider==="github"?"GitHub":"Email and password";
  const initials=displayName.split(/\s+/).filter(Boolean).slice(0,2).map((part:string)=>part[0]).join("").toUpperCase()||"N";
  useEffect(()=>{if(!supabase)return;supabase.auth.getUser().then(({data})=>setUser(data.user));const {data}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null));return()=>data.subscription.unsubscribe();},[supabase]);
  async function submitAuth(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase)return;setAuthBusy(true);setAuthMessage("");const result=authMode==="signup"?await supabase.auth.signUp({email,password,options:{data:{full_name:fullName}}}):await supabase.auth.signInWithPassword({email,password});setAuthBusy(false);setAuthMessage(result.error?result.error.message:authMode==="signup"&&!result.data.session?"Check your inbox to confirm your email.":"You're signed in.");}
  async function signInWithProvider(provider:"google"|"github"){if(!supabase)return;setAuthBusy(true);setAuthMessage("");const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin}});if(error){setAuthBusy(false);setAuthMessage(error.message);}}
  async function signOut(){if(supabase)await supabase.auth.signOut();setAuthMessage("Signed out.");}
  const [dailyGoal, setDailyGoal] = useState(() => {
    try { const stored = Number(window.localStorage.getItem(GOAL_KEY)); return Number.isFinite(stored) && stored >= 500 && stored <= 6000 ? stored : DEFAULT_GOAL; }
    catch { return DEFAULT_GOAL; }
  });
  const [waterGoal, setWaterGoal] = useState(() => { try { const stored = Number(window.localStorage.getItem(WATER_GOAL_KEY)); return Number.isFinite(stored) && stored >= 500 && stored <= 5000 ? stored : 2000; } catch { return 2000; } });
  const [water, setWater] = useState(() => {
    try { const stored = Number(window.localStorage.getItem(waterKey())); return Number.isFinite(stored) && stored >= 0 ? Math.min(stored, 10000) : 0; }
    catch { return 0; }
  });
  useEffect(() => { try { window.localStorage.setItem(GOAL_KEY, String(dailyGoal)); } catch { /* Session-only fallback. */ } }, [dailyGoal]);
  useEffect(() => { try { window.localStorage.setItem(waterKey(), String(water)); } catch { /* Session-only fallback. */ } }, [water]);
  useEffect(() => { try { window.localStorage.setItem(WATER_GOAL_KEY, String(waterGoal)); } catch { /* Session-only fallback. */ } }, [waterGoal]);
  useEffect(() => { try { window.localStorage.setItem(WEEKLY_GOAL_KEY, String(weeklyGoal)); } catch { /* Session-only fallback. */ } }, [weeklyGoal]);
  const stats = useMemo(() => {
    const calories = meals.reduce((total, meal) => total + meal.calories, 0), now = new Date(), today = now.toDateString();
    const todayMeals = meals.filter((meal) => new Date(meal.createdAt).toDateString() === today);
    const dayKeys = new Set(meals.map((meal) => new Date(meal.createdAt).toDateString()));
    let cursor = new Date(now); if (!dayKeys.has(today)) cursor.setDate(cursor.getDate() - 1);
    let streak = 0; while (dayKeys.has(cursor.toDateString()) && streak < 365) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
    const weekStart = new Date(now); weekStart.setHours(0,0,0,0); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    const weekMeals = meals.filter((meal) => new Date(meal.createdAt) >= weekStart);
    const weekDays = new Set(weekMeals.map((meal) => new Date(meal.createdAt).toDateString())).size;
    return { calories, count: meals.length, average: meals.length ? Math.round(calories / meals.length) : 0,
      categories: new Set(meals.map((meal) => meal.category)).size, streak, weekDays, weekCount: weekMeals.length,
      todayCalories: todayMeals.reduce((total, meal) => total + meal.calories, 0), todayCount: todayMeals.length };
  }, [meals]);
  const quickAddMeals = useMemo(() => {
    const grouped = new Map<string, { name: string; category: string; calories: number; count: number }>();
    meals.forEach((meal) => { const key = [meal.name, meal.category, meal.calories].join("|"); const item = grouped.get(key); if (item) item.count += 1; else grouped.set(key, { name: meal.name, category: meal.category, calories: meal.calories, count: 1 }); });
    return [...grouped.values()].sort((a,b) => b.count - a.count).slice(0, 3);
  }, [meals]);
  const goalPercent = Math.round((stats.todayCalories / dailyGoal) * 100), waterPercent = Math.round((water / waterGoal) * 100);
  const handleClearMeals = () => { if (meals.length && window.confirm("Delete every meal in your log? This cannot be undone.")) clearMeals(); };
  const handleRepeatMeal = (meal: (typeof meals)[number]) => { addMeal({ name: meal.name, category: meal.category, calories: meal.calories }); };
  const downloadData = (format: "csv" | "json") => {
    const stamp = new Date().toISOString().slice(0, 10);
    const rows = [["Meal", "Category", "Calories", "Logged at"], ...meals.map(meal => [meal.name, meal.category, String(meal.calories), meal.createdAt])];
    const content = format === "json" ? JSON.stringify(meals, null, 2) : rows.map(row => row.map(value => '"' + value.replace(/"/g, "\"\"") + '"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: format === "json" ? "application/json" : "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "nourish-" + stamp + "." + format; link.click(); URL.revokeObjectURL(url);
  };
  const copySummary = async () => {
    const summary = "Nourish · " + new Date().toLocaleDateString() + "\nCalories: " + stats.todayCalories + " / " + dailyGoal + " kcal\nMeals: " + stats.todayCount + "\nWater: " + water + " / " + waterGoal + " ml";
    try { await navigator.clipboard.writeText(summary); window.alert("Daily summary copied."); } catch { window.alert("Clipboard access unavailable."); }
  };
  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="Nourish home"><span className="brand-mark">n.</span><span>NOURISH<small>PERSONAL FOOD JOURNAL</small></span></a><div className="topbar-note"><span className="status-dot" /> {meals.some((meal) => meal.id.startsWith("sample-")) ? "Sample journal · example data" : "Your data stays on this device"}</div><button type="button" className="account-button" onClick={()=>setAuthOpen(true)}>{user?displayName:"Log in / Sign up"}</button></header>
    <section className="hero" id="top"><div><span className="eyebrow">A LITTLE MORE MINDFUL, EVERY DAY</span><h1>Make every meal<br/><em>count.</em></h1><p>A calm, private space to record what you eat, understand your patterns, and build habits that feel sustainable.</p></div><div className="hero-art" aria-hidden="true"><div className="hero-circle circle-one"/><div className="hero-circle circle-two"/><span>🥑</span><small>GOOD FOOD<br/>GOOD MOOD</small></div></section>
    <section className="stats-grid" aria-label="Nutrition summary"><StatCard label="Meals logged" value={String(stats.count)} icon="🍽️"/><StatCard label="Calories logged" value={stats.calories.toLocaleString()} suffix="kcal" icon="⚡"/><StatCard label="Average per meal" value={String(stats.average)} suffix="kcal" icon="◉"/><StatCard label="Categories tried" value={String(stats.categories)} icon="✳"/><StatCard label="Current streak" value={String(stats.streak)} suffix="days" icon="🔥"/></section>
    <section className="weekly-rhythm" aria-label="Weekly meal consistency">
      <div className="weekly-rhythm-copy"><span className="eyebrow">YOUR WEEK, AT A GLANCE</span><h2>Small steps add up.</h2><p>{stats.weekDays} of {weeklyGoal} target days logged this week · {stats.weekCount} meals recorded.</p></div>
      <div className="weekly-rhythm-progress"><div className="weekly-rhythm-track" role="progressbar" aria-label="Weekly meal logging goal" aria-valuenow={Math.min(100, Math.round(stats.weekDays / weeklyGoal * 100))} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.min(100,Math.round(stats.weekDays/weeklyGoal*100))+"%"}}/></div><div className="weekly-rhythm-controls"><span>Weekly goal</span>{[3,5,7].map(value=><button type="button" key={value} className={weeklyGoal===value?"selected":""} onClick={()=>setWeeklyGoal(value)}>{value} days</button>)}</div></div>
    </section>
    <section className="quick-add-panel" aria-label="Quick add frequent meals"><div className="quick-add-heading"><div><span className="eyebrow">YOUR REGULARS</span><h2>Log it again.</h2></div><span>BASED ON YOUR JOURNAL</span></div>{quickAddMeals.length ? <div className="quick-add-grid">{quickAddMeals.map(meal=><article key={meal.name+"-"+meal.category+"-"+meal.calories}><div><strong>{meal.name}</strong><span>{meal.category} · {meal.calories} kcal · logged {meal.count}×</span></div><button type="button" onClick={()=>addMeal({name:meal.name,category:meal.category,calories:meal.calories})}>＋ Quick add</button></article>)}</div> : <p className="quick-add-empty">Log a few meals and your most frequent choices will appear here for one-tap logging.</p>}</section>
    <MealMixExplorer meals={meals} />
    <MealRhythmHeatmap meals={meals} />
    <section className="goal-panel" aria-label="Daily calorie goal"><div className="goal-copy"><span className="eyebrow">TODAY'S OVERVIEW · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span><h2>{stats.todayCalories.toLocaleString()} <small>/ {dailyGoal.toLocaleString()} kcal</small></h2><p>{stats.todayCount} meal{stats.todayCount === 1 ? "" : "s"} logged today · {goalPercent >= 100 ? "Daily target reached" : Math.max(0, dailyGoal - stats.todayCalories).toLocaleString() + " kcal to your target"}</p></div>
      <div className="goal-control"><label htmlFor="daily-goal">Daily target</label><div><input id="daily-goal" type="number" min="500" max="6000" step="100" value={dailyGoal} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value) && value >= 500 && value <= 6000) setDailyGoal(value); }}/><span>kcal</span></div></div>
      <div className="goal-presets">{[1500,2000,2500,3000].map(value=><button type="button" key={value} className={dailyGoal===value?"selected":""} onClick={()=>setDailyGoal(value)}>{value}</button>)}</div><div className="goal-track" role="progressbar" aria-label="Daily calorie goal progress" aria-valuenow={Math.min(goalPercent, 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: Math.min(goalPercent, 100) + "%" }}/></div><span className="goal-percent">{goalPercent}% of your daily target</span>
    </section>
    <div className="daily-insights"><div className="daily-insights-head"><strong>Daily tools</strong><button type="button" onClick={copySummary}>Copy today’s summary ↗</button></div><div className="data-export-actions"><span>Export your food journal</span><button type="button" onClick={()=>downloadData("csv")}>Download CSV</button><button type="button" onClick={()=>downloadData("json")}>Download JSON</button>{meals.length===0&&<button type="button" onClick={loadDemoMeals}>Load sample journal</button>}</div></div><WeeklyCalorieTrend meals={meals} goal={dailyGoal}/>
    <section className="hydration-panel" aria-label="Daily hydration tracker"><div className="hydration-copy"><span className="eyebrow">SMALL HABITS, BIG DIFFERENCE</span><h2>Stay hydrated.</h2><label className="water-goal-control">Daily target <input type="number" min="500" max="5000" step="250" value={waterGoal} onChange={event=>{const value=Number(event.target.value);if(value>=500&&value<=5000)setWaterGoal(value);}}/> ml</label><p>Track your water intake throughout the day.</p><strong>{water.toLocaleString()} <small>/ {waterGoal.toLocaleString()} ml</small></strong></div><div className="hydration-progress"><div className="water-track" role="progressbar" aria-label="Daily water goal progress" aria-valuenow={Math.min(waterPercent,100)} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.min(waterPercent,100)+"%"}}/></div><span>{waterPercent}% of daily water goal</span><div className="water-actions"><button type="button" onClick={()=>setWater(value=>Math.max(0,value-250))} disabled={water===0}>Undo 250 ml</button><button type="button" onClick={()=>setWater(value=>Math.min(10000,value+250))}>＋ 250 ml</button><button type="button" onClick={()=>setWater(value=>Math.min(10000,value+500))}>＋ 500 ml</button><button type="button" onClick={()=>setWater(value=>Math.min(10000,value+750))}>＋ 750 ml</button><button type="button" onClick={()=>setWater(0)}>Reset today</button></div></div></section>
    <div className="content-grid"><MealForm onAdd={addMeal}/><MealList meals={meals} onUpdate={updateMeal} onDelete={deleteMeal} onClear={handleClearMeals} onRepeat={handleRepeatMeal}/></div>
    {authOpen&&<div role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setAuthOpen(false);}} style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(20,30,23,.55)",display:"grid",placeItems:"center",padding:18}}>
      <section role="dialog" aria-modal="true" aria-labelledby="nourish-auth-title" style={{width:"min(100%,430px)",background:"#fff",color:"#24352b",padding:"clamp(24px,5vw,40px)",borderRadius:18,boxShadow:"0 20px 70px #0003",position:"relative"}}>
       <button type="button" aria-label="Close" onClick={()=>setAuthOpen(false)} style={{position:"absolute",right:18,top:16}}>✕</button><span className="eyebrow">YOUR PRIVATE FOOD JOURNAL</span>
       {user?<><div className="nourish-profile">
        {avatarUrl?<img className="nourish-avatar" src={avatarUrl} alt={displayName}/>:<div className="nourish-avatar nourish-avatar-fallback">{initials}</div>}
        <div className="nourish-profile-copy"><h2 id="nourish-auth-title">Welcome, {displayName}.</h2><p>{user.email}</p><span>Signed in with {providerName}</span></div>
       </div>
       <div className="nourish-account-details"><strong>Account overview</strong><p><span>Name</span>{displayName}</p><p><span>Email</span>{user.email||"Not provided"}</p><p><span>Email verified</span>{user.email_confirmed_at?"Yes":"Not confirmed"}</p><p><span>Sign-in method</span>{providerName}</p>{metadata.user_name&&<p><span>GitHub username</span>@{metadata.user_name}</p>}</div>
       <button className="account-submit" onClick={signOut}>Sign out</button></>:<>
        <h2 id="nourish-auth-title" style={{fontSize:30,margin:"14px 0"}}>{authMode==="login"?"Welcome back.":"Create your account."}</h2><div style={{display:"flex",gap:20,borderBottom:"1px solid #e5e9e4",marginBottom:20}}><button type="button" onClick={()=>{setAuthMode("login");setAuthMessage("");}}>Log in</button><button type="button" onClick={()=>{setAuthMode("signup");setAuthMessage("");}}>Sign up</button></div>
        <form onSubmit={submitAuth} style={{display:"grid",gap:12}}>{authMode==="signup"&&<input placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)} required/>}<input type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password (8+ characters)" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/><button className="account-submit" disabled={authBusy||!supabase}>{authBusy?"Please wait…":authMode==="login"?"Log in":"Create account"}</button><p style={{textAlign:"center",fontSize:11,color:"#7a817b",margin:"4px 0"}}>OR CONTINUE WITH</p><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><button type="button" className="account-submit" disabled={authBusy||!supabase} onClick={()=>signInWithProvider("google")}><GoogleIcon/> Google</button><button type="button" className="account-submit" disabled={authBusy||!supabase} onClick={()=>signInWithProvider("github")}><GitHubIcon/> GitHub</button></div></form>
       </>}
       {authMessage&&<p role="status" style={{fontSize:13,marginTop:14}}>{authMessage}</p>}
       {!supabase&&<p style={{fontSize:12,color:"#a05e35",marginTop:14}}>Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel to activate authentication.</p>}
      </section></div>}
    <footer className="footer"><span>© {new Date().getFullYear()} Nourish</span><span>Built with React · TypeScript · Supabase Auth</span></footer>
  </main>;
}