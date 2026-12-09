import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { MealsProvider } from "./context/MealsContext";
import "./index.css";
import "./motion.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><MealsProvider><App /></MealsProvider></StrictMode>,
);
