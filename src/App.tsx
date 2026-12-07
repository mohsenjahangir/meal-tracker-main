import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import MealForm from "./components/MealForm";
import MealList from "./components/MealList";
import { useMeals } from "./context/MealsContext";
let authClient: SupabaseClient | null = null;
function getAuthClient(){const url=import.meta.env.VITE_SUPABASE_URL as string|undefined,key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;if(!url||!key)return null;if(!authClient)authClient=createClient(url,key);return authClient;}
function StatCard({ label, value, suffix, icon }: { label: string; value: string; suffix?: string; icon: string }) {
  return <article className="stat-card"><span className="stat-icon" aria-hidden="true">{icon}</span><div><span className="stat-label">{label}</span><strong>{value}<small>{suffix}</small></strong></div></article>;
}
const DEFAULT_GOAL = 2000, GOAL_KEY = "nourish:daily-goal:v1", WATER_GOAL = 2000;
const waterKey = () => "nourish:water:" + new Date().toLocaleDateString("en-CA");
export default function App() {
  const { meals, addMeal, updateMeal, deleteMeal, clearMeals } = useMeals();
  const [authOpen,setAuthOpen]=useState(false),[authMode,setAuthMode]=useState<"login"|"signup">("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[fullName,setFullName]=useState(""),[authMessage,setAuthMessage]=useState(""),[authBusy,setAuthBusy]=useState(false),[user,setUser]=useState<User|null>(null);
  const supabase=getAuthClient();
  useEffect(()=>{if(!supabase)return;supabase.auth.getUser().then(({data})=>setUser(data.user));const {data}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null));return()=>data.subscription.unsubscribe();},[supabase]);
  async function submitAuth(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase)return;setAuthBusy(true);setAuthMessage("");const result=authMode==="signup"?await supabase.auth.signUp({email,password,options:{data:{full_name:fullName}}}):await supabase.auth.signInWithPassword({email,password});setAuthBusy(false);setAuthMessage(result.error?result.error.message:authMode==="signup"&&!result.data.session?"Check your inbox to confirm your email.":"You're signed in.");}
  async function signInWithProvider(provider:"google"|"github"){if(!supabase)return;setAuthBusy(true);setAuthMessage("");const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin}});if(error){setAuthBusy(false);setAuthMessage(error.message);}}
  async function signOut(){if(supabase)await supabase.auth.signOut();setAuthMessage("Signed out.");}
  const [dailyGoal, setDailyGoal] = useState(() => {
    try { const stored = Number(window.localStorage.getItem(GOAL_KEY)); return Number.isFinite(stored) && stored >= 500 && stored <= 6000 ? stored : DEFAULT_GOAL; }
    catch { return DEFAULT_GOAL; }
  });
  const [water, setWater] = useState(() => {
    try { const stored = Number(window.localStorage.getItem(waterKey())); return Number.isFinite(stored) && stored >= 0 ? Math.min(stored, 10000) : 0; }
    catch { return 0; }
  });
  useEffect(() => { try { window.localStorage.setItem(GOAL_KEY, String(dailyGoal)); } catch { /* Session-only fallback. */ } }, [dailyGoal]);
  useEffect(() => { try { window.localStorage.setItem(waterKey(), String(water)); } catch { /* Session-only fallback. */ } }, [water]);
  const stats = useMemo(() => {
    const calories = meals.reduce((total, meal) => total + meal.calories, 0), today = new Date().toDateString();
    const todayMeals = meals.filter((meal) => new Date(meal.createdAt).toDateString() === today);
    return { calories, count: meals.length, average: meals.length ? Math.round(calories / meals.length) : 0,
      categories: new Set(meals.map((meal) => meal.category)).size,
      todayCalories: todayMeals.reduce((total, meal) => total + meal.calories, 0), todayCount: todayMeals.length };
  }, [meals]);
  const goalPercent = Math.round((stats.todayCalories / dailyGoal) * 100), waterPercent = Math.round((water / WATER_GOAL) * 100);
  const handleClearMeals = () => { if (meals.length && window.confirm("Delete every meal in your log? This cannot be undone.")) clearMeals(); };
  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="Nourish home"><span className="brand-mark">n.</span><span>NOURISH<small>PERSONAL FOOD JOURNAL</small></span></a><div className="topbar-note"><span className="status-dot" /> Your data stays on this device</div><button type="button" className="account-button" onClick={()=>setAuthOpen(true)}>{user?"My account":"Log in / Sign up"}</button></header>
    <section className="hero" id="top"><div><span className="eyebrow">A LITTLE MORE MINDFUL, EVERY DAY</span><h1>Make every meal<br/><em>count.</em></h1><p>A calm, private space to record what you eat, understand your patterns, and build habits that feel sustainable.</p></div><div className="hero-art" aria-hidden="true"><div className="hero-circle circle-one"/><div className="hero-circle circle-two"/><span>🥑</span><small>GOOD FOOD<br/>GOOD MOOD</small></div></section>
    <section className="stats-grid" aria-label="Nutrition summary"><StatCard label="Meals logged" value={String(stats.count)} icon="🍽️"/><StatCard label="Calories logged" value={stats.calories.toLocaleString()} suffix="kcal" icon="⚡"/><StatCard label="Average per meal" value={String(stats.average)} suffix="kcal" icon="◉"/><StatCard label="Categories tried" value={String(stats.categories)} icon="✳"/></section>
    <section className="goal-panel" aria-label="Daily calorie goal"><div className="goal-copy"><span className="eyebrow">TODAY'S OVERVIEW · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span><h2>{stats.todayCalories.toLocaleString()} <small>/ {dailyGoal.toLocaleString()} kcal</small></h2><p>{stats.todayCount} meal{stats.todayCount === 1 ? "" : "s"} logged today · {goalPercent >= 100 ? "Daily target reached" : Math.max(0, dailyGoal - stats.todayCalories).toLocaleString() + " kcal to your target"}</p></div>
      <div className="goal-control"><label htmlFor="daily-goal">Daily target</label><div><input id="daily-goal" type="number" min="500" max="6000" step="100" value={dailyGoal} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value) && value >= 500 && value <= 6000) setDailyGoal(value); }}/><span>kcal</span></div></div>
      <div className="goal-track" role="progressbar" aria-label="Daily calorie goal progress" aria-valuenow={Math.min(goalPercent, 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: Math.min(goalPercent, 100) + "%" }}/></div><span className="goal-percent">{goalPercent}% of your daily target</span>
    </section>
    <section className="hydration-panel" aria-label="Daily hydration tracker"><div className="hydration-copy"><span className="eyebrow">SMALL HABITS, BIG DIFFERENCE</span><h2>Stay hydrated.</h2><p>Track your water intake throughout the day.</p><strong>{water.toLocaleString()} <small>/ {WATER_GOAL.toLocaleString()} ml</small></strong></div><div className="hydration-progress"><div className="water-track" role="progressbar" aria-label="Daily water goal progress" aria-valuenow={Math.min(waterPercent,100)} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.min(waterPercent,100)+"%"}}/></div><span>{waterPercent}% of daily water goal</span><div className="water-actions"><button type="button" onClick={()=>setWater(value=>Math.max(0,value-250))} disabled={water===0}>Undo 250 ml</button><button type="button" onClick={()=>setWater(value=>Math.min(10000,value+250))}>＋ 250 ml</button><button type="button" onClick={()=>setWater(value=>Math.min(10000,value+500))}>＋ 500 ml</button></div></div></section>
    <div className="content-grid"><MealForm onAdd={addMeal}/><MealList meals={meals} onUpdate={updateMeal} onDelete={deleteMeal} onClear={handleClearMeals}/></div>
    {authOpen&&<div role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setAuthOpen(false);}} style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(20,30,23,.55)",display:"grid",placeItems:"center",padding:18}}>
      <section role="dialog" aria-modal="true" aria-labelledby="nourish-auth-title" style={{width:"min(100%,430px)",background:"#fff",color:"#24352b",padding:"clamp(24px,5vw,40px)",borderRadius:18,boxShadow:"0 20px 70px #0003",position:"relative"}}>
       <button type="button" aria-label="Close" onClick={()=>setAuthOpen(false)} style={{position:"absolute",right:18,top:16}}>✕</button><span className="eyebrow">YOUR PRIVATE FOOD JOURNAL</span>
       {user?<><h2 id="nourish-auth-title" style={{fontSize:30,margin:"14px 0"}}>Welcome back.</h2><p>{user.email}</p><button className="account-submit" onClick={signOut}>Sign out</button></>:<>
        <h2 id="nourish-auth-title" style={{fontSize:30,margin:"14px 0"}}>{authMode==="login"?"Welcome back.":"Create your account."}</h2><div style={{display:"flex",gap:20,borderBottom:"1px solid #e5e9e4",marginBottom:20}}><button type="button" onClick={()=>{setAuthMode("login");setAuthMessage("");}}>Log in</button><button type="button" onClick={()=>{setAuthMode("signup");setAuthMessage("");}}>Sign up</button></div>
        <form onSubmit={submitAuth} style={{display:"grid",gap:12}}>{authMode==="signup"&&<input placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)} required/>}<input type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password (8+ characters)" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/><button className="account-submit" disabled={authBusy||!supabase}>{authBusy?"Please wait…":authMode==="login"?"Log in":"Create account"}</button><p style={{textAlign:"center",fontSize:11,color:"#7a817b",margin:"4px 0"}}>OR CONTINUE WITH</p><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><button type="button" className="account-submit" disabled={authBusy||!supabase} onClick={()=>signInWithProvider("google")}>Google</button><button type="button" className="account-submit" disabled={authBusy||!supabase} onClick={()=>signInWithProvider("github")}>GitHub</button></div></form>
       </>}
       {authMessage&&<p role="status" style={{fontSize:13,marginTop:14}}>{authMessage}</p>}
       {!supabase&&<p style={{fontSize:12,color:"#a05e35",marginTop:14}}>Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel to activate authentication.</p>}
      </section></div>}
    <footer className="footer"><span>© {new Date().getFullYear()} Nourish</span><span>Built with React · TypeScript · Supabase Auth</span></footer>
  </main>;
}