import { useState } from "react";
import { useRecipes, MIN_RECIPE_QUERY } from "../hooks/useRecipes";
import { recipeToMealInput, totalMinutes } from "../lib/recipes";
import type { MealInput } from "../types/meal";
import type { Recipe } from "../types/recipe";

function RecipeCard({ recipe, onLog }: { recipe: Recipe; onLog: (input: MealInput) => void }) {
  const [open, setOpen] = useState(false);
  const [logged, setLogged] = useState(false);
  const minutes = totalMinutes(recipe);
  const detailsId = `recipe-details-${recipe.id}`;
  return (
    <article className="recipe-suggestion recipe-card">
      <div className="recipe-card-head">
        {recipe.image && <img src={recipe.image} alt="" width={56} height={56} loading="lazy" className="recipe-thumb" />}
        <div>
          <span>{recipe.name}</span>
          <small>
            {Math.round(recipe.caloriesPerServing)} kcal / serving
            {recipe.mealType.length > 0 && ` · ${recipe.mealType.join(", ")}`}
            {minutes && ` · ${minutes} min`}
            {recipe.difficulty && ` · ${recipe.difficulty}`}
          </small>
        </div>
        <div className="item-actions">
          <button type="button" className="text-button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((value) => !value)}>
            {open ? "Hide" : "Details"}
            <span className="visually-hidden"> for {recipe.name}</span>
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              onLog(recipeToMealInput(recipe));
              setLogged(true);
            }}
          >
            {logged ? "Logged ✓" : "Log 1 serving"}
            <span className="visually-hidden"> of {recipe.name}</span>
          </button>
        </div>
      </div>
      {open && (
        <div id={detailsId} className="recipe-details">
          {recipe.ingredients.length > 0 ? (
            <>
              <strong>Ingredients</strong>
              <ul>{recipe.ingredients.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </>
          ) : (
            <p className="subtle-message">No ingredient list is provided for this recipe.</p>
          )}
          {recipe.instructions.length > 0 && (
            <>
              <strong>Method</strong>
              <ol>{recipe.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol>
            </>
          )}
          <small>Calories are per serving as published by DummyJSON{recipe.servings ? ` (recipe serves ${recipe.servings})` : ""}.</small>
        </div>
      )}
    </article>
  );
}

export default function RecipePanel({ onLog }: { onLog: (input: MealInput) => void }) {
  const [term, setTerm] = useState("");
  const [attempt, setAttempt] = useState(0);
  const { recipes, isLoading, error, hasSearched } = useRecipes(term, attempt);
  const searching = term.trim().length >= MIN_RECIPE_QUERY;

  return (
    <>
      <div className="recipe-search">
        <div><strong>Need a little inspiration?</strong><span>Search recipe ideas separately from your food log.</span></div>
        <label className="recipe-search-input">
          <span aria-hidden="true">✦</span>
          <input aria-label="Search recipe ideas" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Try “chicken”, “pasta” or “salad”..." />
          {term && <button className="search-clear" type="button" onClick={() => setTerm("")} aria-label="Clear recipe search">×</button>}
        </label>
      </div>
      {searching && (
        <div className="recipe-results" aria-live="polite">
          <div className="recipe-heading"><strong>Recipe ideas</strong><span>Powered by DummyJSON</span></div>
          {isLoading && (
            <div className="recipe-skeleton-list" role="status" aria-label="Loading recipe ideas">
              {[1, 2, 3].map((item) => <div className="recipe-skeleton" key={item}><span /><i /><b /></div>)}
            </div>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}{" "}
              <button type="button" className="text-button" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
            </p>
          )}
          {hasSearched && !isLoading && recipes.length === 0 && <p className="subtle-message">No recipe suggestions found. Try another ingredient.</p>}
          {!isLoading && recipes.slice(0, 5).map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} onLog={onLog} />)}
        </div>
      )}
    </>
  );
}
